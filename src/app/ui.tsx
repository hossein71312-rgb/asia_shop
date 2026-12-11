import { useEffect, useState, type ReactNode } from "react";
import { fa } from "../data";

export { fa };
export const toman = (n: number) => `${fa(n)} تومان`;

const P2E = (s: string) =>
  s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))).replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
export const toNum = (s: string) => Number(P2E(s).replace(/[,٬\s]/g, "")) || 0;

const dFmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", month: "short", day: "numeric" });
export const dateFa = (iso: string) => dFmt.format(new Date(iso));
export const dateTimeFa = (iso: string) =>
  dFmt.format(new Date(iso)) + " – " + new Intl.DateTimeFormat("fa-IR", { hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
export const monthKey = (iso: string) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year: "numeric", month: "long" }).format(new Date(iso));
export const todayInput = () => new Date().toISOString().slice(0, 10);

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="sheet-in max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-slate-800">{title}</h3>
          <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold text-slate-500">{label}</span>
      {children}
    </label>
  );
}

export const inputCls =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-[15px] outline-none focus:border-teal-500 focus:bg-white";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={inputCls + " " + (props.className ?? "")} />;
}

export function NumInput({ value, onChange, placeholder }: { value: number; onChange: (n: number) => void; placeholder?: string }) {
  const [txt, setTxt] = useState(value ? value.toLocaleString("en-US") : "");
  useEffect(() => {
    if (toNum(txt) !== value) setTxt(value ? value.toLocaleString("en-US") : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <input
      inputMode="decimal"
      dir="ltr"
      className={inputCls + " text-left"}
      value={txt}
      placeholder={placeholder ?? "۰"}
      onChange={(e) => {
        const n = toNum(e.target.value);
        setTxt(n ? n.toLocaleString("en-US") : e.target.value.replace(/[^\d۰-۹٠-٩]/g, ""));
        onChange(n);
      }}
    />
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { tone?: "primary" | "amber" | "danger" | "ghost" };
export function Btn({ tone = "primary", className = "", ...p }: BtnProps) {
  const tones = {
    primary: "bg-teal-600 text-white active:bg-teal-700",
    amber: "bg-amber-400 text-slate-900 active:bg-amber-500",
    danger: "bg-rose-600 text-white active:bg-rose-700",
    ghost: "bg-slate-100 text-slate-700 active:bg-slate-200",
  };
  return (
    <button
      {...p}
      className={`rounded-xl px-4 py-2.5 text-sm font-bold transition active:scale-95 disabled:opacity-40 ${tones[tone]} ${className}`}
    />
  );
}

export function Empty({ icon, text, children }: { icon: string; text: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 py-14 text-center text-slate-400">
      <div className="text-5xl">{icon}</div>
      <p className="text-sm">{text}</p>
      {children}
    </div>
  );
}

export function Badge({ tone, children }: { tone: "red" | "green" | "amber" | "slate" | "blue"; children: ReactNode }) {
  const t = {
    red: "bg-rose-100 text-rose-600", green: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700", slate: "bg-slate-100 text-slate-600", blue: "bg-sky-100 text-sky-700",
  }[tone];
  return <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${t}`}>{children}</span>;
}

export function Search({ value, onChange, placeholder, onScan }: { value: string; onChange: (v: string) => void; placeholder: string; onScan?: () => void }) {
  const [listening, setListening] = useState(false);
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const voice = () => {
    if (!SR) return alert("جستجوی صوتی روی این دستگاه پشتیبانی نمی‌شود.");
    const r = new SR();
    r.lang = "fa-IR";
    r.onstart = () => setListening(true);
    r.onend = () => setListening(false);
    r.onerror = () => setListening(false);
    r.onresult = (e: any) => onChange(e.results[0][0].transcript);
    r.start();
  };
  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400">🔍</span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={inputCls + " pr-10"}
        />
      </div>
      <button onClick={voice} className={`w-11 rounded-xl text-lg ${listening ? "animate-pulse bg-rose-500 text-white" : "bg-slate-100"}`} aria-label="جستجوی صوتی">🎤</button>
      {onScan && <button onClick={onScan} className="w-11 rounded-xl bg-slate-100 text-lg" aria-label="اسکن بارکد">📷</button>}
    </div>
  );
}

/* اسکن بارکد با دوربین (BarcodeDetector) */
export function Scanner({ open, onClose, onResult }: { open: boolean; onClose: () => void; onResult: (code: string) => void }) {
  const [manual, setManual] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let stop = false;
    const BD = (window as any).BarcodeDetector;
    if (!BD) { setErr("اسکن با دوربین روی این دستگاه پشتیبانی نمی‌شود؛ کد را دستی وارد کنید."); return; }
    setErr("");
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        const v = document.getElementById("scan-video") as HTMLVideoElement;
        v.srcObject = stream;
        await v.play();
        const det = new BD();
        const tick = async () => {
          if (stop) return;
          try {
            const r = await det.detect(v);
            if (r.length) { onResult(r[0].rawValue); return; }
          } catch {}
          setTimeout(tick, 250);
        };
        tick();
      } catch {
        setErr("دسترسی به دوربین ممکن نشد؛ کد را دستی وارد کنید.");
      }
    })();
    return () => { stop = true; stream?.getTracks().forEach((t) => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Sheet open={open} onClose={onClose} title="اسکن بارکد">
      {!err && <video id="scan-video" className="mb-3 aspect-video w-full rounded-2xl bg-black object-cover" muted playsInline />}
      {err && <p className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-700">{err}</p>}
      <div className="flex gap-2">
        <TextInput dir="ltr" inputMode="numeric" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="ورود دستی بارکد" />
        <Btn onClick={() => manual && onResult(manual)}>تأیید</Btn>
      </div>
    </Sheet>
  );
}

export async function shareText(title: string, text: string) {
  if (navigator.share) {
    try { await navigator.share({ title, text }); return; } catch { return; }
  }
  try { await navigator.clipboard.writeText(text); alert("متن کپی شد."); } catch { alert(text); }
}

export function downloadFile(name: string, content: string, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([content], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
