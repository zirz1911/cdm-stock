"use client";

import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

function extractSerial(text: string): string {
  if (text.includes("/")) return text.split("/").pop() || text;
  return text;
}

export default function Scanner() {
  const [serial, setSerial] = useState<string | null>(null);
  const [item, setItem] = useState<any>(null);
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState("");
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState<"success" | "error">("error");
  const scannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scannerRef.current) return;
    const scanner = new Html5QrcodeScanner("scanner-div", { fps: 10, qrbox: { width: 250, height: 250 } }, false);
    scanner.render(
      (decodedText) => { setSerial(extractSerial(decodedText)); scanner.clear().catch(() => {}); },
      () => {}
    );
    return () => { scanner.clear().catch(() => {}); };
  }, []);

  useEffect(() => {
    if (!serial) return;
    fetch(`/api/items/${serial}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) { setMsg("ไม่พบรายการ: " + serial); setMsgType("error"); setItem(null); }
        else { setItem(d); setStatus(d.status); setLocation(d.location); setMsg(""); }
      })
      .catch(() => { setMsg("โหลดข้อมูลล้มเหลว"); setMsgType("error"); });
  }, [serial]);

  async function handleUpdate() {
    if (!serial) return;
    try {
      const res = await fetch(`/api/items/${serial}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, location }),
      });
      const data = await res.json();
      if (res.ok) { setMsg("อัปเดตสำเร็จ!"); setMsgType("success"); setItem(data); }
      else { setMsg(data.error || "อัปเดตล้มเหลว"); setMsgType("error"); }
    } catch { setMsg("อัปเดตล้มเหลว"); setMsgType("error"); }
  }

  return (
    <div className="space-y-4">
      <style>{`
        #scanner-div { border-radius: 1rem; overflow: hidden; }
        #scanner-div video { border-radius: 1rem; }
        #scanner-div button { color: inherit !important; }
        #scanner-div { background: #0f172a !important; }
        #scanner-div div { color: #cbd5e1 !important; background: #0f172a !important; }
        #scanner-div select { background: #1e293b !important; color: #f1f5f9 !important; border-color: #334155 !important; }
      `}</style>

      {!serial && <div id="scanner-div" ref={scannerRef} />}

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
            <button onClick={handleUpdate}
              className="w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500 transition shadow-lg shadow-emerald-900/20">
              บันทึกการเปลี่ยนแปลง
            </button>
          </div>
        </div>
      )}

      {serial && (
        <button onClick={() => { setSerial(null); setItem(null); setMsg(""); }}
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
