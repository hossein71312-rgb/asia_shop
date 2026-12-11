import { useState } from "react";
import { invDue, uid, useStore, type Cheque, type Expense, type Party } from "./store";
import { Badge, Btn, Empty, Field, NumInput, Sheet, TextInput, dateFa, fa, shareText, todayInput, toman } from "./ui";

type Tab = "customer" | "supplier" | "expense" | "cheque";

export function chequeAlerts(cheques: Cheque[]) {
  const limit = Date.now() + 3 * 86400000;
  return cheques.filter((c) => !c.done && new Date(c.due).getTime() <= limit);
}

export default function Accounts() {
  const { db } = useStore();
  const [tab, setTab] = useState<Tab>("customer");
  const alerts = chequeAlerts(db.cheques);

  return (
    <div className="space-y-3 p-4">
      {alerts.length > 0 && tab !== "cheque" && (
        <button onClick={() => setTab("cheque")} className="w-full rounded-2xl bg-rose-50 p-3 text-right text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          ⏰ {fa(alerts.length)} چک سررسید شده یا نزدیک به سررسید دارید
        </button>
      )}
      <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-200/70 p-1 text-xs font-bold">
        {([["customer", "مشتری‌ها"], ["supplier", "تأمین‌کننده"], ["expense", "هزینه‌ها"], ["cheque", "چک‌ها"]] as const).map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-lg py-2 ${tab === k ? "bg-white text-teal-700 shadow" : "text-slate-500"}`}>{l}</button>
        ))}
      </div>
      {(tab === "customer" || tab === "supplier") && <Parties kind={tab} />}
      {tab === "expense" && <Expenses />}
      {tab === "cheque" && <Cheques />}
    </div>
  );
}

function Parties({ kind }: { kind: "customer" | "supplier" }) {
  const { db, upsert, remove, addPayment } = useStore();
  const [edit, setEdit] = useState<Party | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [pay, setPay] = useState(0);

  const type = kind === "customer" ? "sale" : "buy";
  const list = db.parties.filter((p) => p.kind === kind);
  const debtOf = (id: string) => db.invoices.filter((i) => i.partyId === id && i.type === type).reduce((s, i) => s + invDue(i), 0);
  const total = list.reduce((s, p) => s + debtOf(p.id), 0);

  const settle = (id: string, amount: number) => {
    let left = amount;
    [...db.invoices].filter((i) => i.partyId === id && i.type === type && invDue(i) > 0).reverse().forEach((i) => {
      if (left <= 0) return;
      const a = Math.min(left, invDue(i));
      addPayment(i.id, a);
      left -= a;
    });
  };

  const selected = list.find((p) => p.id === open);

  return (
    <>
      <div className={`rounded-2xl p-4 text-white shadow ${kind === "customer" ? "bg-gradient-to-br from-rose-500 to-orange-500" : "bg-gradient-to-br from-indigo-500 to-violet-500"}`}>
        <div className="text-xs opacity-80">{kind === "customer" ? "جمع طلب از مشتری‌ها" : "جمع بدهی به تأمین‌کننده‌ها"}</div>
        <div className="mt-1 text-2xl font-extrabold">{toman(total)}</div>
      </div>
      <Btn className="w-full" onClick={() => setEdit({ id: uid(), name: "", phone: "", kind })}>＋ {kind === "customer" ? "مشتری جدید" : "تأمین‌کننده جدید"}</Btn>
      {list.length === 0 ? <Empty icon="👥" text="هنوز ثبت نشده است." /> : (
        <ul className="space-y-2">
          {list.map((p) => {
            const d = debtOf(p.id);
            return (
              <li key={p.id}>
                <button onClick={() => { setOpen(p.id); setPay(0); }} className="flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-right shadow-sm ring-1 ring-slate-100">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-100 font-extrabold text-teal-700">{p.name.charAt(0)}</span>
                  <span className="flex-1"><b className="block text-sm">{p.name}</b><span className="text-xs text-slate-400" dir="ltr">{p.phone}</span></span>
                  {d > 0 ? <Badge tone="red">بدهی {fa(d)}</Badge> : <Badge tone="green">تسویه</Badge>}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {selected && (
        <Sheet open onClose={() => setOpen(null)} title={selected.name}>
          <div className="space-y-3">
            <div className="flex justify-between rounded-xl bg-slate-50 p-3 text-sm">
              <span>{kind === "customer" ? "بدهی مشتری" : "بدهی ما"}</span>
              <b className="text-rose-600">{toman(debtOf(selected.id))}</b>
            </div>
            {debtOf(selected.id) > 0 && (
              <div className="flex items-end gap-2">
                <div className="flex-1"><Field label="ثبت پرداخت"><NumInput value={pay} onChange={setPay} /></Field></div>
                <Btn onClick={() => { if (pay > 0) { settle(selected.id, pay); setPay(0); } }}>ثبت</Btn>
                <Btn tone="ghost" onClick={() => setPay(debtOf(selected.id))}>همه</Btn>
              </div>
            )}
            <div className="text-xs font-semibold text-slate-500">فاکتورهای باز</div>
            <ul className="space-y-1 text-sm">
              {db.invoices.filter((i) => i.partyId === selected.id && i.type === type && invDue(i) > 0).map((i) => (
                <li key={i.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"><span>#{fa(i.no)} · {dateFa(i.date)}</span><b>{toman(invDue(i))}</b></li>
              ))}
            </ul>
            <div className="grid grid-cols-3 gap-2">
              {selected.phone && <a href={`tel:${selected.phone}`} className="rounded-xl bg-slate-100 py-2.5 text-center text-sm font-bold">📞 تماس</a>}
              {kind === "customer" && debtOf(selected.id) > 0 && (
                <Btn tone="ghost" onClick={() => shareText("یادآوری", `سلام ${selected.name} عزیز، مانده حساب شما ${toman(debtOf(selected.id))} است. لطفاً در اولین فرصت تسویه فرمایید.`)}>💬 یادآوری</Btn>
              )}
              <Btn tone="ghost" onClick={() => { setEdit(selected); setOpen(null); }}>✏️ ویرایش</Btn>
            </div>
          </div>
        </Sheet>
      )}

      {edit && (
        <Sheet open onClose={() => setEdit(null)} title={edit.name ? "ویرایش" : "طرف حساب جدید"}>
          <div className="space-y-3">
            <Field label="نام"><TextInput value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="تلفن"><TextInput dir="ltr" inputMode="tel" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <div className="flex gap-2">
              <Btn className="flex-1" disabled={!edit.name.trim()} onClick={() => { upsert("parties", edit); setEdit(null); }}>ذخیره</Btn>
              {db.parties.some((p) => p.id === edit.id) && (
                <Btn tone="danger" onClick={() => { if (confirm("به سطل بازیافت منتقل شود؟")) { remove("parties", edit.id); setEdit(null); } }}>🗑️</Btn>
              )}
            </div>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Expenses() {
  const { db, upsert, remove } = useStore();
  const [edit, setEdit] = useState<(Expense & { day: string }) | null>(null);
  const total = db.expenses.reduce((s, e) => s + e.amount, 0);
  return (
    <>
      <div className="rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 p-4 text-white shadow">
        <div className="text-xs opacity-80">جمع هزینه‌ها</div>
        <div className="mt-1 text-2xl font-extrabold">{toman(total)}</div>
      </div>
      <Btn className="w-full" onClick={() => setEdit({ id: uid(), title: "", amount: 0, date: "", day: todayInput() })}>＋ هزینهٔ جدید</Btn>
      {db.expenses.length === 0 ? <Empty icon="💸" text="هزینه‌ای ثبت نشده است (اجاره، برق، حقوق…)" /> : (
        <ul className="space-y-2">
          {[...db.expenses].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
            <li key={e.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-100">
              <span className="text-2xl">💸</span>
              <button className="flex-1 text-right" onClick={() => setEdit({ ...e, day: e.date.slice(0, 10) })}>
                <b className="block text-sm">{e.title}</b><span className="text-xs text-slate-400">{dateFa(e.date)}</span>
              </button>
              <b className="text-sm text-orange-600">{fa(e.amount)}</b>
              <button onClick={() => remove("expenses", e.id)} className="text-slate-300">🗑️</button>
            </li>
          ))}
        </ul>
      )}
      {edit && (
        <Sheet open onClose={() => setEdit(null)} title="هزینه">
          <div className="space-y-3">
            <Field label="عنوان"><TextInput value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder="مثلاً اجاره مغازه" /></Field>
            <Field label="مبلغ (تومان)"><NumInput value={edit.amount} onChange={(n) => setEdit({ ...edit, amount: n })} /></Field>
            <Field label="تاریخ"><TextInput type="date" value={edit.day} onChange={(e) => setEdit({ ...edit, day: e.target.value })} /></Field>
            <Btn className="w-full" disabled={!edit.title.trim() || !edit.amount} onClick={() => {
              const { day, ...rest } = edit;
              upsert("expenses", { ...rest, date: new Date(day + "T12:00:00").toISOString() });
              setEdit(null);
            }}>ذخیره</Btn>
          </div>
        </Sheet>
      )}
    </>
  );
}

function Cheques() {
  const { db, upsert, remove } = useStore();
  const [edit, setEdit] = useState<(Cheque & { day: string }) | null>(null);
  const sorted = [...db.cheques].sort((a, b) => Number(a.done) - Number(b.done) || a.due.localeCompare(b.due));
  const days = (c: Cheque) => Math.ceil((new Date(c.due).getTime() - Date.now()) / 86400000);
  return (
    <>
      <Btn className="w-full" onClick={() => setEdit({ id: uid(), title: "", amount: 0, due: "", kind: "in", done: false, day: todayInput() })}>＋ چک جدید</Btn>
      {sorted.length === 0 ? <Empty icon="🧾" text="چکی ثبت نشده است." /> : (
        <ul className="space-y-2">
          {sorted.map((c) => {
            const d = days(c);
            return (
              <li key={c.id} className={`flex items-center gap-3 rounded-2xl bg-white p-3 ring-1 ${c.done ? "opacity-50 ring-slate-100" : d <= 3 ? "ring-rose-300" : "ring-slate-100"}`}>
                <input type="checkbox" checked={c.done} onChange={() => upsert("cheques", { ...c, done: !c.done })} className="h-5 w-5 accent-teal-600" />
                <button className="flex-1 text-right" onClick={() => setEdit({ ...c, day: c.due.slice(0, 10) })}>
                  <b className="block text-sm">{c.title} <Badge tone={c.kind === "in" ? "green" : "amber"}>{c.kind === "in" ? "دریافتی" : "پرداختی"}</Badge></b>
                  <span className="text-xs text-slate-400">سررسید {dateFa(c.due)}</span>
                  {!c.done && (d < 0 ? <span className="mr-2 text-xs font-bold text-rose-600">{fa(-d)} روز گذشته!</span> : d <= 3 ? <span className="mr-2 text-xs font-bold text-amber-600">{d === 0 ? "امروز" : `${fa(d)} روز دیگر`}</span> : null)}
                </button>
                <b className="text-sm">{fa(c.amount)}</b>
              </li>
            );
          })}
        </ul>
      )}
      {edit && (
        <Sheet open onClose={() => setEdit(null)} title="چک">
          <div className="space-y-3">
            <Field label="عنوان / صاحب چک"><TextInput value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
            <Field label="مبلغ (تومان)"><NumInput value={edit.amount} onChange={(n) => setEdit({ ...edit, amount: n })} /></Field>
            <Field label="تاریخ سررسید"><TextInput type="date" value={edit.day} onChange={(e) => setEdit({ ...edit, day: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
              {(["in", "out"] as const).map((k) => (
                <button key={k} onClick={() => setEdit({ ...edit, kind: k })} className={`rounded-lg py-2 text-sm font-bold ${edit.kind === k ? "bg-teal-600 text-white" : "text-slate-500"}`}>{k === "in" ? "دریافتی" : "پرداختی"}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <Btn className="flex-1" disabled={!edit.title.trim() || !edit.amount} onClick={() => {
                const { day, ...rest } = edit;
                upsert("cheques", { ...rest, due: new Date(day + "T09:00:00").toISOString() });
                setEdit(null);
              }}>ذخیره</Btn>
              {db.cheques.some((c) => c.id === edit.id) && <Btn tone="danger" onClick={() => { remove("cheques", edit.id); setEdit(null); }}>🗑️</Btn>}
            </div>
          </div>
        </Sheet>
      )}
    </>
  );
}
