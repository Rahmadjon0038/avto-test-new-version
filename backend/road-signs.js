// Yo'l belgilari bo'limi: ma'lumotlar bazasi bilan ishlash va API yo'llari.
//
// Jadval: road_signs (db.js da yaratiladi). Guruhlar ro'yxati data/road-signs.json dagi
// `groups` dan olinadi (7 ta: ogohlantiruvchi, imtiyoz, taqiqlovchi, buyuruvchi,
// axborot-ko'rsatkich, servis, qo'shimcha axborot).
//
// Rasmlar savol rasmlari kabi R2 ga yuklanadi: asl nusxa siqilgan webp + 3 ta variant
// (images/s|m|l/<nom>.webp — 480/800/1280 px), shuning uchun frontend'dagi getImageVariants()
// ularni o'zgarishsiz ishlata oladi.
const fs = require("fs");
const path = require("path");

const LANGS = ["uz_latn", "uz_cyrl", "ru"];
const SEED_FILE = path.join(__dirname, "..", "data", "road-signs.json");
const IMPORT_BATCH_MAX = 25;
const IMPORT_CONCURRENCY = 4;

let seedCache = null;
function loadSeed() {
  if (seedCache) return seedCache;
  try {
    const raw = JSON.parse(fs.readFileSync(SEED_FILE, "utf8"));
    seedCache = {
      groups: Array.isArray(raw.groups) ? raw.groups : [],
      signs: Array.isArray(raw.signs) ? raw.signs : []
    };
  } catch (error) {
    console.warn("[road-signs] data/road-signs.json o'qilmadi:", error?.message || error);
    seedCache = { groups: [], signs: [] };
  }
  return seedCache;
}

function cleanI18n(value) {
  const source = value && typeof value === "object" ? value : {};
  const out = {};
  for (const lang of LANGS) out[lang] = String(source[lang] || "").trim();
  return out;
}

// Tanlangan tildagi matn; bo'sh bo'lsa boshqa tillarga qaytadi (ru -> uz_cyrl -> uz_latn).
function pickText(i18n, lang) {
  const order = lang === "ru" ? ["ru", "uz_cyrl", "uz_latn"] : lang === "uz_cyrl" ? ["uz_cyrl", "uz_latn", "ru"] : ["uz_latn", "uz_cyrl", "ru"];
  for (const key of order) {
    const text = String((i18n || {})[key] || "").trim();
    if (text) return text;
  }
  return "";
}

function parseJson(value) {
  if (value && typeof value === "object") return value;
  try {
    return JSON.parse(String(value || "{}"));
  } catch {
    return {};
  }
}

function rowToAdmin(row) {
  return {
    id: Number(row.id),
    code: String(row.code || ""),
    group: String(row.group_key || ""),
    order: Number(row.sort_order || 0),
    name: cleanI18n(parseJson(row.name_i18n)),
    description: cleanI18n(parseJson(row.description_i18n)),
    image: String(row.image || ""),
    sourceImage: String(row.source_image || ""),
    updatedAt: row.updated_at
  };
}

// "1.11.2" < "1.12.1" < "1.2" emas: raqamlarni bo'laklab solishtiramiz.
function compareCodes(a, b) {
  const pa = String(a).split(/[.\s]/).map((part) => (/^\d+$/.test(part) ? Number(part) : part));
  const pb = String(b).split(/[.\s]/).map((part) => (/^\d+$/.test(part) ? Number(part) : part));
  for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
    const x = pa[i];
    const y = pb[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    if (x === y) continue;
    if (typeof x === "number" && typeof y === "number") return x - y;
    return String(x).localeCompare(String(y));
  }
  return 0;
}

