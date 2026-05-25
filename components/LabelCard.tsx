"use client";

import { useRef, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import Barcode from "react-barcode";
import { toPng } from "html-to-image";

interface Props {
  serialNumber: string;
  showActions?: boolean;
}

export default function LabelCard({ serialNumber, showActions = true }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8080";
  const url = `${baseUrl}/items/${serialNumber}`;

  const handleSave = useCallback(async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, backgroundColor: "#ffffff", pixelRatio: 2 });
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
        className="inline-flex items-stretch gap-3 sm:gap-4 rounded-xl border-2 border-black bg-white p-3 sm:p-4 w-full"
      >
        <div className="flex flex-col justify-between flex-1 min-w-0 overflow-hidden">
          <div>
            <p className="text-xs sm:text-sm font-bold tracking-wider text-black leading-tight">SERIAL NUMBER</p>
            <p className="text-lg sm:text-xl font-bold text-black tracking-widest mt-1 break-all">{serialNumber}</p>
            <p className="text-xs font-medium text-black mt-1">S/N</p>
          </div>
          <div className="mt-2 overflow-hidden">
            <Barcode
              value={serialNumber}
              format="CODE128"
              width={1.5}
              height={40}
              fontSize={0}
              margin={0}
              background="#ffffff"
              lineColor="#000000"
            />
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
            className="rounded-lg bg-zinc-900 text-white px-4 py-2 font-medium hover:bg-zinc-700 text-sm"
          >
            บันทึกเป็นรูปภาพ (PNG)
          </button>
        </div>
      )}
    </div>
  );
}
