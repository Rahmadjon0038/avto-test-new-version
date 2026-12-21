// Loginsiz rejimda foydalanuvchilarni sanash.
// Sayt va ilova bir marta yaratgan tasodifiy ID sini `X-Device-Id` sarlavhasida yuboradi:
// bitta qurilma `devices` jadvalida bitta qator bo'ladi va unga bitta mehmon profili biriktiriladi.
// Sarlavhasiz so'rovlar (eski ilova versiyalari) avvalgidek ishlayveradi, faqat sanalmaydi.

const DEVICE_ID_RE = /^[A-Za-z0-9-]{16,64}$/;
// "CUBOT" — telefon markasi, bot emas.
const BOT_RE = /(?<!cu)bot\b|crawl|spider|slurp|headless|lighthouse/i;
const PLATFORMS = new Set(["web", "ios", "android"]);
// Faol qurilma har so'rovda emas, shu oraliqda bir marta yoziladi.
const TOUCH_INTERVAL_MS = 10 * 60 * 1000;
const MAX_REMEMBERED = 20000;

// Kirish ma'lumoti umuman yo'q foydalanuvchi — mehmon.
const guestSql = (prefix = "") =>
  ["phone", "email", "google_sub", "apple_sub", "telegram_id", "password_hash"]
    .map((column) => `${prefix}${column} IS NULL`)
    .join(" AND ");

// "Bugun" O'zbekiston vaqti bo'yicha boshlanadi.
const TODAY_SQL = "(date_trunc('day', NOW() AT TIME ZONE 'Asia/Tashkent') AT TIME ZONE 'Asia/Tashkent')";

function readDevice(req) {
  const id = String(req.headers["x-device-id"] || "").trim();
  if (!DEVICE_ID_RE.test(id)) return null;
  if (BOT_RE.test(String(req.headers["user-agent"] || ""))) return null;
  const platform = String(req.headers["x-platform"] || "").trim().toLowerCase();
  return { id, platform: PLATFORMS.has(platform) ? platform : "" };
}

function createDeviceStats(dbApi) {
  const touched = new Map(); // deviceId -> oxirgi yozilgan vaqt
  const guestInFlight = new Map(); // deviceId -> Promise<user>

  async function ensureTables() {
    await dbApi.run(`
      CREATE TABLE IF NOT EXISTS devices (
        id TEXT PRIMARY KEY,
        platform TEXT NOT NULL DEFAULT '',
        user_id BIGINT NULL REFERENCES users(id) ON DELETE SET NULL,
        first_seen TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_seen TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);
    await dbApi.run(`CREATE INDEX IF NOT EXISTS devices_last_seen_idx ON devices (last_seen);`);
  }

  async function save(device, userId = null) {
    await dbApi.run(
      `
        INSERT INTO devices (id, platform, user_id) VALUES (?, ?, ?)
        ON CONFLICT (id) DO UPDATE SET
          last_seen = NOW(),
          platform = COALESCE(NULLIF(EXCLUDED.platform, ''), devices.platform),
          user_id = COALESCE(EXCLUDED.user_id, devices.user_id)
      `,
      [device.id, device.platform, userId]
    );
  }

  // So'rovni kutdirmaydi; statistika yozilmay qolsa ham API ishlayveradi.
  function middleware(req, _res, next) {
    const device = req.method !== "OPTIONS" && req.path.startsWith("/api/") ? readDevice(req) : null;
    if (device) {
      const now = Date.now();
      if (now - (touched.get(device.id) || 0) >= TOUCH_INTERVAL_MS) {
        if (touched.size >= MAX_REMEMBERED) touched.clear();
        touched.set(device.id, now);
        save(device).catch((error) => {
          touched.delete(device.id);
          console.error("[devices] yozib bo'lmadi:", error?.message || error);
        });
      }
    }
    next();
  }

  // Shu qurilmaning mehmon profili bo'lsa o'shani qaytaradi (sessiya eskirgan, chiqib ketgan va h.k.),
  // bo'lmasa `createUser` bilan yaratadi. Profil keyin akkauntga aylangan bo'lsa, qayta berilmaydi.
  function findOrCreateGuest(device, createUser) {
    const running = guestInFlight.get(device.id);
    if (running) return running;
    const task = (async () => {
      const existing = await dbApi.get(
        `
          SELECT u.* FROM devices d JOIN users u ON u.id = d.user_id
          WHERE d.id = ? AND u.is_admin = FALSE AND ${guestSql("u.")}
        `,
        [device.id]
      );
      if (existing) return existing;
      const user = await createUser();
      await save(device, user.id);
      return user;
    })().finally(() => guestInFlight.delete(device.id));
    guestInFlight.set(device.id, task);
    return task;
  }

  async function summary() {
    const devices = await dbApi.get(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE last_seen >= ${TODAY_SQL})::int AS active_today,
        COUNT(*) FILTER (WHERE last_seen >= NOW() - INTERVAL '30 days')::int AS active_month,
        COUNT(*) FILTER (WHERE first_seen >= ${TODAY_SQL})::int AS new_today,
        COUNT(*) FILTER (WHERE platform = 'web')::int AS web,
        COUNT(*) FILTER (WHERE platform = 'android')::int AS android,
        COUNT(*) FILTER (WHERE platform = 'ios')::int AS ios
      FROM devices
    `);
    const accounts = await dbApi.get(`SELECT COUNT(*)::int AS total FROM users WHERE NOT (${guestSql()})`);
    return {
      devices: devices.total,
      activeToday: devices.active_today,
      activeMonth: devices.active_month,
      newToday: devices.new_today,
      platforms: { web: devices.web, android: devices.android, ios: devices.ios },
      accounts: accounts.total
    };
  }

  return { ensureTables, middleware, findOrCreateGuest, summary };
}

module.exports = { createDeviceStats, readDevice };
