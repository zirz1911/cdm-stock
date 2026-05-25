"use client";

import dynamic from "next/dynamic";
import Link from "next/link";

const Scanner = dynamic(() => import("@/components/Scanner"), { ssr: false });

export default function ScanPage() {
  return (
    <div className="max-w-xl mx-auto p-4 sm:p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/" className="rounded-lg border border-zinc-700 bg-zinc-800 text-white px-3 py-2 text-sm font-medium hover:bg-zinc-700 shrink-0">← หน้าแรก</Link>
        <h1 className="text-xl sm:text-2xl font-bold">สแกน QR Code</h1>
      </div>
      <Scanner />
    </div>
  );
}
