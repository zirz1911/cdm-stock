"use client";

import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

function extractSerial(text: string): string {
  if (text.includes("/")) return text.split("/").pop() || text;
  return text;
}

const MODEL_PRESETS = ["Arm compute Note 8", "Arm compute S7", "Arm compute Note 8 Rooted"];
const LOCATION_PRESETS = ["Office", "Server room", "Khon-kaen Data Center"];

export default function Scanner() {
  const [serial, setSerial] = useState<string | null>(null);
  const [item, setItem] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"success" | "error">("error");
  const [loading, setLoading] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [manualSerial, setManualSerial] = useState("");
  const scannerRef = useRef<HTMLDivElement>(null);
  const scannerInstanceRef = useRef<Html5QrcodeScanner | null>(null);

  // Form state
  const [model_name, setModelName] = useState("");
  const [modelOther, setModelOther] = useState("");
  const [cpu, setCpu] = useState("");
  const [ram, setRam] = useState("");
  const [storage, setStorage] = useState("");
  const [gpu, setGpu] = useState("");
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState("");
  const [locationOther, setLocationOther] = useState("");

  const finalModel = model_name === "__other__" ? modelOther.trim() : model_name;
  const finalLocation = location === "__other__" ? locationOther.trim() : location;

  useEffect(() => {
    if (!scannerRef.current) return;
    if (scannerInstanceRef.current) return;

    try {
      const scanner = new Html5QrcodeScanner(
        "scanner-div",
        { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 },
        false
      );
      scannerInstanceRef.current = scanner;

      scanner.render(
        (decodedText) => {
          setSerial(extractSerial(decodedText));
          scanner.clear().catch(() => {});
        },
        (errorMessage) => {
          if (typeof errorMessage === "string" && errorMessage.includes("NotFoundException")) {
            return;
          }
        }
      );
    } catch (err: any) {
      setCameraError(err?.message || "ไม่สามารถเปิดกล้องได้");
    }

    return () => {
      scannerInstanceRef.current?.clear().catch(() => {});
      scannerInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!serial) return;
    fetch(`/api/items/${serial}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) { setMsg("ไม่พบรายการ: " + serial); setMsgType("error"); setItem(null); }
        else {
          setItem(d);
          setModelName(MODEL_PRESETS.includes(d.model_name) ? d.model_name : "__other__");
          setModelOther(MODEL_PRESETS.includes(d.model_name) ? "" : d.model_name);
          setCpu(d.hardware_spec?.cpu || "");
          setRam(d.hardware_spec?.ram || "");
          setStorage(d.hardware_spec?.storage || "");
          setGpu(d.hardware_spec?.gpu || "");
          setStatus(d.status);
          setLocation(LOCATION_PRESETS.includes(d.location) ? d.location : "__other__");
          setLocationOther(LOCATION_PRESETS.includes(d.location) ? "" : d.location);
          setMsg("");
          setCameraError("");
        }
      })
      .catch(() => { setMsg("โหลดข้อมูลล้มเหลว"); setMsgType("error"); });
  }, [serial]);

  async function handleUpdate() {
    if (!serial) return;
    setLoading(true);
    try {
      const hardware_spec = {
        ...(cpu ? { cpu } : {}),
        ...(ram ? { ram } : {}),
        ...(storage ? { storage } : {}),
        ...(gpu ? { gpu } : {}),
      };

      const res = await fetch(`/api/items/${serial}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model_name: finalModel,
          hardware_spec,
          status,
          location: finalLocation,
        }),
      });
      const data = await res.json();
      if (res.ok) { setMsg("อัปเดตสำเร็จ!"); setMsgType("success"); setItem(data); }
      else { setMsg(data.error || "อัปเดตล้มเหลว"); setMsgType("error"); }
    } catch { setMsg("อัปเดตล้มเหลว"); setMsgType("error"); }
    finally { setLoading(false); }
  }

  function handleManualLookup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = manualSerial.trim();
    if (!trimmed) return;
    setSerial(extractSerial(trimmed));
  }

  function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
    return (
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-1.5">{label}</label>
        <input {...props} className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition" />
      </div>
    );
  }

  function Select({ label, children, ...props }: { label: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
    return (
      <div>
        <label className="block text-sm font-medium text-slate-400 mb-1.5">{label}</label>
        <select {...props} className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition appearance-none">{children}</select>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!serial && (
        <>
          <div id="scanner-div" ref={scannerRef} />
          {cameraError && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-sm text-rose-400">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
                {cameraError}
              </div>
              <p className="mt-1 text-xs text-rose-400/70">กรุณาอนุญาตให้ใช้งานกล้องในเบราว์เซอร์ หรือลองใช้งานบนอุปกรณ์ที่มีกล้อง</p>
            </div>
          )}

          {/* Manual fallback */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">หรือกรอก Serial เอง</p>
            <form onSubmit={handleManualLookup} className="flex gap-2">
              <input
                type="text"
                placeholder="เช่น CDM:202605001"
                value={manualSerial}
                onChange={(e) => setManualSerial(e.target.value)}
                className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500/50 transition"
              />
              <button
                type="submit"
                className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 transition"
              >
                ค้นหา
              </button>
            </form>
          </div>
        </>
      )}

      {msg && (
        <div className={`rounded-xl px-4 py-3 text-sm font-medium ${
          msgType === "success"
            ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
            : "bg-rose-500/10 border border-rose-500/20 text-rose-400"
        }`}>
          <div className="flex items-center gap-2">
            {msgType === "success" ? (
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
            ) : (
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
            )}
            {msg}
          </div>
        </div>
      )}

      {item && (
        <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
          <div className="px-5 py-5 border-b border-slate-800">
            <p className="font-mono text-lg font-bold text-white">{item.serial_number}</p>
            <p className="text-sm text-slate-400 mt-0.5">{item.model_name}</p>
          </div>
          <div className="px-5 py-4 space-y-4">
            <Select label="รุ่น" value={model_name} onChange={(e) => setModelName(e.target.value)}>
              <option value="">เลือกรุ่น</option>
              {MODEL_PRESETS.map((m) => <option key={m} value={m}>{m}</option>)}
              <option value="__other__">อื่นๆ (ระบุเอง)</option>
            </Select>
            {model_name === "__other__" && <Input label="ระบุรุ่น" value={modelOther} onChange={(e) => setModelOther(e.target.value)} />}

            <div className="grid grid-cols-2 gap-4">
              <Input label="CPU" value={cpu} onChange={(e) => setCpu(e.target.value)} />
              <Input label="RAM" value={ram} onChange={(e) => setRam(e.target.value)} />
            </div>
            <Input label="Storage" value={storage} onChange={(e) => setStorage(e.target.value)} />
            <Input label="GPU" value={gpu} onChange={(e) => setGpu(e.target.value)} />

            <Select label="สถานะ" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="IN_STOCK">In Stock</option>
              <option value="TESTING">Testing</option>
              <option value="DEPLOYED">Deployed</option>
              <option value="SOLD">Sold</option>
              <option value="INACTIVE">Inactive</option>
              <option value="FIXING">Fixing</option>
            </Select>

            <Select label="สถานที่" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option value="">เลือกสถานที่</option>
              {LOCATION_PRESETS.map((l) => <option key={l} value={l}>{l}</option>)}
              <option value="__other__">อื่นๆ (ระบุเอง)</option>
            </Select>
            {location === "__other__" && <Input label="ระบุสถานที่" value={locationOther} onChange={(e) => setLocationOther(e.target.value)} />}

            <button onClick={handleUpdate} disabled={loading}
              className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition shadow-lg shadow-emerald-900/20"
            >
              {loading ? "กำลังบันทึก..." : "บันทึกการเปลี่ยนแปลง"}
            </button>
          </div>
        </div>
      )}

      {serial && (
        <button onClick={() => { setSerial(null); setItem(null); setMsg(""); setCameraError(""); setManualSerial(""); }}
          className="w-full rounded-xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700 hover:text-white transition"
        >
          <div className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.5h13.5M3.75 9h13.5M3.75 13.5h7.5M3.75 18h7.5m5.25-7.5l3 3m0 0l-3 3m3-3H12" /></svg>
            สแกนใหม่
          </div>
        </button>
      )}
    </div>
  );
}
