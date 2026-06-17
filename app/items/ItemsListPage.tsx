"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

function statusBadge(status: string) {
  const map: Record<string, string> = {
    IN_STOCK:  "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    TESTING:   "bg-amber-500/10 text-amber-400 border-amber-500/20",
    DEPLOYED:  "bg-blue-500/10 text-blue-400 border-blue-500/20",
    SOLD:      "bg-slate-500/10 text-slate-400 border-slate-500/20",
    INACTIVE:  "bg-slate-500/10 text-slate-400 border-slate-500/20",
    FIXING:    "bg-rose-500/10 text-rose-400 border-rose-500/20",
  };
  const cls = map[status] || "bg-slate-500/10 text-slate-400 border-slate-500/20";
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${cls}`}>{status.replace("_", " ")}</span>;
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
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">รายการอุปกรณ์ทั้งหมด</h1>
          <p className="text-slate-400 text-sm mt-0.5">{items.length} รายการในระบบ</p>
        </div>
        <Link href="/items/new" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition shadow-lg shadow-blue-900/20">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>
          เพิ่มใหม่
        </Link>
      </div>

      <div className="relative">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
        <input type="text" placeholder="ค้นหา Serial / รุ่น / สถานที่..."
          className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-10 pr-4 py-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500/60 transition"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-12 text-center">
          <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-blue-500 rounded-full animate-spin" />
          <p className="mt-3 text-slate-500 text-sm">กำลังโหลด...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-12 text-center">
          <svg className="mx-auto w-10 h-10 text-slate-600 mb-3" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>
          <p className="text-slate-500">ไม่พบรายการ</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80">
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Serial</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">รุ่น</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">สถานะ</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">สถานที่</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">อัปเดต</th>
                  <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">จัดการ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((item) => (
                  <tr key={item.serial_number} className="hover:bg-slate-800/40 transition">
                    <td className="px-5 py-4"><Link href={`/items/${item.serial_number}`} className="font-mono text-sm text-blue-400 hover:text-blue-300 transition">{item.serial_number}</Link></td>
                    <td className="px-5 py-4 text-slate-200">{item.model_name}</td>
                    <td className="px-5 py-4">{statusBadge(item.status)}</td>
                    <td className="px-5 py-4 text-slate-300">{item.location}</td>
                    <td className="px-5 py-4 text-slate-500 text-xs whitespace-nowrap">{new Date(item.updated_at).toLocaleDateString("th-TH")}</td>
                    <td className="px-5 py-4"><Link href={`/items/${item.serial_number}`} className="inline-flex items-center rounded-lg bg-slate-800 border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition">Edit</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
