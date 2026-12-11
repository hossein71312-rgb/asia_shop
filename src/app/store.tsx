import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type PriceChange = { date: string; buy: number; sell: number };
export type Product = {
  id: string; name: string; code: string; barcode: string; image?: string;
  buy: number; sell: number; wholesale: number; stock: number; min: number;
  history: PriceChange[]; createdAt: string;
};
export type Line = { pid: string; name: string; qty: number; price: number; cost: number; returned: number };
export type Payment = { date: string; amount: number };
export type Invoice = {
  id: string; no: number; type: "sale" | "buy"; date: string; partyId?: string;
  lines: Line[]; discount: number; payments: Payment[]; void: boolean;
};
export type Party = { id: string; name: string; phone: string; kind: "customer" | "supplier" };
export type Expense = { id: string; title: string; amount: number; date: string };
export type Cheque = { id: string; title: string; amount: number; due: string; kind: "in" | "out"; done: boolean };
export type TrashItem = { id: string; kind: "product" | "party" | "expense" | "cheque"; label: string; data: any; at: string };

export type DB = {
  products: Product[]; invoices: Invoice[]; parties: Party[]; expenses: Expense[];
  cheques: Cheque[]; trash: TrashItem[]; nextNo: number;
};

const KEY = "asia-db-v1";
const empty: DB = { products: [], invoices: [], parties: [], expenses: [], cheques: [], trash: [], nextNo: 1001 };

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const nowISO = () => new Date().toISOString();

/* ---------- محاسبات فاکتور ---------- */
export const subTotal = (i: Invoice) => i.lines.reduce((s, l) => s + l.qty * l.price, 0);
export const returnedValue = (i: Invoice) => i.lines.reduce((s, l) => s + l.returned * l.price, 0);
export const invNet = (i: Invoice) => {
  const sub = subTotal(i);
  const ratio = sub > 0 ? (sub - i.discount) / sub : 1;
  return Math.max(0, (sub - returnedValue(i)) * ratio);
};
export const invPaid = (i: Invoice) => i.payments.reduce((s, p) => s + p.amount, 0);
export const invDue = (i: Invoice) => (i.void ? 0 : Math.max(0, invNet(i) - invPaid(i)));
export const invProfit = (i: Invoice) => {
  if (i.type !== "sale" || i.void) return 0;
  const sub = subTotal(i);
  const ratio = sub > 0 ? (sub - i.discount) / sub : 1;
  return i.lines.reduce((s, l) => s + (l.qty - l.returned) * (l.price * ratio - l.cost), 0);
};

/* ---------- ذخیره‌سازی ---------- */
function load(): DB {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...empty, ...JSON.parse(raw) };
  } catch {}
  return empty;
}

type Ctx = {
  db: DB;
  update: (fn: (d: DB) => DB) => void;
  saveProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  createInvoice: (i: Omit<Invoice, "id" | "no" | "void">) => Invoice;
  voidInvoice: (id: string) => void;
  returnLines: (id: string, qty: Record<string, number>) => void;
  addPayment: (id: string, amount: number) => void;
  upsert: <K extends "parties" | "expenses" | "cheques">(k: K, item: DB[K][number]) => void;
  remove: (k: "parties" | "expenses" | "cheques", id: string) => void;
  restore: (id: string) => void;
  purgeTrash: () => void;
  replaceAll: (d: DB) => void;
};

