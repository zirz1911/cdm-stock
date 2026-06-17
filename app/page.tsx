"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import Link from "next/link";

const STATUS_COLORS: Record<string, string> = {
  IN_STOCK:  "bg-emerald-500",
  TESTING:   "bg-amber-500",
  DEPLOYED:  "bg-blue-500",
  SOLD:      "bg-slate-500",
  INACTIVE:  "bg-slate-600",
  FIXING:    "bg-rose-500",
};

const STATUS_LABELS: Record<string, string> = {
  IN_STOCK: "In Stock",
  TESTING: "Testing",
  DEPLOYED: "Deployed",
  SOLD: "Sold",
  INACTIVE: "Inactive",
  FIXING: "Fixing",
};

export default function DashboardPage() {
  const router = useRouter();
  const { isAdmin, isLoading } = useAuth();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoading) return;
    if (!isAdmin) {
      router.push("/login");
      return;
    }
    fetch("/api/items")
      .then((r) => r.json())
      .then((d) => {
        setItems(Array.isArray(d) ? d : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [isAdmin, isLoading, router]);

  if (isLoading || loading) {
    return (
      <div className="min-h-full flex items-center justify-center p-4">
        <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) return null;

  const total = items.length;
  const statusCounts = items.reduce((acc: Record<string, number>, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1;
    return acc;
  }, {});
  const locationCounts = items.reduce((acc: Record<string, number>, item) => {
    const loc = item.location || "Unknown";
    acc[loc] = (acc[loc] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-0.5">ภาพรวมสต็อกอุปกรณ์ CDM</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">อุปกรณ์ทั้งหมด</p>
          <p className="text-3xl font-bold text-white mt-1">{total}</p>
        </div>
        {Object.entries(STATUS_LABELS).map(([key, label]) => {
          const count = statusCounts[key] || 0;
          return (
            <Link key={key} href={`/items`} className="rounded-2xl bg-slate-900 border border-slate-800 p-5 hover:border-slate-600 transition">
              <div className="flex items-center gap-2 mb-2">
                <span className={`inline-block w-2 h-2 rounded-full ${STATUS_COLORS[key] || "bg-slate-500"}`} />
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
              </div>
              <p className="text-2xl font-bold text-white">{count}</p>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h2 className="text-sm font-semibold text-white">สถานที่จัดเก็บ</h2>
        </div>
        <div className="divide-y divide-slate-800/60">
          {Object.entries(locationCounts).sort((a, b) => b[1] - a[1]).map(([loc, count]) => (
            <div key={loc} className="px-5 py-3 flex items-center justify-between">
              <span className="text-sm text-slate-300">{loc}</span>
              <span className="text-sm font-medium text-white bg-slate-800 rounded-full px-2.5 py-0.5">{count}</span>
            </div>
          ))}
          {Object.keys(locationCounts).length === 0 && (
            <div className="px-5 py-8 text-center text-slate-500 text-sm">ไม่มีข้อมูล</div>
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">รายการล่าสุด</h2>
          <Link href="/items" className="text-xs text-blue-400 hover:text-blue-300 transition">ดูทั้งหมด →</Link>
        </div>
        <div className="divide-y divide-slate-800/60">
          {items.slice(0, 5).map((item) => (
            <Link key={item.serial_number} href={`/items/${item.serial_number}`} className="px-5 py-3 flex items-center justify-between hover:bg-slate-800/40 transition">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-blue-400">{item.serial_number}</span>
                <span className="text-sm text-slate-300">{item.model_name}</span>
              </div>
              <span className="text-xs text-slate-500">{new Date(item.updated_at).toLocaleDateString("th-TH")}</span>
            </Link>
          ))}
          {items.length === 0 && (
            <div className="px-5 py-8 text-center text-slate-500 text-sm">ไม่มีรายการ</div>
          )}
        </div>
      </div>
    </div>
  );
}