function registerRoadSignRoutes(app, deps) {
  const {
    dbApi,
    requireUser,
    getAdminFromAccess,
    normalizeLanguageCode,
    getR2,
    getR2BucketName,
    buildR2PublicUrl,
    createFileKey,
    deriveR2KeyFromPublicUrl,
    removeR2ImageWithVariants,
    getImageVariants,
    adminDeniedMessage,
    maxImageSize
  } = deps;

  async function listRows() {
    return dbApi.all("SELECT * FROM road_signs ORDER BY group_key, sort_order, id");
  }

  function groupsFor(lang) {
    const { groups } = loadSeed();
    return groups
      .slice()
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
      .map((group) => ({
        key: String(group.key),
        title: lang ? pickText(cleanI18n(group.title), lang) : cleanI18n(group.title)
      }));
  }

  function sortSigns(rows) {
    const order = new Map(loadSeed().groups.map((group, index) => [String(group.key), Number(group.order || index + 1)]));
    return rows.slice().sort((a, b) => {
      const ga = order.get(String(a.group_key)) || 99;
      const gb = order.get(String(b.group_key)) || 99;
      if (ga !== gb) return ga - gb;
      const oa = Number(a.sort_order || 0);
      const ob = Number(b.sort_order || 0);
      if (oa !== ob) return oa - ob;
      return compareCodes(a.code, b.code);
    });
  }

  // Rasm buferini R2 ga yuklaydi (siqilgan asl + 3 variant) va ommaviy URL qaytaradi.
  async function storeImage(buffer) {
    const bucket = getR2BucketName();
    if (!bucket) throw new Error("R2 bucket sozlanmagan");
    const imageVariants = getImageVariants();
    if (!imageVariants) throw new Error("Rasm siqish moduli (sharp) ishlamayapti");
    let compressed;
    try {
      compressed = await imageVariants.compressOriginal(buffer);
    } catch {
      throw new Error("Rasm o‘qib bo‘lmadi yoki shikastlangan");
    }
    const r2 = getR2();
    const fileKey = createFileKey("webp");
    await imageVariants.putWebp(r2, bucket, fileKey, compressed.buffer);
    await imageVariants.uploadVariants({ s3: r2, bucket, originalKey: fileKey, buffer });
    return buildR2PublicUrl(fileKey);
  }

  async function dropImage(url) {
    const bucket = getR2BucketName();
    const key = deriveR2KeyFromPublicUrl(url);
    if (bucket && key) await removeR2ImageWithVariants(bucket, key).catch(() => {});
  }

  async function requireAdmin(req, res) {
    const user = await getAdminFromAccess(req);
    if (!user) {
      res.status(403).json({ error: adminDeniedMessage });
      return null;
    }
    return user;
  }

  function validGroup(key) {
    return loadSeed().groups.some((group) => String(group.key) === String(key));
  }

  // ---- Foydalanuvchi uchun ------------------------------------------------------------------
  app.get("/api/road-signs", requireUser, async (req, res) => {
    try {
      const lang = normalizeLanguageCode(req.query.lang || req.headers["x-lang"] || "", "uz_latn");
      const rows = sortSigns(await listRows());
      res.set("Cache-Control", "private, max-age=60");
      res.json({
        groups: groupsFor(lang),
        signs: rows.map((row) => ({
          id: Number(row.id),
          code: String(row.code || ""),
          group: String(row.group_key || ""),
          name: pickText(parseJson(row.name_i18n), lang),
          description: pickText(parseJson(row.description_i18n), lang),
          image: String(row.image || "")
        }))
      });
    } catch (error) {
      res.status(500).json({ error: error?.message || "Yo‘l belgilari yuklanmadi" });
    }
  });

  // ---- Admin ----------------------------------------------------------------------------------
  app.get("/api/admin/road-signs", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    try {
      const rows = sortSigns(await listRows());
      const seed = loadSeed();
      const existing = new Set(rows.map((row) => String(row.code)));
      res.json({
        groups: groupsFor(""),
        signs: rows.map(rowToAdmin),
        seed: {
          total: seed.signs.length,
          missing: seed.signs.filter((sign) => !existing.has(String(sign.code))).length,
          withoutImage: rows.filter((row) => !row.image).length
        }
      });
    } catch (error) {
      res.status(500).json({ error: error?.message || "Xatolik" });
    }
  });

  app.post("/api/admin/road-signs", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    try {
      const body = req.body || {};
      const code = String(body.code || "").trim();
      const group = String(body.group || "").trim();
      if (!code) return res.status(400).json({ error: "Belgi raqamini kiriting (masalan 1.17)" });
      if (!validGroup(group)) return res.status(400).json({ error: "Guruhni tanlang" });
      const name = cleanI18n(body.name);
      if (!name.uz_latn) return res.status(400).json({ error: "Belgi nomini (lotin) kiriting" });
      const dup = await dbApi.get("SELECT id FROM road_signs WHERE code = ?", [code]);
      if (dup) return res.status(400).json({ error: `${code} raqamli belgi allaqachon bor` });
      const maxRow = await dbApi.get("SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM road_signs WHERE group_key = ?", [group]);
      const row = await dbApi.get(
        `INSERT INTO road_signs (code, group_key, sort_order, name_i18n, description_i18n)
         VALUES (?, ?, ?, ?::jsonb, ?::jsonb) RETURNING *`,
        [code, group, Number(body.order) || Number(maxRow?.m || 0) + 1, JSON.stringify(name), JSON.stringify(cleanI18n(body.description))]
      );
      res.json({ ok: true, sign: rowToAdmin(row) });
    } catch (error) {
      res.status(400).json({ error: error?.message || "Saqlanmadi" });
    }
  });

  app.patch("/api/admin/road-signs/:id", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    try {
      const id = Number(req.params.id);
      const current = await dbApi.get("SELECT * FROM road_signs WHERE id = ?", [id]);
      if (!current) return res.status(404).json({ error: "Belgi topilmadi" });
      const body = req.body || {};
      const code = body.code !== undefined ? String(body.code || "").trim() : String(current.code);
      const group = body.group !== undefined ? String(body.group || "").trim() : String(current.group_key);
      if (!code) return res.status(400).json({ error: "Belgi raqamini kiriting" });
      if (!validGroup(group)) return res.status(400).json({ error: "Guruhni tanlang" });
      if (code !== String(current.code)) {
        const dup = await dbApi.get("SELECT id FROM road_signs WHERE code = ? AND id <> ?", [code, id]);
        if (dup) return res.status(400).json({ error: `${code} raqamli belgi allaqachon bor` });
      }
      const name = body.name !== undefined ? cleanI18n(body.name) : cleanI18n(parseJson(current.name_i18n));
      if (!name.uz_latn) return res.status(400).json({ error: "Belgi nomini (lotin) kiriting" });
      const description = body.description !== undefined ? cleanI18n(body.description) : cleanI18n(parseJson(current.description_i18n));
      const order = body.order !== undefined ? Number(body.order) || 0 : Number(current.sort_order || 0);
      const row = await dbApi.get(
        `UPDATE road_signs SET code = ?, group_key = ?, sort_order = ?, name_i18n = ?::jsonb, description_i18n = ?::jsonb, updated_at = NOW()
         WHERE id = ? RETURNING *`,
        [code, group, order, JSON.stringify(name), JSON.stringify(description), id]
      );
      res.json({ ok: true, sign: rowToAdmin(row) });
    } catch (error) {
      res.status(400).json({ error: error?.message || "Saqlanmadi" });
    }
  });

  app.delete("/api/admin/road-signs/:id", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    try {
      const id = Number(req.params.id);
      const current = await dbApi.get("SELECT * FROM road_signs WHERE id = ?", [id]);
      if (!current) return res.status(404).json({ error: "Belgi topilmadi" });
      await dbApi.run("DELETE FROM road_signs WHERE id = ?", [id]);
      if (current.image) await dropImage(current.image);
      res.json({ ok: true });
    } catch (error) {
      res.status(400).json({ error: error?.message || "O‘chirilmadi" });
    }
  });

  // Rasm yuklash: { imageBase64 } -> siqiladi, 3 variant R2 ga yoziladi, eski rasm o'chiriladi.
  app.post("/api/admin/road-signs/:id/image", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    try {
      const id = Number(req.params.id);
      const current = await dbApi.get("SELECT * FROM road_signs WHERE id = ?", [id]);
      if (!current) return res.status(404).json({ error: "Belgi topilmadi" });
      const raw = String(req.body?.imageBase64 || "");
      if (!raw) return res.status(400).json({ error: "Rasm fayli topilmadi" });
      const buffer = Buffer.from(raw.replace(/^data:image\/[\w+.-]+;base64,/, ""), "base64");
      if (!buffer.length) return res.status(400).json({ error: "Rasm fayli bo‘sh" });
      if (buffer.length > maxImageSize) return res.status(400).json({ error: "Rasm hajmi juda katta" });
      const imageUrl = await storeImage(buffer);
      const row = await dbApi.get("UPDATE road_signs SET image = ?, updated_at = NOW() WHERE id = ? RETURNING *", [imageUrl, id]);
      if (current.image && current.image !== imageUrl) await dropImage(current.image);
      res.json({ ok: true, sign: rowToAdmin(row) });
    } catch (error) {
      res.status(400).json({ error: error?.message || "Rasm yuklanmadi" });
    }
  });

  // data/road-signs.json dagi ro'yxatni bazaga qo'shadi va rasmlarni manbadan (ptest) olib
  // R2 ga yuklaydi. Uzoq ish bo'lgani uchun bo'laklab chaqiriladi: { limit } -> navbatdagi
  // rasmi yo'q yoki bazada yo'q belgilar qayta ishlanadi. Qayta chaqirish xavfsiz (takrorlamaydi).
  // Mavjud nom/izohlarga tegilmaydi — admin tahrirlari saqlanib qoladi.
  app.post("/api/admin/road-signs/import", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    try {
      const limit = Math.max(1, Math.min(IMPORT_BATCH_MAX, Number(req.body?.limit) || 10));
      const seed = loadSeed();
      const rows = await listRows();
      const byCode = new Map(rows.map((row) => [String(row.code), row]));
      // Shu import davomida xato bergan belgilar (klient qaytarib yuboradi) qayta urinilmaydi.
      const skip = new Set((Array.isArray(req.body?.skipCodes) ? req.body.skipCodes : []).map(String));
      const todo = seed.signs.filter((sign) => {
        if (skip.has(String(sign.code))) return false;
        const row = byCode.get(String(sign.code));
        return !row || (!row.image && (sign.image || sign.sourceImage));
      });
      const batch = todo.slice(0, limit);
      // Har bir belgi: manbadan yuklab olish + siqish (4 ta webp) + R2 ga 4 ta yozuv. Bir nechtasini
      // parallel bajaramiz, aks holda bo'lak so'rov vaqti chegarasidan oshib ketadi.
      const results = [];
      const processSign = async (sign) => {
        const code = String(sign.code);
        let row = byCode.get(code);
        try {
          if (!row) {
            row = await dbApi.get(
              `INSERT INTO road_signs (code, group_key, sort_order, name_i18n, description_i18n, source_image)
               VALUES (?, ?, ?, ?::jsonb, ?::jsonb, ?)
               ON CONFLICT (code) DO UPDATE SET code = EXCLUDED.code
               RETURNING *`,
              [code, String(sign.group), Number(sign.order) || 0, JSON.stringify(cleanI18n(sign.name)), JSON.stringify(cleanI18n(sign.description)), String(sign.sourceImage || "")]
            );
          }
          if (!row.image && sign.image) {
            // Rasm R2 ga oldin yuklangan (data/road-signs.json da `image` bor) — qayta yuklamaymiz.
            await dbApi.run("UPDATE road_signs SET image = ?, updated_at = NOW() WHERE id = ?", [String(sign.image), row.id]);
          } else if (!row.image && sign.sourceImage) {
            const response = await fetch(String(sign.sourceImage), { headers: { Accept: "image/avif,image/webp,image/*,*/*;q=0.8" } });
            if (!response.ok) throw new Error(`rasm olinmadi (HTTP ${response.status})`);
            const buffer = Buffer.from(await response.arrayBuffer());
            const imageUrl = await storeImage(buffer);
            await dbApi.run("UPDATE road_signs SET image = ?, updated_at = NOW() WHERE id = ?", [imageUrl, row.id]);
          }
          results.push({ code, ok: true });
        } catch (error) {
          results.push({ code, ok: false, error: error?.message || String(error) });
        }
      };
      const queue = batch.slice();
      await Promise.all(
        Array.from({ length: Math.min(IMPORT_CONCURRENCY, queue.length) }, async () => {
          while (queue.length) await processSign(queue.shift());
        })
      );
      res.json({ ok: true, processed: results.length, remaining: Math.max(0, todo.length - batch.length), results });
    } catch (error) {
      res.status(400).json({ error: error?.message || "Import amalga oshmadi" });
    }
  });
}

module.exports = { registerRoadSignRoutes, loadSeed, compareCodes };
