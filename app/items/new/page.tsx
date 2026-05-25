"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const MODEL_PRESETS = ["Arm compute Note 8", "Arm compute S7", "Arm compute Note 8 Rooted"];
const LOCATION_PRESETS = ["Office", "Server room", "Khon-kaen Data Center"];

export default function NewItemPage() {
  const router = useRouter();
  const [model_name, setModelName] = useState("");
  const [modelOther, setModelOther] = useState("");
  const [cpu, setCpu] = useState("");
  const [ram, setRam] = useState("");
  const [storage, setStorage] = useState("");
  const [gpu, setGpu] = useState("");
  const [location, setLocation] = useState("");
  const [locationOther, setLocationOther] = useState("");
  const [status, setStatus] = useState("IN_STOCK");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const finalModel = model_name === "__other__" ? modelOther.trim() : model_name;
  const finalLocation = location === "__other__" ? locationOther.trim() : location;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!finalModel) { alert("กรุณาเลือกหรือระบุรุ่น"); return; }
    setLoading(true);
    try {
      const hardware_spec = {
        ...(cpu ? { cpu } : {}),
        ...(ram ? { ram } : {}),
        ...(storage ? { storage } : {}),
        ...(gpu ? { gpu } : {}),
      };
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model_name: finalModel,
          hardware_spec,
          location: finalLocation || "Unknown",
          status,
        }),
      });
      const data = await res.json();
      if (res.ok) { setResult(data); } else { alert(data.error || "เกิดข้อผิดพลาด"); }
    } catch { alert("เกิดข้อผิดพลาด"); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 space-y-4 text-foreground">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/items" className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700">← รายการทั้งหมด</Link>
        <Link href="/" className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700">หน้าแรก</Link>
      </div>

      <h1 className="text-xl sm:text-2xl font-bold">เพิ่มอุปกรณ์ใหม่</h1>
      {!result ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">รุ่น *</label>
            <select required className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2"
              value={model_name} onChange={(e) => setModelName(e.target.value)}>
              <option value="">-- เลือกรุ่น --</option>
              {MODEL_PRESETS.map((m) => <option key={m} value={m}>{m}</option>)}
              <option value="__other__">อื่นๆ (ระบุเอง)</option>
            </select>
            {model_name === "__other__" && (
              <input className="w-full mt-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2"
                placeholder="ระบุรุ่น" value={modelOther} onChange={(e) => setModelOther(e.target.value)} />
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">CPU</label>
              <input className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2" value={cpu} onChange={(e) => setCpu(e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">RAM</label>
              <input className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2" value={ram} onChange={(e) => setRam(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Storage</label>
            <input className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2" value={storage} onChange={(e) => setStorage(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">GPU</label>
            <input className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2" value={gpu} onChange={(e) => setGpu(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">สถานที่</label>
            <select className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2"
              value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">-- เลือกสถานที่ --</option>
              {LOCATION_PRESETS.map((l) => <option key={l} value={l}>{l}</option>)}
              <option value="__other__">อื่นๆ (ระบุเอง)</option>
            </select>
            {location === "__other__" && (
              <input className="w-full mt-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2"
                placeholder="ระบุสถานที่" value={locationOther} onChange={(e) => setLocationOther(e.target.value)} />
            )}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">สถานะ</label>
            <select className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2"
              value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="IN_STOCK">In Stock</option>
              <option value="TESTING">Testing</option>
              <option value="DEPLOYED">Deployed</option>
              <option value="SOLD">Sold</option>
              <option value="INACTIVE">Inactive</option>
              <option value="FIXING">Fixing</option>
            </select>
          </div>
          <button type="submit" disabled={loading}
            className="w-full rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-2 font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200 disabled:opacity-50">
            {loading ? "กำลังบันทึก..." : "บันทึก"}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <p className="text-green-700 font-medium">บันทึกสำเร็จ! Serial: {result.serial_number}</p>
          <button onClick={() => router.push(`/items/${result.serial_number}`)}
            className="w-full rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 py-2 font-medium hover:bg-zinc-700 dark:hover:bg-zinc-200">ดูรายละเอียด / พิมพ์ฉลาก</button>
          <button onClick={() => { setResult(null); setModelName(""); setModelOther(""); setCpu(""); setRam(""); setStorage(""); setGpu(""); setLocation(""); setLocationOther(""); }}
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 py-2 font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700">เพิ่มรายการถัดไป</button>
        </div>
      )}
    </div>
  );
}
