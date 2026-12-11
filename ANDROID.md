# ساخت APK برنامهٔ «آسیا - قیمت و انبار»

برنامه با React ساخته شده و با Capacitor داخل یک پروژهٔ اندروید (پوشهٔ `android/`) قرار گرفته است.
همهٔ اطلاعات روی خود دستگاه (localStorage) ذخیره می‌شود و برنامه به اینترنت نیاز ندارد.

## پیش‌نیازها (روی کامپیوتر خودتان)
- Node.js 18+
- Android Studio (شامل Android SDK و JDK 17+)

## مراحل
```bash
npm install
npm run build          # ساخت نسخهٔ وب در پوشهٔ dist
npx cap sync android   # کپی نسخهٔ وب داخل پروژهٔ اندروید
```

### روش ۱: با Android Studio
```bash
npx cap open android
```
سپس از منوی `Build ▸ Build Bundle(s) / APK(s) ▸ Build APK(s)`.

### روش ۲: با خط فرمان
```bash
cd android
./gradlew assembleDebug
```
فایل خروجی: `android/app/build/outputs/apk/debug/app-debug.apk`

برای انتشار (امضاشده): `./gradlew assembleRelease` یا `bundleRelease` و امضا با keystore خودتان.

## اجرا روی گوشی متصل
```bash
npx cap run android
```

## نکته‌ها
- بعد از هر تغییر در کد: `npm run build && npx cap sync android`
- شناسهٔ برنامه (`ir.asia.shop`) و نام آن در `capacitor.config.ts` قابل تغییر است.
- آیکن و اسپلش را با ابزار `@capacitor/assets` یا از Android Studio (`Image Asset`) عوض کنید.
- مجوز دوربین برای اسکن بارکد در `AndroidManifest.xml` اضافه شده است.
