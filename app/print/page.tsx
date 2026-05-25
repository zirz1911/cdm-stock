"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LabelCard from "@/components/LabelCard";
import PrintButton from "@/components/PrintButton";
import PdfExport from "@/components/PdfExport";

export default function PrintPage() {
  const [items, setItems] = useState<any[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());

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

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-6 text-foreground">
      <div className="flex items-center gap-3">
        <Link href="/" className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:hover:bg-zinc-700 shrink-0">← หน้าแรก</Link>
        <h1 className="text-xl sm:text-2xl font-bold">พิมพ์ฉลาก / ส่งออก PDF</h1>
      </div>

      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto">
        <table className="w-full text-sm min-w-[480px]">
          <thead className="bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white">
            <tr>
              <th className="px-3 sm:px-4 py-2 text-left">เลือก</th>
              <th className="px-3 sm:px-4 py-2 text-left">Serial</th>
              <th className="px-3 sm:px-4 py-2 text-left">รุ่น</th>
              <th className="px-3 sm:px-4 py-2 text-left">สถานะ</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {items.map((item) => (
              <tr key={item.serial_number} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                <td className="px-3 sm:px-4 py-2">
                  <input type="checkbox" checked={selected.has(item.serial_number)} onChange={() => toggle(item.serial_number)} />
                </td>
                <td className="px-3 sm:px-4 py-2 font-mono">{item.serial_number}</td>
                <td className="px-3 sm:px-4 py-2">{item.model_name}</td>
                <td className="px-3 sm:px-4 py-2">{item.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedItems.length > 0 && (
        <div className="space-y-4">
          <div id="print-area" className="flex flex-wrap gap-4">
            {selectedItems.map((item) => (
              <LabelCard key={item.serial_number} serialNumber={item.serial_number} showActions={false} />
            ))}
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <PrintButton targetId="print-area" />
            <PdfExport items={selectedItems} />
          </div>
        </div>
      )}
    </div>
  );
}