const StoreCtx = createContext<Ctx>(null as any);
export const useStore = () => useContext(StoreCtx);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(load);
  const dbRef = useRef(db);
  dbRef.current = db;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {}
  }, [db]);

  const update = useCallback((fn: (d: DB) => DB) => setDb((d) => fn(d)), []);

  const value = useMemo<Ctx>(() => {
    const saveProduct = (p: Product) =>
      update((d) => {
        const old = d.products.find((x) => x.id === p.id);
        let history = p.history;
        if (!old) history = [{ date: nowISO(), buy: p.buy, sell: p.sell }];
        else if (old.sell !== p.sell || old.buy !== p.buy) history = [...old.history, { date: nowISO(), buy: p.buy, sell: p.sell }];
        const np = { ...p, history };
        return { ...d, products: old ? d.products.map((x) => (x.id === p.id ? np : x)) : [np, ...d.products] };
      });

    const deleteProduct = (id: string) =>
      update((d) => {
        const p = d.products.find((x) => x.id === id);
        if (!p) return d;
        return {
          ...d,
          products: d.products.filter((x) => x.id !== id),
          trash: [{ id: uid(), kind: "product", label: p.name, data: p, at: nowISO() }, ...d.trash],
        };
      });

    const createInvoice: Ctx["createInvoice"] = (i) => {
      const inv: Invoice = { ...i, id: uid(), no: dbRef.current.nextNo, void: false };
      update((d) => {
        const products = d.products.map((p) => {
          const l = inv.lines.find((x) => x.pid === p.id);
          if (!l) return p;
          if (inv.type === "sale") return { ...p, stock: p.stock - l.qty };
          const changed = l.price !== p.buy;
          return {
            ...p,
            stock: p.stock + l.qty,
            buy: l.price,
            history: changed ? [...p.history, { date: nowISO(), buy: l.price, sell: p.sell }] : p.history,
          };
        });
        return { ...d, products, invoices: [inv, ...d.invoices], nextNo: inv.no + 1 };
      });
      return inv;
    };

    const stockDelta = (d: DB, inv: Invoice, sign: 1 | -1, qtyOf: (l: Line) => number): Product[] =>
      d.products.map((p) => {
        const l = inv.lines.find((x) => x.pid === p.id);
        if (!l) return p;
        const q = qtyOf(l) * sign;
        return { ...p, stock: p.stock + (inv.type === "sale" ? q : -q) };
      });

    const voidInvoice = (id: string) =>
      update((d) => {
        const inv = d.invoices.find((x) => x.id === id);
        if (!inv || inv.void) return d;
        return {
          ...d,
          products: stockDelta(d, inv, 1, (l) => l.qty - l.returned),
          invoices: d.invoices.map((x) => (x.id === id ? { ...x, void: true } : x)),
        };
      });

    const returnLines = (id: string, qty: Record<string, number>) =>
      update((d) => {
        const inv = d.invoices.find((x) => x.id === id);
        if (!inv || inv.void) return d;
        const delta: Line[] = inv.lines.map((l) => ({ ...l, qty: Math.min(qty[l.pid] ?? 0, l.qty - l.returned) }));
        const products = stockDelta(d, { ...inv, lines: delta }, 1, (l) => l.qty);
        const lines = inv.lines.map((l, i) => ({ ...l, returned: l.returned + delta[i].qty }));
        return { ...d, products, invoices: d.invoices.map((x) => (x.id === id ? { ...x, lines } : x)) };
      });

    const addPayment = (id: string, amount: number) =>
      update((d) => ({
        ...d,
        invoices: d.invoices.map((x) => (x.id === id ? { ...x, payments: [...x.payments, { date: nowISO(), amount }] } : x)),
      }));

    const upsert: Ctx["upsert"] = (k, item) =>
      update((d) => {
        const arr = d[k] as any[];
        const has = arr.some((x) => x.id === item.id);
        return { ...d, [k]: has ? arr.map((x) => (x.id === item.id ? item : x)) : [item, ...arr] };
      });

    const remove: Ctx["remove"] = (k, id) =>
      update((d) => {
        const arr = d[k] as any[];
        const it = arr.find((x) => x.id === id);
        if (!it) return d;
        const kind = k === "parties" ? "party" : k === "expenses" ? "expense" : "cheque";
        return {
          ...d,
          [k]: arr.filter((x) => x.id !== id),
          trash: [{ id: uid(), kind, label: it.name ?? it.title, data: it, at: nowISO() }, ...d.trash],
        };
      });

    const restore = (id: string) =>
      update((d) => {
        const t = d.trash.find((x) => x.id === id);
        if (!t) return d;
        const k = t.kind === "product" ? "products" : t.kind === "party" ? "parties" : t.kind === "expense" ? "expenses" : "cheques";
        return { ...d, [k]: [t.data, ...(d[k] as any[])], trash: d.trash.filter((x) => x.id !== id) };
      });

    return {
      db, update, saveProduct, deleteProduct, createInvoice, voidInvoice, returnLines, addPayment, upsert, remove, restore,
      purgeTrash: () => update((d) => ({ ...d, trash: [] })),
      replaceAll: (n) => setDb({ ...empty, ...n }),
    };
  }, [db, update]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

/* ---------- داده نمونه ---------- */
export function demoDB(): DB {
  const mk = (name: string, code: string, buy: number, sell: number, wholesale: number, stock: number, min: number): Product => ({
    id: uid(), name, code, barcode: "62612345" + code.replace(/\D/g, "").padStart(5, "0"), buy, sell, wholesale, stock, min,
    history: [{ date: nowISO(), buy, sell }], createdAt: nowISO(),
  });
  const products = [
    mk("برنج ایرانی هاشمی ۱۰ کیلویی", "A-101", 1450000, 1620000, 1540000, 14, 8),
    mk("روغن مایع آفتابگردان ۱ لیتری", "A-102", 118000, 135000, 126000, 5, 12),
    mk("چای ایرانی ۴۵۰ گرمی", "B-201", 165000, 189000, 176000, 26, 10),
    mk("شکر سفید ۱ کیلویی", "B-202", 42000, 48000, 45000, 3, 15),
    mk("ماکارونی اسپاگتی ۵۰۰ گرمی", "C-301", 31000, 36500, 33500, 60, 20),
    mk("مایع ظرفشویی ۱ لیتری", "D-401", 54000, 64000, 58500, 22, 6),
    mk("دستمال کاغذی ۲۰۰ برگ", "D-402", 24000, 29000, 26500, 48, 15),
    mk("نوشابه خانواده ۱.۵ لیتری", "E-501", 38000, 45000, 41000, 9, 12),
  ];
  const parties: Party[] = [
    { id: uid(), name: "آقای رضایی", phone: "09121234567", kind: "customer" },
    { id: uid(), name: "خانم احمدی", phone: "09351112233", kind: "customer" },
    { id: uid(), name: "پخش البرز", phone: "02188776655", kind: "supplier" },
  ];
  return { ...empty, products, parties };
}
