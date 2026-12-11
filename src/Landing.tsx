import Demo from "./components/Demo";

const features = [
  { icon: "🏷️", title: "کالا و قیمت", color: "bg-teal-100 text-teal-700", items: ["لیست کالا با عکس، کد و بارکد", "قیمت خرید، فروش و عمده", "تاریخچهٔ تغییر قیمت", "جستجو و مرتب‌سازی سریع"] },
  { icon: "📦", title: "انبار هوشمند", color: "bg-amber-100 text-amber-700", items: ["موجودی و هشدار کم‌موجودی", "فهرست کالاهای راکد", "لیست خرید خودکار", "پیش‌بینی تمام‌شدن کالا تا چند روز دیگر"] },
  { icon: "🧾", title: "فاکتور", color: "bg-sky-100 text-sky-700", items: ["فروش و خرید با تخفیف", "نقد و نسیه، پرداخت‌های بعدی", "برگشت کامل یا جزئی، ابطال", "چاپ یا ارسال فاکتور PDF"] },
  { icon: "👥", title: "حساب‌ها", color: "bg-rose-100 text-rose-700", items: ["مشتری‌ها و بدهی‌هاشون", "تأمین‌کننده‌ها", "هزینه‌ها", "چک‌ها با یادآوری"] },
  { icon: "📊", title: "گزارش", color: "bg-violet-100 text-violet-700", items: ["سود و زیان", "نمودار فروش ماهانه", "ارزش موجودی انبار"] },
  { icon: "⚡", title: "ورود سریع", color: "bg-orange-100 text-orange-700", items: ["اسکن بارکد با دوربین", "خواندن متن از عکس", "جستجو و افزودن به فاکتور با صدا"] },
];

const safety = [
  { icon: "♻️", t: "سطل بازیافت", d: "هر چیزی که اشتباهی حذف شد، قابل بازگرداندنه." },
  { icon: "💾", t: "پشتیبان‌گیری", d: "نسخهٔ پشتیبان بگیرید و با یک لمس به روبیکا، بله، ایمیل و … بفرستید." },
  { icon: "📴", t: "بدون اینترنت", d: "همه‌چیز روی خود دستگاه می‌مونه؛ بدون وابستگی به سرور." },
];

const tests = ["ثبت و محاسبهٔ فاکتور", "کم و زیاد شدن موجودی", "همگام‌سازی بین دستگاه‌ها"];

