"use client";

import { useState } from "react";

interface Props {
  items: { serial_number: string; model_name: string }[];
}

export default function PdfExport({ items }: Props) {
  const [generating, setGenerating] = useState(false);

  async function generatePdf() {
    setGenerating(true);
    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8080";
      const [{ default: pdfMake }, { default: pdfFonts }, qrModule] = await Promise.all([
        import("pdfmake/build/pdfmake"),
        import("pdfmake/build/vfs_fonts"),
        import("qrcode"),
      ]);
      (pdfMake as any).vfs = (pdfFonts as any).vfs;

      const body: any[][] = [];
      for (let i = 0; i < items.length; i += 3) {
        const row = [];
        for (let j = 0; j < 3; j++) {
          const item = items[i + j];
          if (item) {
            const url = baseUrl + "/items/" + item.serial_number;
            const qrDataUrl = await (qrModule as any).toDataURL(url, { width: 120, margin: 1 });
            row.push({
              stack: [
                { image: qrDataUrl, width: 80, alignment: "center" },
                { text: item.serial_number, fontSize: 10, alignment: "center", margin: [0, 2, 0, 0] },
                { text: item.model_name, fontSize: 8, alignment: "center", color: "#666666" },
              ],
              margin: [4, 4, 4, 4],
            });
          } else {
            row.push({ text: "", margin: [4, 4, 4, 4] });
          }
        }
        body.push(row);
      }

      const docDefinition: any = {
        pageSize: "A4",
        pageMargins: [20, 20, 20, 20],
        content: [
          {
            table: {
              widths: ["*", "*", "*"],
              body,
            },
            layout: {
              hLineWidth: () => 0.5,
              vLineWidth: () => 0.5,
              hLineColor: () => "#000000",
              vLineColor: () => "#000000",
            },
          },
        ],
      };

      pdfMake.createPdf(docDefinition).download("cdm-labels.pdf");
    } catch (e) {
      console.error(e);
      alert("สร้าง PDF ไม่สำเร็จ");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <button
      onClick={generatePdf}
      disabled={generating}
      className="rounded-lg border border-zinc-300 bg-white px-4 py-2 font-medium hover:bg-zinc-50 disabled:opacity-50"
    >
      {generating ? "กำลังสร้าง PDF..." : "ส่งออก PDF (A4)"}
    </button>
  );
}
