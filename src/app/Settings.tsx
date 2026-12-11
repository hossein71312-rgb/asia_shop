import { useState } from "react";
import { demoDB, useStore, type DB } from "./store";
import { Btn, Empty, Sheet, dateFa, downloadFile, fa, shareText, toman } from "./ui";

export default function Settings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { db, restore, purgeTrash, replaceAll } = useStore();
  const [trash, setTrash] = useState(false);

  const stamp = new Date().toISOString().slice(0, 10);
  const backupJson = () => JSON.stringify(db);

  const share = async () => {
    const file = new File([backupJson()], `asia-backup-${stamp}.json`, { type: "application/json" });
    const nav = navigator as any;
    if (nav.canShare?.({ files: [file] })) {
      try { await nav.share({ files: [file], title: "پشتیبان آسیا" }); return; } catch { return; }
    }
    downloadFile(file.name, backupJson());
  };

  const importFile = async (f: File) => {
    try {
      const d = JSON.parse(await f.text()) as DB;
      if (!Array.isArray(d.products) || !Array.isArray(d.invoices)) throw 0;
      if (confirm(`پشتیبان شامل ${fa(d.products.length)} کالا و ${fa(d.invoices.length)} فاکتور است. جایگزین اطلاعات فعلی شود؟`)) {
        replaceAll(d);
        onClose();
      }
    } catch { alert("فایل پشتیبان معتبر نیست."); }
  };

  const catalogText = () =>
    "📋 کاتالوگ کالاها\n\n" +
    db.products.filter((p) => p.stock > 0).map((p) => `▫️ ${p.name}${p.code ? ` (${p.code})` : ""}\n   💰 ${toman(p.sell)}`).join("\n\n");
  const catalogJson = () =>
    JSON.stringify(
      db.products.map((p) => ({ name: p.name, code: p.code, barcode: p.barcode, price: p.sell, wholesale: p.wholesale, in_stock: p.stock > 0 })),
      null, 2
    );

  const Row = ({ icon, title, desc, children }: { icon: string; title: string; desc: string; children: React.ReactNode }) => (
    <div className="rounded-2xl bg-slate-50 p-3">
      <div className="mb-2 flex items-start gap-2">
        <span className="text-2xl">{icon}</span>
        <div><b className="text-sm">{title}</b><p className="text-xs text-slate-500">{desc}</p></div>
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );

  return (
    <>
      <Sheet open={open && !trash} onClose={onClose} title="تنظیمات و داده‌ها">
        <div className="space-y-3">
          <Row icon="💾" title="پشتیبان‌گیری" desc="یک نسخه از همهٔ اطلاعات؛ از منوی اشتراک‌گذاری به روبیکا، بله، ایمیل و … بفرستید.">
            <Btn onClick={share}>📤 ارسال پشتیبان</Btn>
            <Btn tone="ghost" onClick={() => downloadFile(`asia-backup-${stamp}.json`, backupJson())}>⬇️ ذخیره فایل</Btn>
            <label className="cursor-pointer rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-bold text-slate-700">
              ⬆️ بازیابی
              <input type="file" accept=".json,application/json" hidden onChange={(e) => e.target.files?.[0] && importFile(e.target.files[0])} />
            </label>
          </Row>
          <Row icon="♻️" title="سطل بازیافت" desc={`${fa(db.trash.length)} مورد حذف‌شده قابل بازگردانی است.`}>
            <Btn tone="ghost" onClick={() => setTrash(true)}>مشاهده</Btn>
          </Row>
          <Row icon="🤖" title="کاتالوگ برای ربات روبیکا" desc="لیست کالاهای موجود با قیمت فروش، آمادهٔ ارسال یا استفاده در ربات.">
            <Btn onClick={() => shareText("کاتالوگ کالاها", catalogText())}>📤 متن کاتالوگ</Btn>
            <Btn tone="ghost" onClick={() => downloadFile("catalog.json", catalogJson())}>⬇️ JSON</Btn>
          </Row>
          <Row icon="🧪" title="داده‌ها" desc="بارگذاری داده‌های نمونه برای آشنایی، یا پاک‌کردن همه‌چیز.">
            <Btn tone="ghost" onClick={() => confirm("داده‌های نمونه جایگزین اطلاعات فعلی شود؟") && replaceAll(demoDB())}>نمونه</Btn>
            <Btn tone="danger" onClick={() => confirm("همهٔ اطلاعات برنامه پاک شود؟ (ابتدا پشتیبان بگیرید)") && replaceAll({ products: [], invoices: [], parties: [], expenses: [], cheques: [], trash: [], nextNo: 1001 })}>پاک‌کردن همه</Btn>
          </Row>
          <p className="pt-2 text-center text-xs text-slate-400">آسیا · قیمت و انبار — همهٔ اطلاعات فقط روی همین دستگاه ذخیره می‌شود.</p>
        </div>
      </Sheet>

      <Sheet open={open && trash} onClose={() => setTrash(false)} title="سطل بازیافت">
        {db.trash.length === 0 ? <Empty icon="♻️" text="سطل بازیافت خالی است." /> : (
          <>
            <ul className="space-y-2">
              {db.trash.map((t) => (
                <li key={t.id} className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm">
                  <span className="flex-1"><b>{t.label}</b><span className="block text-xs text-slate-400">{{ product: "کالا", party: "طرف حساب", expense: "هزینه", cheque: "چک" }[t.kind]} · {dateFa(t.at)}</span></span>
                  <Btn onClick={() => restore(t.id)}>بازگردانی</Btn>
                </li>
              ))}
            </ul>
            <Btn tone="danger" className="mt-3 w-full" onClick={() => confirm("برای همیشه پاک شود؟") && purgeTrash()}>خالی‌کردن سطل</Btn>
          </>
        )}
      </Sheet>
    </>
  );
}
