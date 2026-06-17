"use client";

import { useRef, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import Barcode from "react-barcode";
import { captureElementAsPng } from "@/lib/label-export";

interface Props {
  serialNumber: string;
  showActions?: boolean;
}

function getBaseUrl(): string {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8080";
}

export default function LabelCard({ serialNumber, showActions = true }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/items/${serialNumber}`;

  const handleSave = useCallback(async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await captureElementAsPng(cardRef.current);
      const link = document.createElement("a");
      link.download = `${serialNumber}-label.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error(err);
      alert("บันทึกรูปไม่สำเร็จ");
    }
  }, [serialNumber]);

  return (
    <div className="space-y-3 w-full max-w-full sm:max-w-md">
      <div
        ref={cardRef}
        data-label-card="true"
        data-label-serial={serialNumber}
        className="inline-flex items-stretch gap-3 sm:gap-4 rounded-xl border-2 border-slate-900 bg-white p-3 sm:p-4 w-full shadow-lg"
      >
        <div className="flex flex-col justify-between flex-1 min-w-0 overflow-hidden">
          <div>
            <p className="text-xs sm:text-sm font-bold tracking-wider text-slate-900 leading-tight">SERIAL NUMBER</p>
            <p className="text-lg sm:text-xl font-bold text-slate-900 tracking-widest mt-1 break-all">{serialNumber}</p>
            <p className="text-xs font-medium text-slate-500 mt-1">S/N</p>
          </div>
          <div className="mt-2 overflow-hidden">
            <Barcode value={serialNumber} format="CODE128" width={1.5} height={40} fontSize={0} margin={0} background="#ffffff" lineColor="#0f172a" />
          </div>
        </div>

        <div className="flex flex-col items-center justify-center shrink-0">
          <QRCodeSVG value={url} size={80} level="M" className="sm:w-[100px] sm:h-[100px]" />
        </div>
      </div>

      {showActions && (
        <div className="flex gap-2 print:hidden">
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 border border-slate-700 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700 hover:text-white transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 12.75V3m0 0l-3.75 3.75M12 3l3.75 3.75" /></svg>
            บันทึกเป็น PNG
          </button>
        </div>
      )}
    </div>
  );
}
