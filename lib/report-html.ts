"use client";

export type CaptionEntry = { number: string; text: string; page?: number };

export type NumberedResult = {
  html: string;
  figures: { label: string; text: string }[];
  tables: { label: string; text: string }[];
};

/** Parse an HTML string into a detached document body. Browser only. */
export function parseBody(html: string): HTMLElement {
  if (typeof window === "undefined") return document.createElement("div");
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  return doc.body;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function plainText(html: string): string {
  const body = parseBody(html);
  return (body.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function isHtmlEmpty(html: string): boolean {
  return plainText(html).length === 0 && !/<(img|table|figure|hr)/i.test(html);
}

/**
 * Fill in "Figure 1.1" and "Table 2.3" captions and collect the lists.
 * Caption source text is kept in data-text so renumbering is stable.
 */
export function numberContent(
  html: string,
  chapterNo: number,
  startFig = 1,
  startTab = 1,
): NumberedResult & { nextFig: number; nextTab: number } {
  const body = parseBody(html);
  const figures: { label: string; text: string }[] = [];
  const tables: { label: string; text: string }[] = [];
  let fig = startFig;
  let tab = startTab;

  body.querySelectorAll<HTMLElement>(".rf-caption").forEach((cap) => {
    const kind = cap.dataset.kind === "table" ? "table" : "figure";
    const raw = (cap.dataset.text ?? cap.textContent ?? "").trim() || "Untitled";
    cap.dataset.text = raw;
    if (kind === "table") {
      const label = `Table ${chapterNo}.${tab}`;
      tab += 1;
      cap.textContent = `${label}: ${raw}`;
      tables.push({ label, text: raw });
    } else {
      const label = `Figure ${chapterNo}.${fig}`;
      fig += 1;
      cap.textContent = `${label}: ${raw}`;
      figures.push({ label, text: raw });
    }
  });

  return {
    html: body.innerHTML,
    figures,
    tables,
    nextFig: fig,
    nextTab: tab,
  };
}

/** Number captions in a chapter list: figures and tables count per chapter. */
export function numberOfChapters(
  chapters: { id: string; html: string }[],
): Record<string, NumberedResult> {
  const out: Record<string, NumberedResult> = {};
  chapters.forEach((chapter, index) => {
    const result = numberContent(chapter.html, index + 1);
    out[chapter.id] = { html: result.html, figures: result.figures, tables: result.tables };
  });
  return out;
}

export function readableFileBase(title: string, roll: string): string {
  const clean = (value: string) => value.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const parts = [clean(title) || "Project-Report"];
  if (clean(roll)) parts.push(clean(roll));
  return parts.join("_");
}
