import { useMemo, useState } from "react";
import { useStore } from "./store";
import { Badge, Btn, Empty, fa, shareText, toman } from "./ui";
import { Thumb } from "./Products";

const DAY = 86400000;

export default function Stock() {
  const { db } = useStore();
  const [section, setSection] = useState<"low" | "forecast" | "idle">("low");

  const stats = useMemo(() => {
    const now = Date.now();
    return db.products.map((p) => {
      let sold = 0;
      let last = 0;
      for (const inv of db.invoices) {
        if (inv.type !== "sale" || inv.void) continue;
        const t = new Date(inv.date).getTime();
        for (const l of inv.lines) {
          if (l.pid !== p.id) continue;
          last = Math.max(last, t);
          if (now - t <= 30 * DAY) sold += l.qty - l.returned;
        }
      }
      const ageDays = Math.max(1, Math.min(30, (now - new Date(p.createdAt).getTime()) / DAY));
      const daily = sold / ageDays;
      const days = daily > 0 ? Math.floor(p.stock / daily) : Infinity;
      const idleDays = Math.floor((now - (last || new Date(p.createdAt).getTime())) / DAY);
      return { p, daily, days, idleDays };
    });
  }, [db.products, db.invoices]);

  const low = stats.filter((s) => s.p.stock < s.p.min || s.p.stock <= 0);
  const forecast = stats.filter((s) => isFinite(s.days) && s.p.stock > 0).sort((a, b) => a.days - b.days);
  const idle = stats.filter((s) => s.p.stock > 0 && s.idleDays >= 30).sort((a, b) => b.idleDays - a.idleDays);
  const invValue = db.products.reduce((s, p) => s + p.buy * Math.max(0, p.stock), 0);
  const need = (s: (typeof low)[number]) => Math.max(1, Math.ceil(Math.max(s.p.min * 2 - s.p.stock, s.daily * 14)));

  const shareList = () =>
    shareText(
      "لیست خرید",
      "🛒 لیست خرید\n" + low.map((s) => `• ${s.p.name}: ${fa(need(s))} عدد`).join("\n")
    );

  return (
    <div className="space-y-4 p-4">
      <div className="rounded-2xl bg-gradient-to-br from-teal-600 to-emerald-600 p-4 text-white shadow">
        <div className="text-xs opacity-80">ارزش موجودی انبار (به قیمت خرید)</div>
        <div className="mt-1 text-2xl font-extrabold">{toman(invValue)}</div>
        <div className="mt-2 flex gap-4 text-xs opacity-90">
          <span>{fa(db.products.length)} قلم کالا</span>
          <span>{fa(low.length)} کم‌موجودی</span>
          <span>{fa(idle.length)} راکد</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1 text-sm font-bold">
        {([["low", "🚨 لیست خرید"], ["forecast", "⏳ پیش‌بینی"], ["idle", "🕸️ راکد"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setSection(k)} className={`rounded-lg py-2 ${section === k ? "bg-white text-teal-700 shadow" : "text-slate-500"}`}>{l}</button>
        ))}
      </div>

      {section === "low" && (
        <>
          {low.length === 0 ? (
            <Empty icon="✅" text="همهٔ کالاها موجودی کافی دارند." />
          ) : (
            <>
              <ul className="space-y-2">
                {low.map((s) => (
                  <li key={s.p.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-rose-100">
                    <Thumb p={s.p} size={10} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-bold">{s.p.name}</div>
                      <div className="text-xs text-slate-500">موجودی {fa(s.p.stock)} · حداقل {fa(s.p.min)}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[11px] text-slate-400">بخر</div>
                      <Badge tone="red">{fa(need(s))}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
              <Btn tone="amber" className="w-full" onClick={shareList}>📤 ارسال لیست خرید</Btn>
            </>
          )}
        </>
      )}

      {section === "forecast" &&
        (forecast.length === 0 ? (
          <Empty icon="📈" text="برای پیش‌بینی، چند فاکتور فروش ثبت کنید." />
        ) : (
          <ul className="space-y-3">
            {forecast.map((s) => (
              <li key={s.p.id} className="rounded-2xl bg-white p-3 ring-1 ring-slate-100">
                <div className="mb-1 flex justify-between text-sm">
                  <span className="font-bold">{s.p.name}</span>
                  <b className={s.days <= 3 ? "text-rose-600" : s.days <= 7 ? "text-amber-600" : "text-emerald-600"}>{fa(s.days)} روز دیگر</b>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${s.days <= 3 ? "bg-rose-500" : s.days <= 7 ? "bg-amber-400" : "bg-emerald-500"}`}
                    style={{ width: `${Math.min(100, (s.days / 30) * 100)}%` }}
                  />
                </div>
                <div className="mt-1 text-[11px] text-slate-400">میانگین فروش: {fa(Math.round(s.daily * 10) / 10)} عدد در روز</div>
              </li>
            ))}
          </ul>
        ))}

      {section === "idle" &&
        (idle.length === 0 ? (
          <Empty icon="🎉" text="کالای راکدی ندارید (بیش از ۳۰ روز بدون فروش)." />
        ) : (
          <ul className="space-y-2">
            {idle.map((s) => (
              <li key={s.p.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-100">
                <Thumb p={s.p} size={10} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-bold">{s.p.name}</div>
                  <div className="text-xs text-slate-500">{fa(s.idleDays)} روز بدون فروش</div>
                </div>
                <div className="text-left text-xs">
                  <div className="text-slate-400">سرمایهٔ بلوکه</div>
                  <b className="text-amber-600">{toman(s.p.buy * s.p.stock)}</b>
                </div>
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
