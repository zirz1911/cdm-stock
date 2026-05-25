"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

function StatCard({ title, value, color, icon }: { title: string; value: number; color: string; icon: string }) {
  const colorMap: Record<string, string> = {
    blue:   "bg-blue-500/10 text-blue-400 border-blue-500/20",
    emerald:"bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    amber:  "bg-amber-500/10 text-amber-400 border-amber-500/20",
    rose:   "bg-rose-500/10 text-rose-400 border-rose-500/20",
    slate:  "bg-slate-500/10 text-slate-400 border-slate-500/20",
    purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  };
  return (
    <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border ${colorMap[color]}`}>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={icon} /></svg>
        </div>
        <span className="text-2xl font-bold text-white">{value.toLocaleString()}</span>
      </div>
      <p className="text-sm text-slate-400">{title}</p>
    </div>
  );
}

function QuickLink({ href, label, desc, color }: { href: string; label: string; desc: string; color: string }) {
  const dot: Record<string, string> = {
    blue: "bg-blue-500", emerald: "bg-emerald-500", amber: "bg-amber-500", rose: "bg-rose-500",
  };
  return (
    <Link href={href} className="group flex items-center gap-4 rounded-2xl bg-slate-900 border border-slate-800 p-4 hover:border-slate-700 hover:bg-slate-800/80 transition">
      <div className={`shrink-0 w-10 h-10 rounded-xl ${dot[color]}/20 flex items-center justify-center`}>
        <div className={`w-2.5 h-2.5 rounded-full ${dot[color]}`} />
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white group-hover:text-blue-300 transition">{label}</p>
        <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
      </div>
      <svg className="ml-auto shrink-0 w-4 h-4 text-slate-600 group-hover:text-slate-400 transition" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" /></svg>
    </Link>
  );
}

export default function DashboardPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/items")
      .then((r) => r.json())
      .then((d) => { setItems(Array.isArray(d) ? d : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const counts = {
    total: items.length,
    inStock: items.filter((i) => i.status === "IN_STOCK").length,
    deployed: items.filter((i) => i.status === "DEPLOYED").length,
    testing: items.filter((i) => i.status === "TESTING").length,
    sold: items.filter((i) => i.status === "SOLD").length,
    fixing: items.filter((i) => i.status === "FIXING").length,
    inactive: items.filter((i) => i.status === "INACTIVE").length,
  };

  const recent = items.slice(0, 5);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Dashboard</h1>
        <p className="mt-1 text-slate-400">ภาพรวมสต็อกอุปกรณ์ CDM</p>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-12 text-center">
          <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-blue-500 rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Total Items" value={counts.total} color="blue" icon="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            <StatCard title="In Stock" value={counts.inStock} color="emerald" icon="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <StatCard title="Deployed" value={counts.deployed} color="amber" icon="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.125-.504 1.125-1.125V14.25m-17.25 4.5h10.5a1.5 1.5 0 001.5-1.5v-2.25a1.5 1.5 0 00-1.5-1.5H3.375a1.125 1.125 0 01-1.125-1.125V4.125c0-.621.504-1.125 1.125-1.125H9.75" />
            <StatCard title="Testing" value={counts.testing} color="purple" icon="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714a2.25 2.25 0 00.659 1.591L19.25 14.5M14.25 3.104c.251.023.501.05.75.082M19.25 14.5L14.25 19.5m0-5.25l5.25 5.25m-19.5 0l5.25-5.25m0 5.25L9.75 14.5M5 14.5L9.75 19.5" />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Sold" value={counts.sold} color="slate" icon="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            <StatCard title="Fixing" value={counts.fixing} color="rose" icon="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.846-4.086l1.022-3.09a3 3 0 00-3.182-3.182l-3.09 1.022a4.5 4.5 0 01-4.086-4.846c.06-.58.036-1.193-.14-1.743L14.39 3.04a2.548 2.548 0 00-3.586 0l-6.837 5.63m13.42 1.903l-3.817-3.817" />
            <StatCard title="Inactive" value={counts.inactive} color="slate" icon="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            <StatCard title="Locations" value={new Set(items.map((i) => i.location)).size} color="blue" icon="M15 10.5a3 3 0 11-6 0 3 3 0 016 0zM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Recent items */}
            <div className="lg:col-span-2 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">อุปกรณ์ล่าสุด</h2>
                <Link href="/items" className="text-xs font-medium text-blue-400 hover:text-blue-300 transition">ดูทั้งหมด →</Link>
              </div>
              {recent.length === 0 ? (
                <div className="px-5 py-10 text-center text-slate-500 text-sm">ยังไม่มีอุปกรณ์ในระบบ</div>
              ) : (
                <div className="divide-y divide-slate-800/60">
                  {recent.map((item) => (
                    <Link key={item.serial_number} href={`/items/${item.serial_number}`}
                      className="flex items-center justify-between px-5 py-3.5 hover:bg-slate-800/40 transition"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-sm text-blue-400">{item.serial_number}</p>
                        <p className="text-sm text-slate-400 truncate">{item.model_name}</p>
                      </div>
                      <span className="text-xs text-slate-500 whitespace-nowrap ml-3">{item.location}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Quick actions */}
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider px-1">ทางลัด</h2>
              <QuickLink href="/items/new" label="เพิ่มอุปกรณ์ใหม่" desc="บันทึกอุปกรณ์และสร้าง Serial" color="emerald" />
              <QuickLink href="/scan" label="สแกน QR Code" desc="อัปเดตสถานะจากฉลาก" color="amber" />
              <QuickLink href="/print" label="พิมพ์ฉลาก" desc="สร้างฉลากและส่งออก PDF" color="rose" />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
