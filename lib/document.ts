"use client";

import { A4, getPreset } from "./presets";
import { formatReference } from "./citations";
import { paginateHtml } from "./paginate";
import { numberContent, plainText } from "./report-html";
import { chapterNumber } from "./templates";
import type { Preset, Report, ReportSection } from "./types";

export type TocEntry = { title: string; page: string; level?: number };

export type DocPage =
  | { key: string; kind: "cover"; label: "" }
  | { key: string; kind: "certificate"; label: string }
  | { key: string; kind: "declaration"; label: string }
  | { key: string; kind: "front"; label: string; section: ReportSection; html: string; first: boolean }
  | { key: string; kind: "index"; label: string; part: "index" | "figures" | "tables" }
  | {
      key: string;
      kind: "body";
      label: string;
      section: ReportSection;
      html: string;
      first: boolean;
      chapterNo?: number;
      heading: string;
    };

export type BuiltDocument = {
  preset: Preset;
  pages: DocPage[];
  indexEntries: TocEntry[];
  figureEntries: TocEntry[];
  tableEntries: TocEntry[];
  /** First body page number for each section id. */
  sectionStartPage: Record<string, number>;
  bodyPageCount: number;
  frontPageCount: number;
  figures: { label: string; text: string; page: number }[];
  tables: { label: string; text: string; page: number }[];
};

