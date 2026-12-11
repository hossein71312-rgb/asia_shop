import { useMemo, useState } from "react";
import { demoDB, nowISO, uid, useStore, type Product } from "./store";
import { Badge, Btn, Empty, Field, NumInput, Scanner, Search, Sheet, TextInput, dateFa, fa, toman } from "./ui";

const blank = (): Product => ({
  id: uid(), name: "", code: "", barcode: "", buy: 0, sell: 0, wholesale: 0, stock: 0, min: 0, history: [], createdAt: nowISO(),
});

async function resizeImage(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((r) => { img.onload = r; img.src = url; });
  const s = 160 / Math.max(img.width, img.height);
  const c = document.createElement("canvas");
  c.width = img.width * Math.min(1, s);
  c.height = img.height * Math.min(1, s);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return c.toDataURL("image/jpeg", 0.7);
}

export function Thumb({ p, size = 12 }: { p: Pick<Product, "image" | "name">; size?: number }) {
  const cls = `h-${size} w-${size}`;
  return p.image ? (
    <img src={p.image} alt="" className={`${cls} shrink-0 rounded-xl object-cover`} style={{ width: size * 4, height: size * 4 }} />
  ) : (
    <span className="flex shrink-0 items-center justify-center rounded-xl bg-teal-50 font-extrabold text-teal-600" style={{ width: size * 4, height: size * 4 }}>
      {p.name.trim().charAt(0) || "؟"}
    </span>
  );
}

