import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-4 sm:p-6 text-foreground">
      <h1 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 text-center">CDM Stock Inventory</h1>
      <div className="grid gap-3 sm:gap-4 w-full max-w-md">
        <Link href="/items/new" className="rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 sm:px-6 py-3 sm:py-4 text-center font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 transition">+ เพิ่มอุปกรณ์ใหม่</Link>
        <Link href="/items" className="rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white px-4 sm:px-6 py-3 sm:py-4 text-center font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700 transition">ดูรายการอุปกรณ์ทั้งหมด</Link>
        <Link href="/scan" className="rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white px-4 sm:px-6 py-3 sm:py-4 text-center font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700 transition">สแกน QR Code / อัปเดตสถานะ</Link>
        <Link href="/print" className="rounded-xl bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-white px-4 sm:px-6 py-3 sm:py-4 text-center font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700 transition">พิมพ์ฉลาก / ส่งออก PDF</Link>
      </div>
    </div>
  );
}
