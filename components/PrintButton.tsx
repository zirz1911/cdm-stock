"use client";

import { useReactToPrint } from "react-to-print";
import { useRef } from "react";

interface Props {
  targetId: string;
}

export default function PrintButton({ targetId }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: ref,
  });

  return (
    <>
      <div ref={ref} className="hidden">
        <div id={targetId} />
      </div>
      <button
        onClick={() => {
          const el = document.getElementById(targetId);
          if (el && ref.current) {
            ref.current.innerHTML = el.innerHTML;
            handlePrint();
          }
        }}
        className="rounded-lg bg-zinc-900 text-white px-4 py-2 font-medium hover:bg-zinc-700"
      >
        พิมพ์ฉลาก (เครื่องความร้อน)
      </button>
    </>
  );
}
