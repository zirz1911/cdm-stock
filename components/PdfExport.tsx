"use client";

import { useState } from "react";

interface Props {
  items: { serial_number: string; model_name: string }[];
  images: Record<string, string>;
}

async function getImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => reject(new Error("Failed to load captured label image"));
    image.src = dataUrl;
  });
}

export default function PdfExport({ items, images }: Props) {
  const [generating, setGenerating] = useState(false);

  async function generatePdf() {
    setGenerating(true);
    try {
      const labelImages = items
        .map((item) => images[item.serial_number])
        .filter((image): image is string => Boolean(image));

      if (labelImages.length === 0) {
        throw new Error("No label images captured");
      }
      if (labelImages.length < items.length) {
        throw new Error("Captured labels count is less than selected items");
      }

      const [{ jsPDF }, firstImageSize] = await Promise.all([
        import("jspdf"),
        getImageDimensions(labelImages[0]),
      ]);

      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const marginX = 10;
      const marginY = 10;
      const gapX = 4;
      const gapY = 4;
      const colsPerRow = 3;
      const cellWidth = (pageWidth - marginX * 2 - gapX * (colsPerRow - 1)) / colsPerRow;
      const aspectRatio = firstImageSize.height / firstImageSize.width;
      const cellHeight = cellWidth * aspectRatio;
      const rowsPerPage = Math.max(1, Math.floor((pageHeight - marginY * 2 + gapY) / (cellHeight + gapY)));
      const itemsPerPage = colsPerRow * rowsPerPage;

      for (let index = 0; index < labelImages.length; index++) {
        if (index > 0 && index % itemsPerPage === 0) {
          pdf.addPage();
        }

        const pageIndex = index % itemsPerPage;
        const col = pageIndex % colsPerRow;
        const row = Math.floor(pageIndex / colsPerRow);
        const x = marginX + col * (cellWidth + gapX);
        const y = marginY + row * (cellHeight + gapY);

        pdf.addImage(labelImages[index], "PNG", x, y, cellWidth, cellHeight, undefined, "FAST");
      }

      pdf.save("cdm-labels.pdf");
    } catch (e) {
      console.error(e);
      alert("เธชเธฃเนเธฒเธ PDF เนเธกเนเธชเธณเน€เธฃเนเธ");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <button
      onClick={generatePdf}
      disabled={generating}
      className="rounded-lg bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-500 disabled:opacity-50 transition"
    >
      {generating ? "เธเธณเธฅเธฑเธเธชเธฃเนเธฒเธ PDF..." : "เธชเนเธเธญเธญเธ PDF (A4)"}
    </button>
  );
}
