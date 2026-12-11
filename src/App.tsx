import { useState } from "react";
import Landing from "./Landing";
import { StoreProvider, useStore } from "./app/store";
import Products from "./app/Products";
import Stock from "./app/Stock";
import Invoices from "./app/Invoices";
import Accounts, { chequeAlerts } from "./app/Accounts";
import Reports from "./app/Reports";
import Settings from "./app/Settings";
import { fa } from "./app/ui";

const tabs = [
  { id: "products", label: "کالاها", icon: "🏷️" },
  { id: "stock", label: "انبار", icon: "📦" },
  { id: "invoices", label: "فاکتور", icon: "🧾" },
  { id: "accounts", label: "حساب‌ها", icon: "👥" },
  { id: "reports", label: "گزارش", icon: "📊" },
] as const;
type TabId = (typeof tabs)[number]["id"];

function Shell() {
  const { db } = useStore();
  const [tab, setTab] = useState<TabId>("products");
  const [settings, setSettings] = useState(false);

  const lowCount = db.products.filter((p) => p.stock < p.min).length;
  const badge: Partial<Record<TabId, number>> = { stock: lowCount, accounts: chequeAlerts(db.cheques).length };
  const current = tabs.find((t) => t.id === tab)!;

  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col bg-slate-50 shadow-2xl">
      <header className="safe-top flex shrink-0 items-center justify-between bg-gradient-to-l from-teal-700 to-teal-600 px-4 pb-3 text-white">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-lg font-extrabold">آ</span>
          <div className="leading-tight">
            <div className="font-extrabold">آسیا</div>
            <div className="text-[11px] opacity-80">{current.label} · قیمت و انبار</div>
          </div>
        </div>
        <div className="flex gap-1">
          <a href="?about" className="flex h-10 w-10 items-center justify-center rounded-full text-lg active:bg-white/20" aria-label="درباره">ℹ️</a>
          <button onClick={() => setSettings(true)} className="flex h-10 w-10 items-center justify-center rounded-full text-lg active:bg-white/20" aria-label="تنظیمات">⚙️</button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto overscroll-contain">
        {tab === "products" && <Products />}
        {tab === "stock" && <Stock />}
        {tab === "invoices" && <Invoices />}
        {tab === "accounts" && <Accounts />}
        {tab === "reports" && <Reports />}
      </main>

      <nav className="safe-bottom grid shrink-0 grid-cols-5 border-t border-slate-200 bg-white">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className="relative flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold">
            <span className={`flex h-8 w-14 items-center justify-center rounded-full text-xl transition ${tab === t.id ? "bg-teal-100" : ""}`}>{t.icon}</span>
            <span className={tab === t.id ? "text-teal-700" : "text-slate-500"}>{t.label}</span>
            {!!badge[t.id] && (
              <span className="absolute top-1 right-[calc(50%-1.6rem)] min-w-4 rounded-full bg-rose-500 px-1 text-center text-[10px] text-white">{fa(badge[t.id]!)}</span>
            )}
          </button>
        ))}
      </nav>

      <Settings open={settings} onClose={() => setSettings(false)} />
    </div>
  );
}

export default function App() {
  if (new URLSearchParams(location.search).has("about")) return <Landing />;
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
