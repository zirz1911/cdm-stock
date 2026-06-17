"use client";

import { toPng } from "html-to-image";

export async function captureElementAsPng(element: HTMLElement): Promise<string> {
  return toPng(element, {
    cacheBust: true,
    backgroundColor: "#ffffff",
    pixelRatio: 2,
  });
}
