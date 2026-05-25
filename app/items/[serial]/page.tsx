"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import LabelCard from "@/components/LabelCard";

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
      if (res.ok) { setItem(data); setEditing(false); } else { alert(data.error || "เกิดข้อผิดพลาด"); }
    } catch { alert("เกิดข้อผิดพลาด"); }
    finally { setSaving(false); }
  }

  if (loading) return <p className="p-4 sm:p-6">กำลังโหลด...</p>;
  if (!item || item.error) return <p className="p-4 sm:p-6 text-red-600">ไม่พบรายการ</p>;

  const spec = item.hardware_spec || {};

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 space-y-6 text-foreground">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/items" className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700">← รายการทั้งหมด</Link>
        <Link href="/" className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700">หน้าแรก</Link>
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-bold">รายละเอียดอุปกรณ์</h1>
        {!editing && (
          <button onClick={() => setEditing(true)} className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700">Edit</button>
        )}
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3">
        <p><strong>Serial:</strong> {item.serial_number}</p>
        <p><strong>รุ่น:</strong> {item.model_name}</p>
        {editing ? (
          <>
            <div>
              <label className="block text-sm font-medium mb-1">สถานะ</label>
              <select className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="IN_STOCK">In Stock</option>
                <option value="TESTING">Testing</option>
                <option value="DEPLOYED">Deployed</option>
                <option value="SOLD">Sold</option>
                <option value="INACTIVE">Inactive</option>
                <option value="FIXING">Fixing</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">สถานที่</label>
              <input className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <button onClick={handleSave} disabled={saving} className="rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 px-4 py-2 text-sm font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-50">{saving ? "กำลังบันทึก..." : "บันทึก"}</button>
              <button onClick={() => { setEditing(false); setStatus(item.status); setLocation(item.location); }} className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700">ยกเลิก</button>
            </div>
          </>
        ) : (
          <>
            <p><strong>สถานะ:</strong> {item.status}</p>
            <p><strong>สถานที่:</strong> {item.location}</p>
          </>
        )}
        <hr className="border-zinc-200 dark:border-zinc-800" />
        <p><strong>CPU:</strong> {spec.cpu || "-"}</p>
        <p><strong>RAM:</strong> {spec.ram || "-"}</p>
        <p><strong>Storage:</strong> {spec.storage || "-"}</p>
        <p><strong>GPU:</strong> {spec.gpu || "-"}</p>
      </div>
      <LabelCard serialNumber={item.serial_number} />
    </div>
  );
}
