export type Product = {
  id: number;
  name: string;
  emoji: string;
  code: string;
  barcode: string;
  buy: number;
  sell: number;
  wholesale: number;
  stock: number;
  min: number;
  daily: number; // میانگین فروش روزانه
  idleDays: number; // روزهای بدون فروش
};

export const products: Product[] = [
  { id: 1, name: "برنج ایرانی هاشمی ۱۰ کیلویی", emoji: "🍚", code: "A-101", barcode: "6261234500011", buy: 1_450_000, sell: 1_620_000, wholesale: 1_540_000, stock: 14, min: 8, daily: 2, idleDays: 0 },
  { id: 2, name: "روغن مایع آفتابگردان ۱ لیتری", emoji: "🛢️", code: "A-102", barcode: "6261234500028", buy: 118_000, sell: 135_000, wholesale: 126_000, stock: 5, min: 12, daily: 3, idleDays: 0 },
  { id: 3, name: "چای ایرانی ۴۵۰ گرمی", emoji: "🍵", code: "B-201", barcode: "6261234500035", buy: 165_000, sell: 189_000, wholesale: 176_000, stock: 26, min: 10, daily: 1.5, idleDays: 1 },
  { id: 4, name: "شکر سفید ۱ کیلویی", emoji: "🧂", code: "B-202", barcode: "6261234500042", buy: 42_000, sell: 48_000, wholesale: 45_000, stock: 3, min: 15, daily: 4, idleDays: 0 },
  { id: 5, name: "ماکارونی اسپاگتی ۵۰۰ گرمی", emoji: "🍝", code: "C-301", barcode: "6261234500059", buy: 31_000, sell: 36_500, wholesale: 33_500, stock: 60, min: 20, daily: 5, idleDays: 0 },
  { id: 6, name: "مایع ظرفشویی ۱ لیتری", emoji: "🧴", code: "D-401", barcode: "6261234500066", buy: 54_000, sell: 64_000, wholesale: 58_500, stock: 22, min: 6, daily: 0.4, idleDays: 41 },
  { id: 7, name: "دستمال کاغذی ۲۰۰ برگ", emoji: "🧻", code: "D-402", barcode: "6261234500073", buy: 24_000, sell: 29_000, wholesale: 26_500, stock: 48, min: 15, daily: 6, idleDays: 0 },
  { id: 8, name: "نوشابه خانواده ۱.۵ لیتری", emoji: "🥤", code: "E-501", barcode: "6261234500080", buy: 38_000, sell: 45_000, wholesale: 41_000, stock: 9, min: 12, daily: 4.5, idleDays: 0 },
  { id: 9, name: "باتری قلمی بسته ۴ عددی", emoji: "🔋", code: "F-601", barcode: "6261234500097", buy: 62_000, sell: 79_000, wholesale: 70_000, stock: 17, min: 5, daily: 0.2, idleDays: 68 },
];

export const monthly = [
  { m: "فروردین", sales: 182, profit: 31 },
  { m: "اردیبهشت", sales: 214, profit: 38 },
  { m: "خرداد", sales: 196, profit: 33 },
  { m: "تیر", sales: 248, profit: 46 },
  { m: "مرداد", sales: 231, profit: 41 },
  { m: "شهریور", sales: 276, profit: 52 },
];

export const fa = (n: number) => Math.round(n).toLocaleString("fa-IR");
export const toman = (n: number) => `${fa(n)} تومان`;