const ROMAN = [
  ["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x"],
  ["", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx"],
  ["", "xxi", "xxii", "xxiii", "xxiv", "xxv", "xxvi", "xxvii", "xxviii", "xxix", "xxx"],
];

export function roman(n: number): string {
  if (n <= 0) return "";
  const map: [number, string][] = [
    [1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"],
    [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"],
  ];
  let value = n;
  let out = "";
  for (const [num, sym] of map) {
    while (value >= num) {
      out += sym;
      value -= num;
    }
  }
  return out;
}

/** Content box size in CSS pixels at 96 dpi. */
export function contentBox(preset: Preset) {
  return {
    widthPx: Math.round((A4.widthIn - preset.margin.left - preset.margin.right) * 96),
    heightPx: Math.round((A4.heightIn - preset.margin.top - preset.margin.bottom) * 96),
  };
}

export function chapterHeading(section: ReportSection, no: number): string {
  return `CHAPTER ${no}`;
}

export function referencesHtml(report: Report): string {
  if (report.references.length === 0) {
    return "<p>No references added yet. Add them in the References tab of the builder.</p>";
  }
  const items = report.references
    .map((entry, i) => `<p class="rf-ref">${formatReference(entry, i, report.referenceStyle)}</p>`)
    .join("");
  return items;
}

export function buildDocument(report: Report): BuiltDocument {
  const preset = getPreset(report.preset);
  const box = contentBox(preset);
  const flowOptions = {
    contentWidthPx: box.widthPx,
    contentHeightPx: box.heightPx,
    className: "rf-content",
    fontFamily: preset.fontFamily,
    fontSizePt: preset.fontSize,
    lineHeight: preset.lineSpacing,
  };

  const chapterSections = report.sections.filter((s) => s.type === "chapter");
  const numbered: Record<string, { html: string; figures: { label: string; text: string }[]; tables: { label: string; text: string }[] }> = {};

  chapterSections.forEach((section, index) => {
    const result = numberContent(section.html, index + 1);
    numbered[section.id] = { html: result.html, figures: result.figures, tables: result.tables };
  });

  // ---- Body pages (arabic numbers, start at 1) ----
  const bodyPages: DocPage[] = [];
  const sectionStartPage: Record<string, number> = {};
  const figures: BuiltDocument["figures"] = [];
  const tables: BuiltDocument["tables"] = [];
  let bodyNo = 0;

  for (const section of report.sections) {
    if (["cover", "certificate", "declaration", "acknowledgement", "abstract", "index"].includes(section.type)) {
      continue;
    }
    if (section.type === "references") {
      bodyNo += 1;
      sectionStartPage[section.id] = bodyNo;
      const html = referencesHtml(report);
      bodyPages.push({
        key: `${section.id}-0`,
        kind: "body",
        label: String(bodyNo),
        section,
        html,
        first: true,
        heading: section.title || "References",
      });
      continue;
    }

    if (section.type === "chapter") {
      const no = chapterNumber(report.sections, section.id);
      const content = numbered[section.id] ?? { html: section.html, figures: [], tables: [] };
      const chunks = paginateHtml(content.html, flowOptions);
      const pages = chunks.length > 0 ? chunks : [""];
      pages.forEach((chunk, i) => {
        bodyNo += 1;
        if (i === 0) sectionStartPage[section.id] = bodyNo;
        bodyPages.push({
          key: `${section.id}-${i}`,
          kind: "body",
          label: String(bodyNo),
          section,
          html: chunk,
          first: i === 0,
          chapterNo: no,
          heading: section.title || "Untitled Chapter",
        });
      });
      content.figures.forEach((f) => figures.push({ ...f, page: sectionStartPage[section.id] ?? bodyNo }));
      content.tables.forEach((t) => tables.push({ ...t, page: sectionStartPage[section.id] ?? bodyNo }));
      continue;
    }

    // Appendix: free flowing, no figure numbering prefix.
    const chunks = paginateHtml(section.html, flowOptions);
    const pages = chunks.length > 0 ? chunks : [""];
    pages.forEach((chunk, i) => {
      bodyNo += 1;
      if (i === 0) sectionStartPage[section.id] = bodyNo;
      bodyPages.push({
        key: `${section.id}-${i}`,
        kind: "body",
        label: String(bodyNo),
        section,
        html: chunk,
        first: i === 0,
        heading: section.title || "Appendix",
      });
    });
  }

  // ---- Front matter (roman numbers, cover has no number) ----
  const frontPages: DocPage[] = [];
  const frontStartPage: Record<string, string> = {};
  let romanNo = 0;
  let coverSeen = false;

  for (const section of report.sections) {
    if (section.type === "cover") {
      coverSeen = true;
      frontPages.push({ key: "cover", kind: "cover", label: "" });
      continue;
    }
    if (section.type === "certificate") {
      romanNo += 1;
      frontPages.push({ key: "certificate", kind: "certificate", label: roman(romanNo) });
      continue;
    }
    if (section.type === "declaration") {
      romanNo += 1;
      frontPages.push({ key: "declaration", kind: "declaration", label: roman(romanNo) });
      continue;
    }
    if (section.type === "index") {
      const parts: ("index" | "figures" | "tables")[] = ["index"];
      if (figures.length > 0) parts.push("figures");
      if (tables.length > 0) parts.push("tables");
      parts.forEach((part, i) => {
        romanNo += 1;
        frontPages.push({ key: `index-${part}`, kind: "index", label: roman(romanNo), part });
      });
      continue;
    }
    if (section.type === "acknowledgement" || section.type === "abstract") {
      const chunks = paginateHtml(section.html, { ...flowOptions, contentHeightPx: box.heightPx - 40 });
      const pages = chunks.length > 0 ? chunks : [""];
      pages.forEach((chunk, i) => {
        romanNo += 1;
        if (i === 0) frontStartPage[section.id] = roman(romanNo);
        frontPages.push({
          key: `${section.id}-${i}`,
          kind: "front",
          label: roman(romanNo),
          section,
          html: chunk,
          first: i === 0,
        });
      });
    }
  }

  // Index entries
  const indexEntries: TocEntry[] = [];
  for (const section of report.sections) {
    if (["cover", "certificate", "declaration", "index"].includes(section.type)) continue;
    const heading = section.title || "Untitled";
    if (section.type === "chapter") {
      const no = chapterNumber(report.sections, section.id);
      indexEntries.push({ title: `Chapter ${no}: ${heading}`, page: String(sectionStartPage[section.id] ?? 1) });
    } else if (section.type === "acknowledgement" || section.type === "abstract") {
      indexEntries.push({ title: heading, page: frontStartPage[section.id] ?? "" });
    } else {
      indexEntries.push({ title: heading, page: String(sectionStartPage[section.id] ?? 1) });
    }
  }

  const figureEntries: TocEntry[] = figures.map((f) => ({ title: `${f.label}: ${f.text}`, page: String(f.page) }));
  const tableEntries: TocEntry[] = tables.map((t) => ({ title: `${t.label}: ${t.text}`, page: String(t.page) }));

  const pages: DocPage[] = [];
  let frontEmitted = false;
  let bodyEmitted = false;
  for (const section of report.sections) {
    if (["cover", "certificate", "declaration", "acknowledgement", "abstract", "index"].includes(section.type)) {
      if (!frontEmitted) {
        pages.push(...frontPages);
        frontEmitted = true;
      }
    } else if (!bodyEmitted) {
      pages.push(...bodyPages);
      bodyEmitted = true;
    }
  }
  if (!frontEmitted) pages.push(...frontPages);
  if (!bodyEmitted) pages.push(...bodyPages);

  // Cover should stay first even if the student moved things around oddly.
  pages.sort((a, b) => (a.kind === "cover" ? -1 : 0) - (b.kind === "cover" ? -1 : 0));

  return {
    preset,
    pages,
    indexEntries,
    figureEntries,
    tableEntries,
    sectionStartPage,
    bodyPageCount: bodyNo,
    frontPageCount: romanNo,
    figures,
    tables,
  };
}

export function reportIsEmpty(report: Report): boolean {
  return !report.meta.title.trim() && !report.meta.studentName.trim();
}

export function tocTitleFor(section: ReportSection, report: Report): string {
  if (section.type === "chapter") {
    return `${section.title}`;
  }
  return section.title || "Untitled";
}

export function htmlHasText(html: string): boolean {
  return plainText(html).length > 0;
}
