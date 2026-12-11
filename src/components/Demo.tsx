import { useMemo, useState } from "react";
import { fa, monthly, products, toman, type Product } from "../data";

const tabs = [
  { id: "items", label: "کالا و قیمت", icon: "🏷️" },
  { id: "stock", label: "انبار", icon: "📦" },
  { id: "invoice", label: "فاکتور", icon: "🧾" },
  { id: "report", label: "گزارش", icon: "📊" },
] as const;
type Tab = (typeof tabs)[number]["id"];

export default function Demo() {
  const [tab, setTab] = useState<Tab>("items");
  const [cart, setCart] = useState<Record<number, number>>({ 5: 2, 7: 1 });

  const add = (id: number) => setCart((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-teal-900/10">
      <div className="flex gap-1 overflow-x-auto border-b border-slate-100 bg-slate-50 p-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              tab === t.id ? "bg-teal-600 text-white shadow" : "text-slate-600 hover:bg-white"
            }`}
          >
            <span>{t.icon}</span>
            {t.label}
            {t.id === "invoice" && cartCount > 0 && (
              <span className="rounded-full bg-amber-400 px-2 text-xs text-slate-900">{fa(cartCount)}</span>
            )}
          </button>
        ))}
      </div>
      <div className="min-h-[460px] p-4 sm:p-6">
        {tab === "items" && <Items add={add} goInvoice={() => setTab("invoice")} />}
        {tab === "stock" && <Stock />}
        {tab === "invoice" && <Invoice cart={cart} setCart={setCart} />}
        {tab === "report" && <Report />}
      </div>
    </div>
  );
}

function Items({ add, goInvoice }: { add: (id: number) => void; goInvoice: () => void }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<"name" | "price" | "stock">("name");
  const [open, setOpen] = useState<number | null>(null);
  const [added, setAdded] = useState<number | null>(null);

  const list = useMemo(() => {
    const s = q.trim();
    const f = products.filter((p) => !s || p.name.includes(s) || p.code.toLowerCase().includes(s.toLowerCase()) || p.barcode.includes(s));
    return [...f].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name, "fa") : sort === "price" ? b.sell - a.sell : a.stock - b.stock
    );
  }, [q, sort]);

  return (
    <div>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <span className="absolute top-1/2 right-3 -translate-y-1/2">🔍</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="جستجوی نام، کد یا بارکد…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pr-10 pl-4 outline-none focus:border-teal-500 focus:bg-white"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-teal-500"
        >
          <option value="name">مرتب‌سازی: نام</option>
          <option value="price">مرتب‌سازی: گران‌ترین</option>
          <option value="stock">مرتب‌سازی: کم‌موجودی</option>
        </select>
      </div>

      <ul className="space-y-2">
        {list.map((p) => (
          <li key={p.id} className="rounded-2xl border border-slate-100 bg-white transition hover:border-teal-200">
            <div className="flex items-center gap-3 p-3">
              <button onClick={() => setOpen(open === p.id ? null : p.id)} className="flex flex-1 items-center gap-3 text-right">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-2xl">{p.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-slate-800">{p.name}</span>
                  <span className="text-xs text-slate-500">
                    کد {p.code} · موجودی {fa(p.stock)}
                    {p.stock < p.min && <span className="mr-2 rounded bg-rose-100 px-1.5 py-0.5 text-rose-600">کم‌موجودی</span>}
                  </span>
                </span>
                <span className="text-sm font-bold text-teal-700">{toman(p.sell)}</span>
              </button>
              <button
                onClick={() => {
                  add(p.id);
                  setAdded(p.id);
                  setTimeout(() => setAdded(null), 1200);
                }}
                className="rounded-xl bg-amber-400 px-3 py-2 text-sm font-bold text-slate-900 transition hover:bg-amber-300 active:scale-95"
              >
                {added === p.id ? "✓" : "＋ فاکتور"}
              </button>
            </div>
            {open === p.id && <PriceDetail p={p} goInvoice={goInvoice} />}
          </li>
        ))}
        {list.length === 0 && <li className="py-12 text-center text-slate-400">کالایی پیدا نشد 🤷‍♂️</li>}
      </ul>
    </div>
  );
}

function PriceDetail({ p, goInvoice }: { p: Product; goInvoice: () => void }) {
  const history = [p.sell * 0.88, p.sell * 0.92, p.sell * 0.95, p.sell * 0.97, p.sell];
  const max = Math.max(...history);
  return (
    <div className="grid gap-4 border-t border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2">
      <dl className="space-y-1.5 text-sm">
        <Row k="قیمت خرید" v={toman(p.buy)} />
        <Row k="قیمت فروش" v={toman(p.sell)} />
        <Row k="قیمت عمده" v={toman(p.wholesale)} />
        <Row k="سود هر واحد" v={toman(p.sell - p.buy)} accent />
        <Row k="بارکد" v={p.barcode.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[+d])} />
      </dl>
      <div>
        <div className="mb-2 text-xs font-semibold text-slate-500">تاریخچهٔ تغییر قیمت فروش</div>
        <div className="flex h-20 items-end gap-2">
          {history.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full rounded-t-md bg-gradient-to-t from-teal-600 to-teal-400" style={{ height: `${(h / max) * 100}%` }} />
              <span className="text-[10px] text-slate-400">{fa(i + 1)}</span>
            </div>
          ))}
        </div>
        <button onClick={goInvoice} className="mt-3 text-xs font-semibold text-teal-700 hover:underline">
          رفتن به فاکتور ←
        </button>
      </div>
    </div>
  );
}

function Row({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-slate-500">{k}</dt>
      <dd className={`font-semibold ${accent ? "text-emerald-600" : "text-slate-800"}`}>{v}</dd>
    </div>
  );
}

function Stock() {
  const low = products.filter((p) => p.stock < p.min);
  const idle = products.filter((p) => p.idleDays > 30);
  const forecast = [...products]
    .map((p) => ({ ...p, days: Math.floor(p.stock / p.daily) }))
    .sort((a, b) => a.days - b.days)
    .slice(0, 5);
  const [bought, setBought] = useState<number[]>([]);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl border border-rose-100 bg-rose-50/50 p-4">
        <h3 className="mb-3 flex items-center gap-2 font-bold text-rose-700">🚨 هشدار کم‌موجودی / لیست خرید</h3>
        <ul className="space-y-2">
          {low.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 rounded-xl bg-white p-3 text-sm">
              <span>
                {p.emoji} {p.name}
                <span className="block text-xs text-slate-500">
                  موجودی {fa(p.stock)} از حداقل {fa(p.min)} — بخر: <b>{fa(p.min * 2 - p.stock)}</b>
                </span>
              </span>
              <button
                onClick={() => setBought((b) => (b.includes(p.id) ? b.filter((x) => x !== p.id) : [...b, p.id]))}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-bold ${bought.includes(p.id) ? "bg-emerald-500 text-white" : "bg-rose-600 text-white"}`}
              >
                {bought.includes(p.id) ? "خریده شد ✓" : "در لیست خرید"}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4">
        <h3 className="mb-3 font-bold text-amber-700">⏳ پیش‌بینی تمام‌شدن کالا</h3>
        <ul className="space-y-3">
          {forecast.map((p) => (
            <li key={p.id} className="text-sm">
              <div className="mb-1 flex justify-between">
                <span>{p.emoji} {p.name}</span>
                <b className={p.days <= 2 ? "text-rose-600" : "text-slate-700"}>{fa(p.days)} روز دیگر</b>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white">
                <div
                  className={`h-full rounded-full ${p.days <= 2 ? "bg-rose-500" : p.days <= 5 ? "bg-amber-400" : "bg-emerald-500"}`}
                  style={{ width: `${Math.min(100, (p.days / 15) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 lg:col-span-2">
        <h3 className="mb-3 font-bold text-slate-700">🕸️ کالاهای راکد (بیش از ۳۰ روز بدون فروش)</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {idle.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-xl bg-white p-3 text-sm">
              <span>{p.emoji} {p.name}</span>
              <span className="text-xs text-slate-500">{fa(p.idleDays)} روز · سرمایهٔ بلوکه: {toman(p.buy * p.stock)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Invoice({ cart, setCart }: { cart: Record<number, number>; setCart: (c: Record<number, number>) => void }) {
  const [discount, setDiscount] = useState(0);
  const [mode, setMode] = useState<"cash" | "credit">("cash");
  const [paid, setPaid] = useState(0);
  const [done, setDone] = useState(false);

  const lines = Object.entries(cart)
    .filter(([, q]) => q > 0)
    .map(([id, q]) => ({ p: products.find((x) => x.id === +id)!, q }));
  const sub = lines.reduce((s, l) => s + l.p.sell * l.q, 0);
  const total = Math.max(0, sub - discount);
  const debt = mode === "credit" ? Math.max(0, total - paid) : 0;

  const change = (id: number, d: number) => setCart({ ...cart, [id]: Math.max(0, (cart[id] ?? 0) + d) });

  if (done)
    return (
      <div className="flex h-[400px] flex-col items-center justify-center gap-3 text-center">
        <div className="text-6xl">✅</div>
        <h3 className="text-2xl font-extrabold text-slate-800">فاکتور ثبت شد</h3>
        <p className="text-slate-500">موجودی انبار به‌روزرسانی شد{debt > 0 && ` و ${toman(debt)} به بدهی مشتری اضافه شد`}.</p>
        <div className="mt-2 flex gap-2">
          <button className="rounded-xl bg-teal-600 px-5 py-2.5 font-semibold text-white">📄 ارسال PDF</button>
          <button
            onClick={() => {
              setCart({});
              setDiscount(0);
              setPaid(0);
              setDone(false);
            }}
            className="rounded-xl bg-slate-100 px-5 py-2.5 font-semibold text-slate-700"
          >
            فاکتور جدید
          </button>
        </div>
      </div>
    );

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <h3 className="mb-3 font-bold text-slate-700">فاکتور فروش</h3>
        {lines.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-slate-200 py-16 text-center text-slate-400">
            فاکتور خالی است. از تب «کالا و قیمت» کالا اضافه کنید 🛒
          </div>
        ) : (
          <ul className="space-y-2">
            {lines.map(({ p, q }) => (
              <li key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                <span className="text-2xl">{p.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{p.name}</div>
                  <div className="text-xs text-slate-500">{toman(p.sell)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => change(p.id, -1)} className="h-8 w-8 rounded-lg bg-slate-100 font-bold hover:bg-slate-200">−</button>
                  <span className="w-6 text-center font-bold">{fa(q)}</span>
                  <button onClick={() => change(p.id, 1)} className="h-8 w-8 rounded-lg bg-teal-100 font-bold text-teal-700 hover:bg-teal-200">＋</button>
                </div>
                <div className="w-28 text-left text-sm font-bold">{toman(p.sell * q)}</div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-4 rounded-2xl bg-slate-50 p-4 lg:col-span-2">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1">
          {(["cash", "credit"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-lg py-2 text-sm font-semibold ${mode === m ? "bg-teal-600 text-white" : "text-slate-500"}`}
            >
              {m === "cash" ? "💵 نقد" : "📒 نسیه"}
            </button>
          ))}
        </div>
        <label className="block text-sm">
          <span className="text-slate-500">تخفیف (تومان)</span>
          <input
            type="number"
            min={0}
            value={discount || ""}
            onChange={(e) => setDiscount(+e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500"
          />
        </label>
        {mode === "credit" && (
          <label className="block text-sm">
            <span className="text-slate-500">پرداختی اولیه (تومان)</span>
            <input
              type="number"
              min={0}
              value={paid || ""}
              onChange={(e) => setPaid(+e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 outline-none focus:border-teal-500"
            />
          </label>
        )}
        <div className="space-y-1 border-t border-slate-200 pt-3 text-sm">
          <Row k="جمع کل" v={toman(sub)} />
          <Row k="تخفیف" v={toman(discount)} />
          <div className="flex justify-between pt-1 text-lg font-extrabold text-teal-700">
            <span>قابل پرداخت</span>
            <span>{toman(total)}</span>
          </div>
          {debt > 0 && <Row k="مانده بدهی مشتری" v={toman(debt)} accent />}
        </div>
        <button
          disabled={lines.length === 0}
          onClick={() => setDone(true)}
          className="w-full rounded-xl bg-amber-400 py-3 font-extrabold text-slate-900 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          ثبت فاکتور
        </button>
      </div>
    </div>
  );
}

function Report() {
  const [metric, setMetric] = useState<"sales" | "profit">("sales");
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(...monthly.map((m) => m[metric]));
  const invValue = products.reduce((s, p) => s + p.buy * p.stock, 0);
  const totalProfit = monthly.reduce((s, m) => s + m.profit, 0);
  const totalSales = monthly.reduce((s, m) => s + m.sales, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="فروش ۶ ماه" value={`${fa(totalSales)} م.ت`} color="from-teal-500 to-emerald-500" />
        <Stat label="سود خالص" value={`${fa(totalProfit)} م.ت`} color="from-amber-400 to-orange-500" />
        <Stat label="ارزش موجودی انبار" value={toman(invValue)} color="from-indigo-500 to-violet-500" />
      </div>
      <div className="rounded-2xl border border-slate-100 p-4">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold text-slate-700">نمودار ماهانه (میلیون تومان)</h3>
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs font-semibold">
            {(["sales", "profit"] as const).map((k) => (
              <button key={k} onClick={() => setMetric(k)} className={`rounded-md px-3 py-1.5 ${metric === k ? "bg-white shadow text-teal-700" : "text-slate-500"}`}>
                {k === "sales" ? "فروش" : "سود"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex h-56 items-end gap-3">
          {monthly.map((m, i) => (
            <div
              key={m.m}
              className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <span className={`text-xs font-bold text-teal-700 transition ${hover === i ? "opacity-100" : "opacity-0"}`}>{fa(m[metric])}</span>
              <div
                className={`w-full rounded-t-xl transition-all duration-500 ${metric === "sales" ? "bg-gradient-to-t from-teal-600 to-teal-300" : "bg-gradient-to-t from-amber-500 to-amber-300"} ${hover === i ? "opacity-100" : "opacity-85"}`}
                style={{ height: `${(m[metric] / max) * 80}%` }}
              />
              <span className="text-[11px] text-slate-500">{m.m}</span>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-slate-400">* داده‌های نمایشی برای معرفی برنامه هستند.</p>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className={`rounded-2xl bg-gradient-to-br ${color} p-4 text-white shadow-lg`}>
      <div className="text-xs opacity-90">{label}</div>
      <div className="mt-1 text-xl font-extrabold">{value}</div>
    </div>
  );
}
