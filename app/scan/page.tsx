"use client";

import dynamic from "next/dynamic";
import AdminGuard from "@/components/AdminGuard";

const Scanner = dynamic(() => import("@/components/Scanner"), { ssr: false });

export default function ScanPage() {
  return (
    <AdminGuard>
      <div className="max-w-lg mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">สแกน QR Code</h1>
          <p className="text-slate-400 text-sm mt-0.5">สแกนฉลากเพื่อดูรายละเอียดและอัปเดตสถานะ</p>
        </div>
        <Scanner />
      </div>
    </AdminGuard>
  );
}