function Section({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) {
  return (
    <section id={id} className={`mx-auto max-w-6xl px-5 py-16 sm:py-20 ${className}`}>
      {children}
    </section>
  );
}

function Heading({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <div className="mb-2 text-sm font-bold text-teal-600">{kicker}</div>
      <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">{title}</h2>
      {sub && <p className="mt-3 text-slate-500">{sub}</p>}
    </div>
  );
}

export default function Landing() {
  return (
    <div className="bg-slate-50 text-slate-800">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <a href="#top" className="flex items-center gap-2 font-extrabold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white">آ</span>
            آسیا
            <span className="hidden text-sm font-normal text-slate-500 sm:inline">قیمت و انبار</span>
          </a>
          <nav className="hidden gap-6 text-sm font-semibold text-slate-600 md:flex">
            <a href="#features" className="hover:text-teal-600">امکانات</a>
            <a href="#demo" className="hover:text-teal-600">آزمایش زنده</a>
            <a href="#sync" className="hover:text-teal-600">همگام‌سازی</a>
            <a href="#safety" className="hover:text-teal-600">ایمنی داده</a>
          </nav>
          <a href="./" className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-teal-700">ورود به برنامه</a>
        </div>
      </header>

      {/* Hero */}
      <div id="top" className="relative overflow-hidden bg-gradient-to-b from-teal-950 via-teal-900 to-teal-800 text-white">
        <div className="pointer-events-none absolute -top-20 -left-20 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute right-0 bottom-0 h-72 w-72 rounded-full bg-amber-300/10 blur-3xl" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 sm:py-24 lg:grid-cols-2">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm backdrop-blur">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              اندروید و ویندوز · کاملاً آفلاین
            </div>
            <h1 className="text-4xl leading-[1.35] font-extrabold sm:text-6xl sm:leading-[1.3]">
              مغازه‌ات رو
              <span className="block bg-gradient-to-l from-amber-200 to-amber-400 bg-clip-text text-transparent">توی جیبت</span>
              مدیریت کن
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-teal-50/80">
              «آسیا» برنامهٔ مدیریت مغازه برای ثبت قیمت، موجودی و فروشه. بدون نیاز به اینترنت کار می‌کنه و اطلاعاتت فقط روی خود دستگاهت می‌مونه.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="./" className="rounded-2xl bg-amber-400 px-7 py-3.5 font-extrabold text-slate-900 shadow-lg shadow-amber-900/30 transition hover:-translate-y-0.5 hover:bg-amber-300">
                اجرای برنامه
              </a>
              <a href="#demo" className="rounded-2xl border border-white/25 bg-white/10 px-7 py-3.5 font-bold backdrop-blur transition hover:bg-white/20">
                امتحانش کن ▸
              </a>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 text-center">
              {[["۰", "نیاز به اینترنت"], ["۲", "پلتفرم"], ["۱۰۰٪", "داده روی دستگاه"]].map(([n, l]) => (
                <div key={l} className="rounded-2xl bg-white/10 p-3 backdrop-blur">
                  <dt className="text-2xl font-extrabold text-amber-300">{n}</dt>
                  <dd className="text-xs text-teal-50/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Phone mock */}
          <div className="flex justify-center">
            <div className="relative w-64 rotate-3 rounded-[2.5rem] border-[10px] border-slate-900 bg-white p-3 text-slate-800 shadow-2xl transition hover:rotate-0 sm:w-72">
              <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-200" />
              <div className="mb-3 flex items-center justify-between">
                <b>کالاها</b>
                <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs text-rose-600">۳ کم‌موجودی</span>
              </div>
              {[["🍚", "برنج هاشمی", "۱٬۶۲۰٬۰۰۰"], ["🍵", "چای ایرانی", "۱۸۹٬۰۰۰"], ["🥤", "نوشابه ۱.۵ل", "۴۵٬۰۰۰"], ["🧻", "دستمال کاغذی", "۲۹٬۰۰۰"]].map(([e, n, p]) => (
                <div key={n} className="mb-2 flex items-center gap-2 rounded-xl bg-slate-50 p-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-100">{e}</span>
                  <div className="flex-1 text-sm font-semibold">{n}</div>
                  <div className="text-xs font-bold text-teal-700">{p}</div>
                </div>
              ))}
              <div className="mt-3 rounded-xl bg-gradient-to-l from-teal-600 to-emerald-500 p-3 text-center text-sm font-bold text-white">
                📷 اسکن بارکد
              </div>
              <div className="absolute -right-6 -bottom-4 rounded-2xl bg-amber-400 px-3 py-2 text-xs font-extrabold text-slate-900 shadow-xl">
                امروز: ۲٬۴۸۰٬۰۰۰ ت
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <Section id="features">
        <Heading kicker="امکانات اصلی" title="هر چی برای یه مغازه لازمه" sub="از ثبت قیمت تا چک‌های یادآوری‌دار، همه در یک برنامهٔ سبک." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <article key={f.title} className="group rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-900/10">
              <div className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${f.color}`}>{f.icon}</div>
              <h3 className="mb-3 text-xl font-extrabold">{f.title}</h3>
              <ul className="space-y-2 text-sm text-slate-600">
                {f.items.map((i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-teal-500">✓</span>
                    {i}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </Section>

      {/* Demo */}
      <div id="demo" className="bg-gradient-to-b from-slate-50 to-teal-50/60">
        <Section>
          <Heading kicker="آزمایش زنده" title="همین‌جا امتحانش کن" sub="جستجو کن، کالا به فاکتور اضافه کن، نقد یا نسیه ثبت کن و گزارش‌ها رو ببین. (داده‌ها نمایشی هستند)" />
          <Demo />
        </Section>
      </div>

      {/* Sync */}
      <Section id="sync">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="mb-2 text-sm font-bold text-teal-600">همگام‌سازی</div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">گوشی و کامپیوتر، یک حساب</h2>
            <p className="mt-4 leading-8 text-slate-600">
              وقتی گوشی و کامپیوتر روی یک شبکه‌اند، اطلاعاتشون با هم یکی می‌شه. فروش روی هر دو دستگاه جمع می‌شه و دیگه لازم نیست دستی چیزی منتقل کنی.
            </p>
            <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-xl">🤖</span>
                <div>
                  <div className="font-bold">ربات روبیکا</div>
                  <div className="text-sm text-slate-500">خروجی کاتالوگ کالاها برای ربات، آماده برای مشتری‌هات.</div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative flex items-center justify-center gap-4 rounded-3xl bg-white p-8 shadow-xl shadow-teal-900/5 sm:gap-8">
            <Device icon="📱" label="گوشی" sale="۱٬۲۴۰٬۰۰۰" />
            <div className="flex flex-col items-center gap-2">
              <div className="relative h-1 w-14 overflow-hidden rounded-full bg-teal-100 sm:w-24">
                <div className="absolute inset-y-0 w-1/3 animate-[slide_1.6s_linear_infinite] rounded-full bg-teal-500" />
              </div>
              <span className="text-xs font-bold text-teal-600">شبکهٔ محلی</span>
              <div className="rounded-lg bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-700">جمع: ۲٬۴۸۰٬۰۰۰</div>
            </div>
            <Device icon="💻" label="ویندوز" sale="۱٬۲۴۰٬۰۰۰" />
          </div>
        </div>
      </Section>

      {/* Safety */}
      <div id="safety" className="bg-slate-900 text-white">
        <Section>
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <div className="mb-2 text-sm font-bold text-amber-300">ایمنی داده</div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">اطلاعاتت هیچ‌وقت گم نمی‌شه</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {safety.map((s) => (
              <div key={s.t} className="rounded-3xl border border-white/10 bg-white/5 p-6">
                <div className="mb-3 text-4xl">{s.icon}</div>
                <h3 className="mb-2 text-lg font-extrabold">{s.t}</h3>
                <p className="text-sm leading-7 text-slate-300">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm">
            <span className="text-slate-400">ارسال یک‌لمسی به:</span>
            {["روبیکا", "بله", "ایمیل", "و بیشتر…"].map((x) => (
              <span key={x} className="rounded-full bg-white/10 px-4 py-1.5 font-semibold">{x}</span>
            ))}
          </div>
        </Section>
      </div>

      {/* Quality */}
      <Section>
        <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-teal-100 p-8 sm:p-12">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <div className="mb-2 text-sm font-bold text-teal-700">کیفیت</div>
              <h2 className="text-3xl font-extrabold">قبل از هر بیلد، تست خودکار</h2>
              <p className="mt-3 leading-8 text-slate-600">
                حساب‌وکتاب نباید غلط باشه. به همین خاطر موارد حساس قبل از هر نسخهٔ جدید خودکار بررسی می‌شن.
              </p>
            </div>
            <ul className="space-y-3">
              {tests.map((t) => (
                <li key={t} className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-sm">
                  <span className="font-semibold">{t}</span>
                  <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">✓ موفق</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* CTA */}
      <Section id="download" className="!pt-0">
        <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-700 p-10 text-center text-white shadow-2xl shadow-teal-900/20 sm:p-16">
          <h2 className="text-3xl font-extrabold sm:text-4xl">آمادهٔ مرتب کردن مغازه‌ای؟</h2>
          <p className="mx-auto mt-3 max-w-xl text-teal-50/90">آسیا رو نصب کن و از همین امروز قیمت و انبارت رو تحت کنترل بگیر.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#download" className="rounded-2xl bg-white px-7 py-3.5 font-extrabold text-teal-800 transition hover:-translate-y-0.5">🤖 دانلود برای اندروید</a>
            <a href="#download" className="rounded-2xl border border-white/40 bg-white/10 px-7 py-3.5 font-extrabold transition hover:bg-white/20">🪟 دانلود برای ویندوز</a>
          </div>
        </div>
      </Section>

      <footer className="border-t border-slate-200 py-8 text-center text-sm text-slate-500">
        © آسیا — قیمت و انبار · مدیریت مغازه، ساده و آفلاین
      </footer>
    </div>
  );
}

function Device({ icon, label, sale }: { icon: string; label: string; sale: string }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-teal-50 text-4xl sm:h-24 sm:w-24">{icon}</div>
      <div className="font-bold">{label}</div>
      <div className="text-xs text-slate-500">فروش: {sale}</div>
    </div>
  );
}
