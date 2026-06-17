"use client";

import { useEffect, useState } from "react";
import LabelCard from "@/components/LabelCard";
import PrintButton from "@/components/PrintButton";
import PdfExport from "@/components/PdfExport";
import AdminGuard from "@/components/AdminGuard";
import { captureElementAsPng } from "@/lib/label-export";

type PrintItem = {
  serial_number: string;
  model_name: string;
  status: string;
};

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
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border ${cls}`}>{status.replace("_", " ")}</span>;
}

function PrintContent() {
  const [items, setItems] = useState<PrintItem[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [labelImages, setLabelImages] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/items").then((r) => r.json()).then((d) => setItems(Array.isArray(d) ? d : []));
  }, []);

  function toggle(serial: string) {
    const next = new Set(selected);
    if (next.has(serial)) next.delete(serial);
    else next.add(serial);
    setSelected(next);
  }

  const selectedItems = items.filter((i) => selected.has(i.serial_number));

  useEffect(() => {
    async function buildLabelImages() {
      if (selectedItems.length === 0) {
        setLabelImages({});
        return;
      }

      await new Promise((resolve) => window.requestAnimationFrame(() => resolve(undefined)));

      const container = document.getElementById("pdf-export-area");
      if (!container) return;

      const nodes = Array.from(container.querySelectorAll<HTMLElement>('[data-label-card="true"]'));
      const entries = await Promise.all(
        nodes.map(async (node) => {
          const serial = node.dataset.labelSerial;
          if (!serial) return null;
          const dataUrl = await captureElementAsPng(node);
          return [serial, dataUrl] as const;
        }),
      );

      setLabelImages(Object.fromEntries(entries.filter((entry): entry is readonly [string, string] => Boolean(entry))));
    }

    void buildLabelImages();
  }, [selectedItems]);

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">พิมพ์ฉลาก / ส่งออก PDF</h1>
        <p className="text-slate-400 text-sm mt-0.5">เลือกอุปกรณ์เพื่อสร้างฉลากหรือส่งออก PDF</p>
      </div>

      <div className="rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/80">
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider w-12"></th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Serial</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">รุ่น</th>
                <th className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {items.map((item) => (
                <tr key={item.serial_number} className="hover:bg-slate-800/40 transition">
                  <td className="px-5 py-4">
                    <label className="inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={selected.has(item.serial_number)} onChange={() => toggle(item.serial_number)}
                        className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-blue-600 focus:ring-blue-500/30 focus:ring-2"
                      />
                    </label>
                  </td>
                  <td className="px-5 py-4 font-mono text-sm text-slate-200">{item.serial_number}</td>
                  <td className="px-5 py-4 text-slate-300">{item.model_name}</td>
                  <td className="px-5 py-4">{statusBadge(item.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedItems.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 rounded-full bg-rose-500" />
            <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">ตัวอย่างฉลาก ({selectedItems.length} รายการ)</h2>
          </div>
          <div id="print-area" className="flex flex-wrap gap-4">
            {selectedItems.map((item) => (
              <LabelCard key={item.serial_number} serialNumber={item.serial_number} showActions={false} />
            ))}
          </div>
          <div
            id="pdf-export-area"
            aria-hidden="true"
            className="fixed left-[-10000px] top-0 z-[-1] flex flex-col gap-4 pointer-events-none"
          >
            {selectedItems.map((item) => (
              <LabelCard key={`pdf-${item.serial_number}`} serialNumber={item.serial_number} showActions={false} />
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <PrintButton targetId="print-area" />
            <PdfExport items={selectedItems} images={labelImages} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function PrintPage() {
  return (
    <AdminGuard>
      <PrintContent />
    </AdminGuard>
  );
}
