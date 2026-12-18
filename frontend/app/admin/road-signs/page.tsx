"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, DownloadCloud, ImagePlus, Plus, Save, Search, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/app/auth-provider";
import { jsonOrError } from "@/lib/api-authed";
import { getImageVariants, resolveQuestionImage } from "@/lib/question-image";

type I18n = { uz_latn: string; uz_cyrl: string; ru: string };
type Group = { key: string; title: I18n };
type Sign = { id: number; code: string; group: string; order: number; name: I18n; description: I18n; image: string };
type AdminData = { groups: Group[]; signs: Sign[]; seed: { total: number; missing: number; withoutImage: number } };

const LANGS: Array<{ key: keyof I18n; label: string }> = [
  { key: "uz_latn", label: "Lotin" },
  { key: "uz_cyrl", label: "Кирилл" },
  { key: "ru", label: "Русский" }
];

const emptyI18n = (): I18n => ({ uz_latn: "", uz_cyrl: "", ru: "" });
type Form = { id: number | null; code: string; group: string; order: string; name: I18n; description: I18n; image: string };
const emptyForm = (group = ""): Form => ({ id: null, code: "", group, order: "", name: emptyI18n(), description: emptyI18n(), image: "" });

function thumb(url: string) {
  const variants = getImageVariants(url);
  return variants ? variants.s : resolveQuestionImage(url);
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Faylni o‘qib bo‘lmadi"));
    reader.readAsDataURL(file);
  });
}

