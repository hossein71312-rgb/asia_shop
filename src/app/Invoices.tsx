import { useMemo, useState } from "react";
import { invDue, invNet, invPaid, subTotal, useStore, type Invoice, type Line } from "./store";
import { Badge, Btn, Empty, Field, NumInput, Scanner, Search, Sheet, dateTimeFa, fa, shareText, toman } from "./ui";
import { Thumb } from "./Products";

export default function Invoices() {
  const { db } = useStore();
  const [filter, setFilter] = useState<"all" | "sale" | "buy">("all");
  const [creating, setCreating] = useState<null | "sale" | "buy">(null);
  const [view, setView] = useState<string | null>(null);

  const list = db.invoices.filter((i) => filter === "all" || i.type === filter);
  const partyName = (id?: string) => db.parties.find((p) => p.id === id)?.name;

  return (
    <div className="space-y-3 p-4">
      <div className="grid grid-cols-2 gap-2">
        <Btn onClick={() => setCreating("sale")}>🧾 فروش جدید</Btn>
        <Btn tone="amber" onClick={() => setCreating("buy")}>📥 خرید جدید</Btn>
      </div>
      <div className="flex gap-2 text-xs font-semibold">
        {([["all", "همه"], ["sale", "فروش"], ["buy", "خرید"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-full px-3 py-1.5 ${filter === k ? "bg-teal-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{l}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <Empty icon="🧾" text="هنوز فاکتوری ثبت نشده است." />
      ) : (
        <ul className="space-y-2">
          {list.map((i) => (
            <li key={i.id}>
              <button onClick={() => setView(i.id)} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-right shadow-sm ring-1 ring-slate-100 active:bg-slate-50">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${i.type === "sale" ? "bg-teal-50" : "bg-amber-50"}`}>{i.type === "sale" ? "🧾" : "📥"}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 text-sm font-bold">
                    #{fa(i.no)} {partyName(i.partyId) ?? (i.type === "sale" ? "مشتری حضوری" : "بدون تأمین‌کننده")}
                  </span>
                  <span className="text-xs text-slate-400">{dateTimeFa(i.date)}</span>
                </span>
                <span className="text-left">
                  <span className={`block text-sm font-extrabold ${i.void ? "text-slate-300 line-through" : "text-slate-800"}`}>{fa(invNet(i))}</span>
                  {i.void ? <Badge tone="slate">ابطال</Badge> : invDue(i) > 0 ? <Badge tone="red">مانده {fa(invDue(i))}</Badge> : <Badge tone="green">تسویه</Badge>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {creating && <NewInvoice type={creating} onClose={() => setCreating(null)} onDone={(id) => { setCreating(null); setView(id); }} />}
      {view && <InvoiceDetail id={view} onClose={() => setView(null)} />}
    </div>
  );
}

function NewInvoice({ type, onClose, onDone }: { type: "sale" | "buy"; onClose: () => void; onDone: (id: string) => void }) {
  const { db, createInvoice } = useStore();
  const [lines, setLines] = useState<Line[]>([]);
  const [q, setQ] = useState("");
  const [partyId, setPartyId] = useState("");
  const [discount, setDiscount] = useState(0);
  const [mode, setMode] = useState<"cash" | "credit">("cash");
  const [paid, setPaid] = useState(0);
  const [scan, setScan] = useState(false);
  const [wholesale, setWholesale] = useState(false);

  const parties = db.parties.filter((p) => p.kind === (type === "sale" ? "customer" : "supplier"));
  const sub = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const total = Math.max(0, sub - discount);
  const payNow = mode === "cash" ? total : Math.min(paid, total);

  const found = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return db.products.filter((p) => p.name.toLowerCase().includes(s) || p.code.toLowerCase().includes(s) || p.barcode.includes(s)).slice(0, 6);
  }, [q, db.products]);

  const add = (pid: string) => {
    const p = db.products.find((x) => x.id === pid)!;
    setLines((ls) => {
      const ex = ls.find((l) => l.pid === pid);
      if (ex) return ls.map((l) => (l.pid === pid ? { ...l, qty: l.qty + 1 } : l));
      const price = type === "buy" ? p.buy : wholesale && p.wholesale ? p.wholesale : p.sell;
      return [...ls, { pid, name: p.name, qty: 1, price, cost: p.buy, returned: 0 }];
    });
    setQ("");
  };
  const upd = (pid: string, patch: Partial<Line>) => setLines((ls) => ls.map((l) => (l.pid === pid ? { ...l, ...patch } : l)));

  const save = () => {
    if (type === "sale") {
      const bad = lines.filter((l) => (db.products.find((p) => p.id === l.pid)?.stock ?? 0) < l.qty);
      if (bad.length && !confirm(`موجودی این کالاها کافی نیست:\n${bad.map((b) => b.name).join("، ")}\nادامه می‌دهید؟`)) return;
    }
    if (mode === "credit" && !partyId) return alert("برای فاکتور نسیه، طرف حساب را انتخاب کنید.");
    const inv = createInvoice({
      type, date: new Date().toISOString(), partyId: partyId || undefined, lines, discount,
      payments: payNow > 0 ? [{ date: new Date().toISOString(), amount: payNow }] : [],
    });
    onDone(inv.id);
  };

  return (
    <Sheet open onClose={onClose} title={type === "sale" ? "فاکتور فروش" : "فاکتور خرید"}>
      <div className="space-y-3">
        <Search
          value={q}
          onChange={(v) => {
            setQ(v);
            const exact = db.products.find((p) => p.barcode && p.barcode === v.trim());
            if (exact) add(exact.id);
          }}
          placeholder="جستجو و افزودن کالا (نام، کد، بارکد)"
          onScan={() => setScan(true)}
        />
        {type === "sale" && (
          <label className="flex items-center gap-2 text-xs text-slate-500">
            <input type="checkbox" checked={wholesale} onChange={(e) => setWholesale(e.target.checked)} /> قیمت عمده برای کالاهای جدید
          </label>
        )}
        {found.length > 0 && (
          <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl ring-1 ring-slate-200">
            {found.map((p) => (
              <li key={p.id}>
                <button onClick={() => add(p.id)} className="flex w-full items-center gap-2 p-2 text-right active:bg-teal-50">
                  <Thumb p={p} size={9} />
                  <span className="flex-1 truncate text-sm">{p.name}</span>
                  <span className="text-xs text-slate-400">موجودی {fa(p.stock)}</span>
                  <span className="text-sm font-bold text-teal-700">{fa(type === "buy" ? p.buy : p.sell)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {lines.length === 0 ? (
          <p className="rounded-xl border-2 border-dashed border-slate-200 py-8 text-center text-sm text-slate-400">کالایی اضافه نشده است</p>
        ) : (
          <ul className="space-y-2">
            {lines.map((l) => (
              <li key={l.pid} className="rounded-xl bg-slate-50 p-2.5">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="truncate text-sm font-bold">{l.name}</span>
                  <button onClick={() => setLines((ls) => ls.filter((x) => x.pid !== l.pid))} className="text-rose-500">✕</button>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-28"><NumInput value={l.price} onChange={(n) => upd(l.pid, { price: n })} /></div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => upd(l.pid, { qty: Math.max(1, l.qty - 1) })} className="h-9 w-9 rounded-lg bg-white font-bold ring-1 ring-slate-200">−</button>
                    <span className="w-7 text-center font-extrabold">{fa(l.qty)}</span>
                    <button onClick={() => upd(l.pid, { qty: l.qty + 1 })} className="h-9 w-9 rounded-lg bg-teal-100 font-bold text-teal-700">＋</button>
                  </div>
                  <span className="mr-auto text-sm font-extrabold">{fa(l.qty * l.price)}</span>
                </div>
              </li>
            ))}
          </ul>
        )}

        <Field label={type === "sale" ? "مشتری (اختیاری)" : "تأمین‌کننده (اختیاری)"}>
          <select value={partyId} onChange={(e) => setPartyId(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
            <option value="">— بدون انتخاب —</option>
            {parties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="تخفیف (تومان)"><NumInput value={discount} onChange={setDiscount} /></Field>

        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {(["cash", "credit"] as const).map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`rounded-lg py-2 text-sm font-bold ${mode === m ? "bg-teal-600 text-white" : "text-slate-500"}`}>
              {m === "cash" ? "💵 نقد" : "📒 نسیه"}
            </button>
          ))}
        </div>
        {mode === "credit" && <Field label="پرداختی همین حالا (تومان)"><NumInput value={paid} onChange={setPaid} /></Field>}

        <div className="space-y-1 rounded-xl bg-teal-50 p-3 text-sm">
          <div className="flex justify-between"><span>جمع کل</span><b>{toman(sub)}</b></div>
          {discount > 0 && <div className="flex justify-between"><span>تخفیف</span><b>−{toman(discount)}</b></div>}
          <div className="flex justify-between text-base font-extrabold text-teal-800"><span>قابل پرداخت</span><span>{toman(total)}</span></div>
          {total - payNow > 0 && <div className="flex justify-between text-rose-600"><span>مانده (نسیه)</span><b>{toman(total - payNow)}</b></div>}
        </div>
        <Btn tone="amber" className="w-full py-3.5 text-base" disabled={lines.length === 0} onClick={save}>ثبت فاکتور</Btn>
      </div>
      <Scanner open={scan} onClose={() => setScan(false)} onResult={(c) => {
        const p = db.products.find((x) => x.barcode === c);
        setScan(false);
        if (p) add(p.id); else alert("کالایی با این بارکد پیدا نشد.");
      }} />
    </Sheet>
  );
}

function invoiceText(i: Invoice, party?: string) {
  return [
    `فاکتور ${i.type === "sale" ? "فروش" : "خرید"} شمارهٔ ${fa(i.no)}`,
    party ? `طرف حساب: ${party}` : "",
    "",
    ...i.lines.map((l) => `• ${l.name} × ${fa(l.qty - l.returned)} = ${fa((l.qty - l.returned) * l.price)}`),
    "",
    i.discount ? `تخفیف: ${fa(i.discount)}` : "",
    `جمع نهایی: ${toman(invNet(i))}`,
    `پرداخت‌شده: ${toman(invPaid(i))}`,
    invDue(i) > 0 ? `مانده: ${toman(invDue(i))}` : "تسویه شده ✅",
  ].filter((x) => x !== "").join("\n");
}

function InvoiceDetail({ id, onClose }: { id: string; onClose: () => void }) {
  const { db, voidInvoice, returnLines, addPayment } = useStore();
  const inv = db.invoices.find((x) => x.id === id);
  const [pay, setPay] = useState(0);
  const [ret, setRet] = useState<Record<string, number> | null>(null);
  if (!inv) return null;
  const party = db.parties.find((p) => p.id === inv.partyId)?.name;
  const due = invDue(inv);

  return (
    <Sheet open onClose={onClose} title={`فاکتور #${fa(inv.no)}`}>
      <div id="print-area" className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge tone={inv.type === "sale" ? "green" : "amber"}>{inv.type === "sale" ? "فروش" : "خرید"}</Badge>
          {inv.void && <Badge tone="slate">ابطال‌شده</Badge>}
          <span className="text-slate-500">{dateTimeFa(inv.date)}</span>
          {party && <span className="font-bold">· {party}</span>}
        </div>
        <ul className="divide-y divide-slate-100 rounded-xl bg-slate-50 px-3 text-sm">
          {inv.lines.map((l) => (
            <li key={l.pid} className="flex items-center justify-between py-2">
              <span>{l.name} <span className="text-slate-400">× {fa(l.qty)}</span>{l.returned > 0 && <Badge tone="amber">{fa(l.returned)} برگشت</Badge>}</span>
              <b>{fa((l.qty - l.returned) * l.price)}</b>
            </li>
          ))}
        </ul>
        <div className="space-y-1 text-sm">
          <div className="flex justify-between"><span>جمع</span><span>{toman(subTotal(inv))}</span></div>
          {inv.discount > 0 && <div className="flex justify-between"><span>تخفیف</span><span>{toman(inv.discount)}</span></div>}
          <div className="flex justify-between text-base font-extrabold"><span>جمع نهایی</span><span>{toman(invNet(inv))}</span></div>
          <div className="flex justify-between text-emerald-700"><span>پرداخت‌شده</span><span>{toman(invPaid(inv))}</span></div>
          {due > 0 && <div className="flex justify-between font-bold text-rose-600"><span>مانده</span><span>{toman(due)}</span></div>}
        </div>
        {inv.payments.length > 0 && (
          <details className="text-xs text-slate-500">
            <summary>تاریخچهٔ پرداخت‌ها ({fa(inv.payments.length)})</summary>
            <ul className="mt-1 space-y-0.5">{inv.payments.map((p, k) => <li key={k}>{dateTimeFa(p.date)} — {toman(p.amount)}</li>)}</ul>
          </details>
        )}
      </div>

      {!inv.void && due > 0 && (
        <div className="no-print mt-3 flex items-end gap-2">
          <div className="flex-1"><Field label="ثبت پرداخت جدید"><NumInput value={pay} onChange={setPay} /></Field></div>
          <Btn onClick={() => { if (pay > 0) { addPayment(inv.id, Math.min(pay, due)); setPay(0); } }}>ثبت</Btn>
          <Btn tone="ghost" onClick={() => setPay(due)}>همه</Btn>
        </div>
      )}

      {ret && (
        <div className="no-print mt-3 space-y-2 rounded-xl bg-amber-50 p-3">
          <div className="text-sm font-bold text-amber-800">تعداد برگشتی هر کالا</div>
          {inv.lines.map((l) => (
            <div key={l.pid} className="flex items-center justify-between text-sm">
              <span className="truncate">{l.name} <span className="text-xs text-slate-400">(حداکثر {fa(l.qty - l.returned)})</span></span>
              <div className="w-20"><NumInput value={ret[l.pid] ?? 0} onChange={(n) => setRet({ ...ret, [l.pid]: Math.min(n, l.qty - l.returned) })} /></div>
            </div>
          ))}
          <div className="flex gap-2">
            <Btn tone="amber" className="flex-1" onClick={() => { returnLines(inv.id, ret); setRet(null); }}>ثبت برگشت</Btn>
            <Btn tone="ghost" onClick={() => setRet(null)}>انصراف</Btn>
          </div>
        </div>
      )}

      <div className="no-print mt-4 grid grid-cols-2 gap-2">
        <Btn tone="ghost" onClick={() => shareText(`فاکتور ${fa(inv.no)}`, invoiceText(inv, party))}>📤 ارسال</Btn>
        <Btn tone="ghost" onClick={() => window.print()}>🖨️ چاپ / PDF</Btn>
        {!inv.void && <Btn tone="ghost" onClick={() => setRet({})}>↩️ برگشت کالا</Btn>}
        {!inv.void && <Btn tone="danger" onClick={() => confirm("فاکتور ابطال و موجودی اصلاح شود؟") && voidInvoice(inv.id)}>⛔ ابطال</Btn>}
      </div>
    </Sheet>
  );
}

