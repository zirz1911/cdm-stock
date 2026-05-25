"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import LabelCard from "@/components/LabelCard";

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between py-2.5 border-b border-slate-800/60 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-slate-200 text-right">{value}</span>
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  const colors: Record<string, string> = {
    IN_STOCK: "bg-emerald-400", TESTING: "bg-amber-400", DEPLOYED: "bg-blue-400",
    SOLD: "bg-slate-400", INACTIVE: "bg-slate-500", FIXING: "bg-rose-400",
  };
  return <span className={`inline-block w-2 h-2 rounded-full ${colors[status] || "bg-slate-400"}`} />;
}

export default function ItemDetailPage() {
  const { serial } = useParams();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!serial) return;
    fetch(`/api/items/${serial}`)
      .then((r) => r.json())
      .then((d) => { setItem(d); setStatus(d.status); setLocation(d.location); setLoading(false); })
      .catch(() => setLoading(false));
  }, [serial]);

  async function handleSave() {
    if (!serial) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/items/${serial}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, location }),
      });
      const data = await res.json();
      if (res.ok) { setItem(data); setEditing(false); } else alert(data.error || "เกิดข้อผิดพลาด");
    } catch { alert("เกิดข้อผิดพลาด"); }
    finally { setSaving(false); }
  }

  if (loading) return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-12 text-center">
        <div className="inline-block w-6 h-6 border-2 border-slate-600 border-t-blue-500 rounded-full animate-spin" />
        <p className="mt-3 text-slate-500 text-sm">กำลังโหลด...</p>
      </div>
    </div>
  );
  if (!item || item.error) return <p className="p-4 sm:p-6 lg:p-8 text-rose-400">ไม่พบรายการ</p>;

  const spec = item.hardware_spec || {};

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">รายละเอียดอุปกรณ์</h1>
          <p className="text-slate-400 text-sm mt-0.5">{serial}</p>
        </div>
        {!editing && (
          <button onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg>
            แก้ไข
          </button>
        )}
      </div>

      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="px-5 sm:px-6 py-5 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-1">
            <StatusDot status={item.status} />
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">{item.status.replace("_", " ")}</span>
          </div>
          <p className="font-mono text-lg font-bold text-white">{item.serial_number}</p>
          <p className="text-sm text-slate-400 mt-0.5">{item.model_name}</p>
        </div>

        <div className="px-5 sm:px-6 py-4 space-y-1">
          {editing ? (
            <>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1.5">สถานะ</label>
                  <select className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition"
                    value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="IN_STOCK">In Stock</option>
                    <option value="TESTING">Testing</option>
                    <option value="DEPLOYED">Deployed</option>
                    <option value="SOLD">Sold</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="FIXING">Fixing</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1.5">สถานที่</label>
                  <input className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition"
                    value={location} onChange={(e) => setLocation(e.target.value)} />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-4">
                <button onClick={handleSave} disabled={saving} className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition">{saving ? "กำลังบันทึก..." : "บันทึก"}</button>
                <button onClick={() => { setEditing(false); setStatus(item.status); setLocation(item.location); }} className="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition">ยกเลิก</button>
              </div>
            </>
          ) : (
            <>
              <SpecRow label="สถานะ" value={item.status.replace("_", " ")} />
              <SpecRow label="สถานที่" value={item.location} />
            </>
          )}
        </div>

        <div className="px-5 sm:px-6 py-4 border-t border-slate-800">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-1 h-4 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">สเปกฮาร์ดแวร์</span>
          </div>
          <SpecRow label="CPU" value={spec.cpu || "-"} />
          <SpecRow label="RAM" value={spec.ram || "-"} />
          <SpecRow label="Storage" value={spec.storage || "-"} />
          <SpecRow label="GPU" value={spec.gpu || "-"} />
        </div>
      </div>

      <LabelCard serialNumber={item.serial_number} />
    </div>
  );
}
