import { useMemo, useState } from "react";
import { invNet, invProfit, invDue, useStore } from "./store";
import { Empty, fa, monthKey, toman } from "./ui";

export default function Reports() {
  const { db } = useStore();
  const [metric, setMetric] = useState<"sales" | "profit">("sales");

  const data = useMemo(() => {
    const map = new Map<string, { t: number; sales: number; profit: number }>();
    const touch = (iso: string) => {
      const k = monthKey(iso);
      if (!map.has(k)) map.set(k, { t: new Date(iso).getTime(), sales: 0, profit: 0 });
      return map.get(k)!;
    };
    for (const i of db.invoices) {
      if (i.type !== "sale" || i.void) continue;
      const m = touch(i.date);
      m.t = Math.min(m.t, new Date(i.date).getTime());
      m.sales += invNet(i);
      m.profit += invProfit(i);
    }
    for (const e of db.expenses) touch(e.date).profit -= e.amount;
    return [...map.entries()].sort((a, b) => a[1].t - b[1].t).slice(-6);
  }, [db.invoices, db.expenses]);

  const sales = db.invoices.filter((i) => i.type === "sale" && !i.void);
  const totalSales = sales.reduce((s, i) => s + invNet(i), 0);
  const gross = sales.reduce((s, i) => s + invProfit(i), 0);
  const expenses = db.expenses.reduce((s, e) => s + e.amount, 0);
  const net = gross - expenses;
  const invValue = db.products.reduce((s, p) => s + p.buy * Math.max(0, p.stock), 0);
  const receivable = db.invoices.filter((i) => i.type === "sale").reduce((s, i) => s + invDue(i), 0);
  const payable = db.invoices.filter((i) => i.type === "buy").reduce((s, i) => s + invDue(i), 0);
  const max = Math.max(1, ...data.map(([, v]) => Math.abs(v[metric])));

  const top = useMemo(() => {
    const m = new Map<string, { name: string; qty: number }>();
    sales.forEach((i) => i.lines.forEach((l) => {
      const e = m.get(l.pid) ?? { name: l.name, qty: 0 };
      e.qty += l.qty - l.returned;
      m.set(l.pid, e);
    }));
    return [...m.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db.invoices]);

  const Card = ({ label, value, tone }: { label: string; value: number; tone: string }) => (
    <div className={`rounded-2xl p-3 text-white shadow ${tone}`}>
      <div className="text-[11px] opacity-85">{label}</div>
      <div className="mt-0.5 text-lg font-extrabold">{fa(value)}</div>
      <div className="text-[10px] opacity-70">تومان</div>
    </div>
  );

  return (
    <div className="space-y-4 p-4">
      <div className="grid grid-cols-2 gap-3">
        <Card label="کل فروش" value={totalSales} tone="bg-gradient-to-br from-teal-500 to-emerald-500" />
        <Card label="سود ناخالص" value={gross} tone="bg-gradient-to-br from-sky-500 to-blue-600" />
        <Card label="هزینه‌ها" value={expenses} tone="bg-gradient-to-br from-amber-500 to-orange-500" />
        <Card label="سود خالص" value={net} tone={net >= 0 ? "bg-gradient-to-br from-emerald-600 to-green-700" : "bg-gradient-to-br from-rose-500 to-red-600"} />
        <Card label="ارزش موجودی" value={invValue} tone="bg-gradient-to-br from-indigo-500 to-violet-600" />
        <Card label="طلب از مشتری‌ها" value={receivable} tone="bg-gradient-to-br from-fuchsia-500 to-pink-600" />
      </div>
      {payable > 0 && <p className="rounded-xl bg-indigo-50 p-3 text-sm text-indigo-700">بدهی شما به تأمین‌کننده‌ها: <b>{toman(payable)}</b></p>}

      <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-extrabold">فروش ماهانه</h3>
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1 text-xs font-bold">
            {(["sales", "profit"] as const).map((k) => (
              <button key={k} onClick={() => setMetric(k)} className={`rounded-md px-3 py-1.5 ${metric === k ? "bg-white text-teal-700 shadow" : "text-slate-500"}`}>{k === "sales" ? "فروش" : "سود خالص"}</button>
            ))}
          </div>
        </div>
        {data.length === 0 ? <Empty icon="📊" text="با ثبت فاکتور فروش، نمودار اینجا نمایش داده می‌شود." /> : (
          <div className="flex h-48 items-end gap-2" dir="rtl">
            {data.map(([k, v]) => (
              <div key={k} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-bold text-slate-500">{fa(Math.round(v[metric] / 1000))}k</span>
                <div
                  className={`w-full rounded-t-lg ${v[metric] < 0 ? "bg-rose-400" : metric === "sales" ? "bg-gradient-to-t from-teal-600 to-teal-300" : "bg-gradient-to-t from-amber-500 to-amber-300"}`}
                  style={{ height: `${Math.max(3, (Math.abs(v[metric]) / max) * 72)}%` }}
                />
                <span className="text-center text-[10px] leading-tight text-slate-500">{k.replace(/\s?\d+$|\s?[۰-۹]+$/, "")}</span>
              </div>
            ))}
          </div>
        )}
        <p className="mt-2 text-[11px] text-slate-400">اعداد نمودار به هزار تومان (k) است.</p>
      </div>

      {top.length > 0 && (
        <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-100">
          <h3 className="mb-3 font-extrabold">پرفروش‌ترین‌ها</h3>
          <ul className="space-y-2">
            {top.map((t, i) => (
              <li key={t.name} className="flex items-center gap-2 text-sm">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-xs font-extrabold text-amber-700">{fa(i + 1)}</span>
                <span className="flex-1 truncate">{t.name}</span>
                <b>{fa(t.qty)} عدد</b>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
