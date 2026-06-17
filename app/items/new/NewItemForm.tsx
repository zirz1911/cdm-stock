"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const MODEL_PRESETS = ["Arm compute Note 8", "Arm compute S7", "Arm compute Note 8 Rooted"];
const LOCATION_PRESETS = ["Office", "Server room", "Khon-kaen Data Center"];

const DEFAULT_SPECS_KEY = "cdm-stock:model-defaults";

type ModelDefaults = Record<string, { cpu: string; ram: string; storage: string; gpu: string }>;

function getSavedDefaults(): ModelDefaults {
  try {
    const raw = localStorage.getItem(DEFAULT_SPECS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveDefaultForModel(model: string, specs: { cpu: string; ram: string; storage: string; gpu: string }) {
  const defaults = getSavedDefaults();
  defaults[model] = specs;
  localStorage.setItem(DEFAULT_SPECS_KEY, JSON.stringify(defaults));
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-400 mb-1.5">{label}</label>
      <input {...props} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition" />
    </div>
  );
}

function Select({ label, children, ...props }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-400 mb-1.5">{label}</label>
      <select {...props} className="w-full rounded-xl bg-slate-900 border border-slate-700 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition appearance-none">{children}</select>
    </div>
  );
}

export default function NewItemForm() {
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
  const [savedFlash, setSavedFlash] = useState(false);

  const finalModel = model_name === "__other__" ? modelOther.trim() : model_name;

  // Auto-fill specs when model changes
  useEffect(() => {
    if (!model_name || model_name === "__other__") return;
    const defaults = getSavedDefaults();
    const preset = defaults[model_name];
    if (preset) {
      setCpu(preset.cpu);
      setRam(preset.ram);
      setStorage(preset.storage);
      setGpu(preset.gpu);
    }
  }, [model_name]);

  function handleSaveDefault() {
    if (!finalModel) { alert("กรุณาเลือกรุ่นก่อนบันทึกเป็นค่าเริ่มต้น"); return; }
    saveDefaultForModel(finalModel, { cpu, ram, storage, gpu });
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 2000);
  }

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
      const finalLocation = location === "__other__" ? locationOther.trim() : location;
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model_name: finalModel, hardware_spec, location: finalLocation || "Unknown", status }),
      });
      const data = await res.json();
      if (res.ok) setResult(data); else alert(data.error || "เกิดข้อผิดพลาด");
    } catch { alert("เกิดข้อผิดพลาด"); }
    finally { setLoading(false); }
  }

  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      {!result ? (
        <>
          <div>
            <h1 className="text-2xl font-bold text-white">เพิ่มอุปกรณ์ใหม่</h1>
            <p className="text-slate-400 text-sm mt-0.5">กรอกข้อมูลอุปกรณ์เพื่อบันทึกเข้าระบบ</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 space-y-5">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-1 h-5 rounded-full bg-blue-500" />
                <span className="text-sm font-semibold text-slate-300 uppercase tracking-wider">ข้อมูลทั่วไป</span>
              </div>
              <Select label="รุ่น *" required value={model_name} onChange={(e) => setModelName(e.target.value)}>
                <option value="">เลือกรุ่น</option>
                {MODEL_PRESETS.map((m) => <option key={m} value={m}>{m}</option>)}
                <option value="__other__">อื่นๆ (ระบุเอง)</option>
              </Select>
              {model_name === "__other__" && <Input label="ระบุรุ่น" placeholder="เช่น Custom-built Server 01" value={modelOther} onChange={(e) => setModelOther(e.target.value)} />}
              <Select label="สถานที่" value={location} onChange={(e) => setLocation(e.target.value)}>
                <option value="">เลือกสถานที่</option>
                {LOCATION_PRESETS.map((l) => <option key={l} value={l}>{l}</option>)}
                <option value="__other__">อื่นๆ (ระบุเอง)</option>
              </Select>
              {location === "__other__" && <Input label="ระบุสถานที่" placeholder="เช่น Warehouse A" value={locationOther} onChange={(e) => setLocationOther(e.target.value)} />}
              <Select label="สถานะ" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="IN_STOCK">In Stock</option>
                <option value="TESTING">Testing</option>
                <option value="DEPLOYED">Deployed</option>
                <option value="SOLD">Sold</option>
                <option value="INACTIVE">Inactive</option>
                <option value="FIXING">Fixing</option>
              </Select>
            </div>

            <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-5 rounded-full bg-emerald-500" />
                  <span className="text-sm font-semibold text-slate-300 uppercase tracking-wider">สเปกฮาร์ดแวร์</span>
                </div>
                <button
                  type="button"
                  onClick={handleSaveDefault}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    savedFlash
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-white"
                  }`}
                >
                  {savedFlash ? "✓ บันทึกแล้ว" : "💾 บันทึกเป็นค่าเริ่มต้น"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="CPU" placeholder="เช่น AMD Ryzen 9 9950X" value={cpu} onChange={(e) => setCpu(e.target.value)} />
                <Input label="RAM" placeholder="เช่น 64GB DDR5" value={ram} onChange={(e) => setRam(e.target.value)} />
              </div>
              <Input label="Storage" placeholder="เช่น 8TB NVMe SSD" value={storage} onChange={(e) => setStorage(e.target.value)} />
              <Input label="GPU" placeholder="เช่น RTX 5070Ti 16GB x2" value={gpu} onChange={(e) => setGpu(e.target.value)} />
            </div>

            <button type="submit" disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-lg shadow-blue-900/20"
            >
              {loading ? "กำลังบันทึก..." : "บันทึกอุปกรณ์"}
            </button>
          </form>
        </>
      ) : (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-8 text-center space-y-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20">
            <svg className="w-7 h-7 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
          </div>
          <h2 className="text-lg font-bold text-white">บันทึกสำเร็จ!</h2>
          <p className="text-slate-400">Serial Number: <span className="font-mono text-emerald-400">{result.serial_number}</span></p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button onClick={() => router.push(`/items/${result.serial_number}`)} className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition">ดูรายละเอียด / พิมพ์ฉลาก</button>
            <button onClick={() => { setResult(null); setModelName(""); setModelOther(""); setCpu(""); setRam(""); setStorage(""); setGpu(""); setLocation(""); setLocationOther(""); }}
              className="flex-1 rounded-xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition">เพิ่มรายการถัดไป</button>
          </div>
        </div>
      )}
    </div>
  );
}
