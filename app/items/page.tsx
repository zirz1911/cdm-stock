"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

function statusBadge(status: string) {
  switch (status) {
    case "IN_STOCK": return <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">In Stock</span>;
    case "TESTING": return <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">Testing</span>;
    case "DEPLOYED": return <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">Deployed</span>;
    case "SOLD": return <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300">Sold</span>;
    case "INACTIVE": return <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300">Inactive</span>;
    case "FIXING": return <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-300">Fixing</span>;
    default: return <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">{status}</span>;
  }
}

export default function ItemsListPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/items").then((r) => r.json()).then((d) => { setItems(Array.isArray(d) ? d : []); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = items.filter((i) =>
    i.serial_number.toLowerCase().includes(search.toLowerCase()) ||
    i.model_name.toLowerCase().includes(search.toLowerCase()) ||
    i.location.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-4 text-foreground">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700 shrink-0">← หน้าแรก</Link>
          <h1 className="text-xl sm:text-2xl font-bold">รายการอุปกรณ์ทั้งหมด</h1>
        </div>
        <Link href="/items/new" className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 text-center">+ เพิ่มใหม่</Link>
      </div>
      <input type="text" placeholder="ค้นหา Serial / รุ่น / สถานที่..."
        className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-foreground placeholder:text-zinc-500"
        value={search} onChange={(e) => setSearch(e.target.value)} />
      {loading ? <p>กำลังโหลด...</p> : filtered.length === 0 ? <p className="text-zinc-500 dark:text-zinc-400">ไม่พบรายการ</p> : (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white">
              <tr>
                <th className="px-3 sm:px-4 py-3 text-left font-semibold">Serial</th>
                <th className="px-3 sm:px-4 py-3 text-left font-semibold">รุ่น</th>
                <th className="px-3 sm:px-4 py-3 text-left font-semibold">สถานะ</th>
                <th className="px-3 sm:px-4 py-3 text-left font-semibold">สถานที่</th>
                <th className="px-3 sm:px-4 py-3 text-left font-semibold">อัปเดต</th>
                <th className="px-3 sm:px-4 py-3 text-left font-semibold">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {filtered.map((item) => (
                <tr key={item.serial_number} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                  <td className="px-3 sm:px-4 py-3 font-mono"><Link href={`/items/${item.serial_number}`} className="text-blue-600 dark:text-blue-400 hover:underline">{item.serial_number}</Link></td>
                  <td className="px-3 sm:px-4 py-3">{item.model_name}</td>
                  <td className="px-3 sm:px-4 py-3">{statusBadge(item.status)}</td>
                  <td className="px-3 sm:px-4 py-3">{item.location}</td>
                  <td className="px-3 sm:px-4 py-3 text-zinc-500 dark:text-zinc-400 whitespace-nowrap">{new Date(item.updated_at).toLocaleDateString("th-TH")}</td>
                  <td className="px-3 sm:px-4 py-3"><Link href={`/items/${item.serial_number}`} className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-1 text-xs font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700 whitespace-nowrap">Edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
