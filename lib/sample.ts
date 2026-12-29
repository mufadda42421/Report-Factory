"use client";

import { defaultSections, sampleMeta, uid } from "./templates";
import type { Report } from "./types";

/**
 * Draw a simple block diagram with the canvas API.
 * It gives the sample report a real figure without a picture file.
 */
export function makeSampleFigure(): { src: string; w: number; h: number } | null {
  if (typeof document === "undefined") return null;
  const w = 640;
  const h = 280;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#0f172a";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 16px Georgia, serif";
  ctx.textAlign = "center";

  const boxes = [
    { label: "Camera input", sub: "image frame" },
    { label: "Face detection", sub: "find face box" },
    { label: "Face matching", sub: "compare with data" },
    { label: "Attendance record", sub: "mark present" },
  ];
  const boxW = 128;
  const boxH = 78;
  const gap = (w - boxes.length * boxW) / (boxes.length + 1);
  const top = 104;

  boxes.forEach((box, index) => {
    const x = gap + index * (boxW + gap);
    ctx.strokeStyle = "#1e3a8a";
    ctx.lineWidth = 2;
    ctx.strokeRect(x, top, boxW, boxH);
    ctx.fillStyle = "#eef2ff";
    ctx.fillRect(x, top, boxW, boxH);
    ctx.strokeRect(x, top, boxW, boxH);
    ctx.fillStyle = "#0f172a";
    ctx.font = "bold 14px Georgia, serif";
    ctx.fillText(box.label, x + boxW / 2, top + 32);
    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = "#334155";
    ctx.fillText(box.sub, x + boxW / 2, top + 54);

    if (index < boxes.length - 1) {
      const startX = x + boxW + 4;
      const endX = x + boxW + gap - 4;
      const midY = top + boxH / 2;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(startX, midY);
      ctx.lineTo(endX - 8, midY);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(endX - 8, midY - 5);
      ctx.lineTo(endX, midY);
      ctx.lineTo(endX - 8, midY + 5);
      ctx.stroke();
    }
  });

  ctx.fillStyle = "#64748b";
  ctx.font = "italic 13px Georgia, serif";
  ctx.fillText("Sample block diagram. Replace it with your own diagram.", w / 2, h - 24);

  return { src: canvas.toDataURL("image/jpeg", 0.9), w, h };
}

/** The sample report: filled details, one figure and two references. */
export function buildSampleReport(): Report {
  const figure = makeSampleFigure();
  const sections = defaultSections().map((section) => {
    if (section.id === "ch3" && figure) {
      const scale = Math.min(1, 500 / figure.w);
      const width = Math.round(figure.w * scale);
      const height = Math.round(figure.h * scale);
      const html =
        section.html.replace(
          "<p>Add your architecture diagram here with a caption below it.</p>",
          `<div class="rf-figure" data-figure-id="${uid()}" contenteditable="false">` +
            `<img src="${figure.src}" width="${width}" height="${height}" alt="Sample block diagram" />` +
            `<p class="rf-caption" data-kind="figure" data-text="Block diagram of the proposed system">Block diagram of the proposed system</p>` +
            `</div><p>Replace this diagram with your own architecture figure.</p>`,
        ) + "";
      return { ...section, html };
    }
    return section;
  });

  return {
    version: 1,
    meta: sampleMeta(),
    preset: "gtu",
    sections,
    referenceStyle: "ieee",
    declarationDate: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }),
    place: "Ahmedabad",
    references: [
      {
        id: uid(),
        authors: "A. K. Sharma, S. Patel",
        title: "Face recognition based attendance management system",
        year: "2023",
        publisher: "International Journal of Computer Applications, vol. 12, no. 4",
        link: "https://example.com/paper",
        style: "ieee",
      },
      {
        id: uid(),
        authors: "R. Mehta",
        title: "Digital Image Processing for Beginners",
        year: "2022",
        publisher: "Tech Press, Ahmedabad",
        link: "",
        style: "ieee",
      },
    ],
  };
}