export default function AdminRoadSignsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { authFetch, authReady } = useAuth();
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState<{ done: number; failed: string[] } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const dataQuery = useQuery({
    queryKey: ["admin-road-signs"],
    enabled: authReady,
    queryFn: async () => (await jsonOrError(await authFetch("/api/admin/road-signs"))) as AdminData
  });
  const data = dataQuery.data;
  const groups = data?.groups || [];
  const groupTitle = (key: string) => groups.find((group) => group.key === key)?.title.uz_latn || key;

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (data?.signs || []).filter((sign) => {
      if (groupFilter && sign.group !== groupFilter) return false;
      if (!q) return true;
      return sign.code.startsWith(q) || Object.values(sign.name).some((name) => name.toLowerCase().includes(q));
    });
  }, [data, search, groupFilter]);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-road-signs"] });

  async function runImport() {
    if (importing) return;
    const failed: string[] = [];
    let done = 0;
    setImporting({ done, failed });
    try {
      // Server har chaqiruvda 8 tadan belgi qo'shadi/rasmini yuklaydi; qolmaguncha davom etamiz.
      for (let guard = 0; guard < 100; guard += 1) {
        const result = await jsonOrError(
          await authFetch("/api/admin/road-signs/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ limit: 8, skipCodes: failed })
          })
        );
        for (const item of result.results || []) {
          if (item.ok) done += 1;
          else failed.push(String(item.code));
        }
        setImporting({ done, failed: [...failed] });
        if (!result.processed || !result.remaining) break;
      }
      toast.success(`Import tugadi: ${done} ta belgi${failed.length ? `, ${failed.length} ta xato` : ""}`);
    } catch (error: any) {
      toast.error(error?.message || "Import to‘xtadi");
    } finally {
      setImporting(null);
      void refresh();
    }
  }

  function edit(sign: Sign) {
    setForm({
      id: sign.id,
      code: sign.code,
      group: sign.group,
      order: String(sign.order || ""),
      name: { ...emptyI18n(), ...sign.name },
      description: { ...emptyI18n(), ...sign.description },
      image: sign.image
    });
  }

  async function save() {
    if (!form) return;
    setSaving(true);
    try {
      const payload = { code: form.code, group: form.group, order: Number(form.order) || 0, name: form.name, description: form.description };
      const result = await jsonOrError(
        await authFetch(form.id ? `/api/admin/road-signs/${form.id}` : "/api/admin/road-signs", {
          method: form.id ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        })
      );
      toast.success("Saqlandi");
      setForm((current) => (current ? { ...current, id: result.sign.id, order: String(result.sign.order || "") } : current));
      void refresh();
    } catch (error: any) {
      toast.error(error?.message || "Saqlanmadi");
    } finally {
      setSaving(false);
    }
  }

  async function uploadImage(file: File) {
    if (!form?.id) {
      toast.error("Avval belgini saqlang, keyin rasm yuklang");
      return;
    }
    setSaving(true);
    try {
      const imageBase64 = await readAsDataUrl(file);
      const result = await jsonOrError(
        await authFetch(`/api/admin/road-signs/${form.id}/image`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ imageBase64 })
        })
      );
      setForm((current) => (current ? { ...current, image: result.sign.image } : current));
      toast.success("Rasm yuklandi (3 o‘lchamda siqildi)");
      void refresh();
    } catch (error: any) {
      toast.error(error?.message || "Rasm yuklanmadi");
    } finally {
      setSaving(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function remove() {
    if (!form?.id) return;
    if (!window.confirm(`${form.code} belgisini o‘chirasizmi? Rasmi ham o‘chadi.`)) return;
    setSaving(true);
    try {
      await jsonOrError(await authFetch(`/api/admin/road-signs/${form.id}`, { method: "DELETE" }));
      toast.success("O‘chirildi");
      setForm(null);
      void refresh();
    } catch (error: any) {
      toast.error(error?.message || "O‘chirilmadi");
    } finally {
      setSaving(false);
    }
  }

  const seed = data?.seed;
  const importNeeded = Boolean(seed && (seed.missing > 0 || seed.withoutImage > 0));

  return (
    <section className="adminSectionPage roadSignsAdmin">
      <div className="adminSectionHeader">
        <button className="btn btn-ghost" type="button" onClick={() => router.push("/admin")}>
          <ArrowLeft className="lucide" aria-hidden="true" /> Orqaga
        </button>
        <div className="roadSignsAdminHeadActions">
          <button className="btn btn-ghost" type="button" onClick={() => setForm(emptyForm(groupFilter || groups[0]?.key || ""))}>
            <Plus className="lucide" aria-hidden="true" /> Yangi belgi
          </button>
          {importNeeded || importing ? (
            <button className="btn btn-primary" type="button" onClick={runImport} disabled={Boolean(importing)}>
              <DownloadCloud className="lucide" aria-hidden="true" />
              {importing
                ? `Yuklanmoqda... ${importing.done}${importing.failed.length ? ` (xato: ${importing.failed.length})` : ""}`
                : `Boshlang‘ich ro‘yxatni yuklash (${seed?.missing || 0} yangi, ${seed?.withoutImage || 0} rasmsiz)`}
            </button>
          ) : null}
        </div>
      </div>

      <div className="card roadSignsAdminFilters">
        <label className="roadSignsSearch">
          <Search className="lucide" aria-hidden="true" />
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Raqam yoki nom bo‘yicha qidirish" />
        </label>
        <select className="input" value={groupFilter} onChange={(event) => setGroupFilter(event.target.value)}>
          <option value="">Barcha guruhlar ({data?.signs.length || 0})</option>
          {groups.map((group) => (
            <option key={group.key} value={group.key}>
              {group.title.uz_latn} ({(data?.signs || []).filter((sign) => sign.group === group.key).length})
            </option>
          ))}
        </select>
      </div>

      <div className="roadSignsAdminLayout">
        <div className="roadSignsAdminList">
          {dataQuery.isLoading ? <div className="card roadSignsEmpty">Yuklanmoqda...</div> : null}
          {!dataQuery.isLoading && !list.length ? <div className="card roadSignsEmpty">Belgi topilmadi</div> : null}
          {list.map((sign) => (
            <button
              key={sign.id}
              type="button"
              className={`roadSignsAdminRow ${form?.id === sign.id ? "active" : ""}`}
              onClick={() => edit(sign)}
            >
              <span className="roadSignsAdminThumb">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {sign.image ? <img src={thumb(sign.image)} alt="" loading="lazy" /> : <ImagePlus className="lucide" aria-hidden="true" />}
              </span>
              <span className="roadSignsAdminCode">{sign.code}</span>
              <span className="roadSignsAdminName">
                {sign.name.uz_latn}
                <small>{groupTitle(sign.group)}{!sign.name.uz_cyrl || !sign.name.ru ? " · tarjima to‘liq emas" : ""}</small>
              </span>
            </button>
          ))}
        </div>

        {form ? (
          <div className="card roadSignsAdminEditor">
            <div className="roadSignsAdminEditorHead">
              <span className="roadSignsAdminEditorImage">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {form.image ? <img src={thumb(form.image)} alt="" /> : <ImagePlus className="lucide" aria-hidden="true" />}
              </span>
              <div className="roadSignsAdminEditorHeadText">
                <div className="adminTopicTitle">{form.id ? `${form.code} — tahrirlash` : "Yangi belgi"}</div>
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="adminHiddenFileInput" onChange={(event) => event.target.files?.[0] && void uploadImage(event.target.files[0])} />
                <button className="btn btn-ghost btn-sm" type="button" disabled={saving || !form.id} onClick={() => fileRef.current?.click()}>
                  <ImagePlus className="lucide" aria-hidden="true" /> {form.image ? "Rasmni almashtirish" : "Rasm yuklash"}
                </button>
              </div>
            </div>

            <div className="roadSignsAdminFields">
              <label>
                Raqami
                <input className="input" value={form.code} placeholder="1.17" onChange={(event) => setForm({ ...form, code: event.target.value })} />
              </label>
              <label>
                Guruh
                <select className="input" value={form.group} onChange={(event) => setForm({ ...form, group: event.target.value })}>
                  <option value="">Tanlang</option>
                  {groups.map((group) => (
                    <option key={group.key} value={group.key}>
                      {group.title.uz_latn}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Tartib raqami
                <input className="input" inputMode="numeric" value={form.order} placeholder="avtomatik" onChange={(event) => setForm({ ...form, order: event.target.value })} />
              </label>
            </div>

            {LANGS.map((lang) => (
              <div key={lang.key} className="roadSignsAdminLang">
                <div className="roadSignsAdminLangLabel">{lang.label}</div>
                <input
                  className="input"
                  value={form.name[lang.key]}
                  placeholder="Belgi nomi"
                  onChange={(event) => setForm({ ...form, name: { ...form.name, [lang.key]: event.target.value } })}
                />
                <textarea
                  className="input adminTextarea roadSignsAdminDesc"
                  value={form.description[lang.key]}
                  placeholder="Izoh (ixtiyoriy)"
                  onChange={(event) => setForm({ ...form, description: { ...form.description, [lang.key]: event.target.value } })}
                />
              </div>
            ))}

            <div className="adminOptionsToolbar">
              <button className="btn btn-primary" type="button" onClick={save} disabled={saving}>
                <Save className="lucide" aria-hidden="true" /> {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
              {form.id ? (
                <button className="btn btn-danger" type="button" onClick={remove} disabled={saving}>
                  <Trash2 className="lucide" aria-hidden="true" /> O‘chirish
                </button>
              ) : null}
              <button className="btn btn-ghost" type="button" onClick={() => setForm(null)} disabled={saving}>
                Yopish
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
