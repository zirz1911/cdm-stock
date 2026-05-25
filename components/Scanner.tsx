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
    const scanner = new Html5QrcodeScanner(
      "scanner-div",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );
    scanner.render(
      (decodedText) => {
        setSerial(extractSerial(decodedText));
        scanner.clear().catch(() => {});
      },
      () => {}
    );
    return () => {
      scanner.clear().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!serial) return;
    fetch(`/api/items/${serial}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) {
          setMsg("ไม่พบรายการ: " + serial);
          setMsgType("error");
          setItem(null);
        } else {
          setItem(d);
          setStatus(d.status);
          setLocation(d.location);
          setMsg("");
        }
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
      if (res.ok) {
        setMsg("อัปเดตสำเร็จ!");
        setMsgType("success");
        setItem(data);
      } else {
        setMsg(data.error || "อัปเดตล้มเหลว");
        setMsgType("error");
      }
    } catch {
      setMsg("อัปเดตล้มเหลว");
      setMsgType("error");
    }
  }

  const msgClass = msgType === "success"
    ? "text-green-600 dark:text-green-400"
    : "text-red-600 dark:text-red-400";

  return (
    <div className="space-y-4 text-foreground">
      <style>{
        `
        #scanner-div { border-radius: 0.75rem; overflow: hidden; }
        #scanner-div video { border-radius: 0.75rem; }
        #scanner-div button { color: inherit !important; }
        @media (prefers-color-scheme: dark) {
          #scanner-div { background: #18181b !important; }
          #scanner-div div { color: #ffffff !important; background: #18181b !important; }
          #scanner-div select { background: #18181b !important; color: #ffffff !important; border-color: #3f3f46 !important; }
        }
        `
      }</style>
      {!serial && <div id="scanner-div" ref={scannerRef} />}
      {msg && <p className={msgClass}>{msg}</p>}
      {item && (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-4 space-y-3">
          <p className="font-mono font-bold">{item.serial_number}</p>
          <p>รุ่น: {item.model_name}</p>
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
          <button onClick={handleUpdate} className="w-full rounded-lg bg-emerald-600 text-white py-2 font-medium hover:bg-emerald-700">บันทึกการเปลี่ยนแปลง</button>
        </div>
      )}
      {serial && (
        <button onClick={() => { setSerial(null); setItem(null); setMsg(""); }} className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-800 dark:bg-zinc-800 text-white py-2 font-medium hover:bg-zinc-700 dark:hover:bg-zinc-700">สแกนใหม่</button>
      )}
    </div>
  );
}