export default function Products() {
  const { db, saveProduct, deleteProduct, update } = useStore();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"name" | "sell" | "stock">("name");
  const [edit, setEdit] = useState<Product | null>(null);
  const [scan, setScan] = useState(false);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const f = db.products.filter((p) => !s || p.name.toLowerCase().includes(s) || p.code.toLowerCase().includes(s) || p.barcode.includes(s));
    return [...f].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name, "fa") : sort === "sell" ? b.sell - a.sell : a.stock - b.stock
    );
  }, [db.products, q, sort]);

  return (
    <div className="space-y-3 p-4">
      <Search value={q} onChange={setQ} placeholder="نام، کد یا بارکد…" onScan={() => setScan(true)} />
      <div className="flex gap-2 text-xs font-semibold">
        {([["name", "نام"], ["sell", "گران‌ترین"], ["stock", "کم‌موجودی"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setSort(k)} className={`rounded-full px-3 py-1.5 ${sort === k ? "bg-teal-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>
            {l}
          </button>
        ))}
        <span className="mr-auto self-center text-slate-400">{fa(list.length)} کالا</span>
      </div>

      {db.products.length === 0 ? (
        <Empty icon="📦" text="هنوز کالایی ثبت نکرده‌اید.">
          <div className="flex gap-2">
            <Btn onClick={() => setEdit(blank())}>＋ افزودن کالا</Btn>
            <Btn tone="ghost" onClick={() => update((d) => ({ ...d, ...demoDB(), nextNo: d.nextNo }))}>بارگذاری نمونه</Btn>
          </div>
        </Empty>
      ) : (
        <ul className="space-y-2">
          {list.map((p) => (
            <li key={p.id}>
              <button onClick={() => setEdit(p)} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-right shadow-sm ring-1 ring-slate-100 active:bg-slate-50">
                <Thumb p={p} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-slate-800">{p.name}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                    {p.code && <span>کد {p.code}</span>}
                    <span>موجودی {fa(p.stock)}</span>
                    {p.stock <= 0 ? <Badge tone="red">تمام شد</Badge> : p.stock < p.min && <Badge tone="amber">کم‌موجودی</Badge>}
                  </span>
                </span>
                <span className="text-left">
                  <span className="block text-sm font-extrabold text-teal-700">{fa(p.sell)}</span>
                  <span className="text-[11px] text-slate-400">تومان</span>
                </span>
              </button>
            </li>
          ))}
          {list.length === 0 && <Empty icon="🤷" text="کالایی با این مشخصات پیدا نشد." />}
        </ul>
      )}

      <div className="pointer-events-none sticky bottom-3 flex justify-end">
        <button
          onClick={() => setEdit(blank())}
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-400 text-3xl font-bold text-slate-900 shadow-xl active:scale-90"
          aria-label="افزودن کالا"
        >
          ＋
        </button>
      </div>

      <Scanner
        open={scan}
        onClose={() => setScan(false)}
        onResult={(c) => { setQ(c); setScan(false); }}
      />

      {edit && (
        <ProductForm
          key={edit.id}
          initial={edit}
          isNew={!db.products.some((x) => x.id === edit.id)}
          onClose={() => setEdit(null)}
          onSave={(p) => { saveProduct(p); setEdit(null); }}
          onDelete={() => {
            if (confirm("این کالا به سطل بازیافت منتقل شود؟")) { deleteProduct(edit.id); setEdit(null); }
          }}
        />
      )}
    </div>
  );
}

function ProductForm({ initial, isNew, onClose, onSave, onDelete }: {
  initial: Product; isNew: boolean; onClose: () => void; onSave: (p: Product) => void; onDelete: () => void;
}) {
  const [p, setP] = useState(initial);
  const [scan, setScan] = useState(false);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));

  return (
    <Sheet open onClose={onClose} title={isNew ? "کالای جدید" : "ویرایش کالا"}>
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <Thumb p={p} size={16} />
          <label className="cursor-pointer rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">
            📷 عکس کالا
            <input type="file" accept="image/*" hidden onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) set("image", await resizeImage(f));
            }} />
          </label>
          {p.image && <button className="text-xs text-rose-500" onClick={() => set("image", undefined)}>حذف عکس</button>}
        </div>
        <Field label="نام کالا"><TextInput value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="مثلاً برنج هاشمی" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="کد کالا"><TextInput value={p.code} onChange={(e) => set("code", e.target.value)} dir="ltr" /></Field>
          <Field label="بارکد">
            <div className="flex gap-1">
              <TextInput value={p.barcode} onChange={(e) => set("barcode", e.target.value)} dir="ltr" inputMode="numeric" />
              <button onClick={() => setScan(true)} className="w-11 shrink-0 rounded-xl bg-slate-100">📷</button>
            </div>
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <Field label="قیمت خرید"><NumInput value={p.buy} onChange={(n) => set("buy", n)} /></Field>
          <Field label="قیمت فروش"><NumInput value={p.sell} onChange={(n) => set("sell", n)} /></Field>
          <Field label="قیمت عمده"><NumInput value={p.wholesale} onChange={(n) => set("wholesale", n)} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="موجودی"><NumInput value={p.stock} onChange={(n) => set("stock", n)} /></Field>
          <Field label="حداقل موجودی (هشدار)"><NumInput value={p.min} onChange={(n) => set("min", n)} /></Field>
        </div>
        {p.sell > 0 && p.buy > 0 && (
          <p className="rounded-xl bg-emerald-50 p-2.5 text-sm text-emerald-700">
            سود هر واحد: <b>{toman(p.sell - p.buy)}</b> ({fa(Math.round(((p.sell - p.buy) / p.buy) * 100))}٪)
          </p>
        )}

        {!isNew && p.history.length > 0 && (
          <div>
            <div className="mb-1 text-xs font-semibold text-slate-500">تاریخچهٔ تغییر قیمت</div>
            <ul className="max-h-32 space-y-1 overflow-y-auto rounded-xl bg-slate-50 p-2 text-xs">
              {[...p.history].reverse().map((h, i) => (
                <li key={i} className="flex justify-between">
                  <span className="text-slate-400">{dateFa(h.date)}</span>
                  <span>خرید {fa(h.buy)} · فروش <b>{fa(h.sell)}</b></span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <Btn className="flex-1" disabled={!p.name.trim()} onClick={() => onSave({ ...p, name: p.name.trim() })}>ذخیره</Btn>
          {!isNew && <Btn tone="danger" onClick={onDelete}>🗑️</Btn>}
        </div>
      </div>
      <Scanner open={scan} onClose={() => setScan(false)} onResult={(c) => { set("barcode", c); setScan(false); }} />
    </Sheet>
  );
}
