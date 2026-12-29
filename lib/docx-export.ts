"use client";

import {
  AlignmentType,
  BorderStyle,
  Document,
  Footer,
  Header,
  HeadingLevel,
  ImageRun,
  LeaderType,
  LevelFormat,
  NumberFormat,
  Packer,
  PageBreak,
  PageNumber,
  Paragraph,
  SectionType,
  ShadingType,
  TabStopType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  UnderlineType,
  VerticalAlign,
  WidthType,
  convertInchesToTwip,
} from "docx";

import { buildDocument, type BuiltDocument, type TocEntry } from "./document";
import { formatReference } from "./citations";
import { parseBody } from "./report-html";
import { chapterNumber } from "./templates";
import type { Preset, Report } from "./types";

/* ------------------------------- helpers ------------------------------- */

const FONT_CODE = "Courier New";
const NO_BORDER = {
  top: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  bottom: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  left: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  right: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
  insideVertical: { style: BorderStyle.NONE, size: 0, color: "FFFFFF" },
};
const GRID_BORDER = {
  top: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
  left: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
  right: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
  insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
};

type Fmt = { bold?: boolean; italics?: boolean; underline?: boolean; code?: boolean };

type Ctx = {
  preset: Preset;
  lineSpacing: number; // 240 = single
  contentWidthTwip: number;
  contentWidthPx: number;
  bodySize: number; // half-points
  olInstance: number;
};

function line(lineSpacing: number) {
  return Math.round(lineSpacing * 240);
}

function textRun(text: string, fmt: Fmt, ctx: Ctx): TextRun {
  return new TextRun({
    text,
    bold: fmt.bold,
    italics: fmt.italics,
    underline: fmt.underline ? { type: UnderlineType.SINGLE } : undefined,
    font: fmt.code ? FONT_CODE : undefined,
    size: fmt.code ? Math.max(18, ctx.bodySize - 4) : undefined,
  });
}

/** Convert inline DOM nodes (strong, em, br, text...) into TextRuns. */
function inlineRuns(node: Node, fmt: Fmt, ctx: Ctx, inherited: { bold?: boolean; italics?: boolean } = {}): TextRun[] {
  const runs: TextRun[] = [];
  const base: Fmt = {
    bold: inherited.bold ? true : fmt.bold,
    italics: inherited.italics ? true : fmt.italics,
    underline: fmt.underline,
    code: fmt.code,
  };
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const text = child.textContent ?? "";
      if (text.length > 0) runs.push(textRun(text, base, ctx));
      return;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) return;
    const el = child as HTMLElement;
    const tag = el.tagName.toLowerCase();
    if (tag === "br") {
      runs.push(new TextRun({ break: 1 }));
      return;
    }
    if (tag === "img") return;
    const nextFmt: Fmt = { ...base };
    if (tag === "strong" || tag === "b") nextFmt.bold = true;
    if (tag === "em" || tag === "i") nextFmt.italics = true;
    if (tag === "u") nextFmt.underline = true;
    if (tag === "code") nextFmt.code = true;
    if (tag === "sup" || tag === "sub") {
      // Keep the text, superscript/subscript flags are not always rendered the same in Word.
      nextFmt.italics = base.italics;
    }
    runs.push(...inlineRuns(el, nextFmt, ctx, nextFmt));
  });
  return runs;
}

function imageRunFromElement(img: HTMLImageElement, ctx: Ctx): ImageRun | null {
  const src = img.getAttribute("src") ?? "";
  if (!src.startsWith("data:image/")) return null;
  const mime = src.slice(5, src.indexOf(";")).toLowerCase();
  let type: "png" | "jpg" = "png";
  if (mime.includes("jpeg") || mime.includes("jpg")) type = "jpg";
  else if (mime.includes("png")) type = "png";
  else return null;

  let width = parseFloat(img.getAttribute("width") ?? img.dataset.w ?? "0");
  let height = parseFloat(img.getAttribute("height") ?? img.dataset.h ?? "0");
  if (!width) width = 480;
  if (!height) height = 300;
  const maxW = Math.min(ctx.contentWidthPx, 560);
  if (width > maxW) {
    height = Math.round((height * maxW) / width);
    width = maxW;
  }
  try {
    return new ImageRun({
      type,
      data: src,
      transformation: { width: Math.round(width), height: Math.round(height) },
    });
  } catch {
    return null;
  }
}

function htmlTableToDocx(table: HTMLTableElement, ctx: Ctx): Table {
  const rows = Array.from(table.querySelectorAll("tr"));
  const colCount = Math.max(1, ...rows.map((r) => r.querySelectorAll("th,td").length));
  const cellWidthPct = Math.floor(100 / colCount);
  const docxRows = rows.map((tr, rowIndex) => {
    const cells = Array.from(tr.querySelectorAll("th,td")) as HTMLElement[];
    const isHeader = cells.length > 0 && cells.every((c) => c.tagName.toLowerCase() === "th");
    return new TableRow({
      tableHeader: isHeader || rowIndex === 0,
      children: cells.map((cell) => {
        const paragraphs: Paragraph[] = [];
        const blocks = Array.from(cell.childNodes);
        const hasBlock = blocks.some((n) => n.nodeType === 1 && /^(P|DIV|UL|OL)$/i.test((n as HTMLElement).tagName));
        if (hasBlock) {
          blocks.forEach((n) => {
            if (n.nodeType === 1 && /^(P|DIV)$/i.test((n as HTMLElement).tagName)) {
              const el = n as HTMLElement;
              paragraphs.push(
                new Paragraph({
                  spacing: { line: 260, after: 40 },
                  children: inlineRuns(el, { bold: isHeader }, ctx),
                }),
              );
            } else if (n.nodeType === 3 && (n.textContent ?? "").trim()) {
              paragraphs.push(
                new Paragraph({ spacing: { line: 260, after: 40 }, children: inlineRuns(n, { bold: isHeader }, ctx) }),
              );
            }
          });
        }
        if (paragraphs.length === 0) {
          paragraphs.push(
            new Paragraph({ spacing: { line: 260, after: 40 }, children: inlineRuns(cell, { bold: isHeader }, ctx) }),
          );
        }
        return new TableCell({
          width: { size: cellWidthPct, type: WidthType.PERCENTAGE },
          verticalAlign: VerticalAlign.CENTER,
          children: paragraphs,
        });
      }),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: GRID_BORDER,
    rows: docxRows,
  });
}

function captionParagraph(text: string, preset: Preset): Paragraph {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 80, after: 200, line: 260 },
    children: [new TextRun({ text, italics: true, size: Math.max(18, preset.fontSize * 2 - 2) })],
  });
}

/** Convert one section's stored HTML into docx block elements. */
function htmlToDocx(html: string, ctx: Ctx): (Paragraph | Table)[] {
  const out: (Paragraph | Table)[] = [];
  const body = parseBody(html);
  const ls = line(ctx.preset.lineSpacing);

  const pushParagraphs = (el: HTMLElement, opts: { bold?: boolean } = {}) => {
    const runs = inlineRuns(el, { bold: opts.bold }, ctx);
    if (runs.length === 0) return;
    out.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { line: ls, after: 120 },
        children: runs,
      }),
    );
  };

  Array.from(body.children).forEach((child) => {
    const el = child as HTMLElement;
    const tag = el.tagName.toLowerCase();
    const cls = el.className || "";

    if (tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      const level =
        tag === "h1" ? HeadingLevel.HEADING_1 : tag === "h2" ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
      const runs = inlineRuns(el, {}, ctx);
      out.push(
        new Paragraph({
          heading: level,
          spacing: { before: 240, after: 120, line: 276 },
          children: runs.length > 0 ? runs : [new TextRun({ text: " " })],
        }),
      );
      return;
    }

    if (tag === "p") {
      if (cls.includes("rf-caption")) return;
      if (cls.includes("rf-ref")) {
        const runs = inlineRuns(el, {}, ctx);
        if (runs.length === 0) return;
        out.push(
          new Paragraph({
            alignment: AlignmentType.LEFT,
            spacing: { line: ls, after: 120 },
            indent: { left: 567, hanging: 567 },
            children: runs,
          }),
        );
        return;
      }
      pushParagraphs(el);
      return;
    }

    if (tag === "ul" || tag === "ol") {
      const items = Array.from(el.children).filter((c) => c.tagName.toLowerCase() === "li") as HTMLElement[];
      const instance = ctx.olInstance++;
      items.forEach((li) => {
        const nested = Array.from(li.children).filter((c) => /^(UL|OL)$/i.test((c as HTMLElement).tagName)) as HTMLElement[];
        // Clone without nested lists for the item text.
        const clone = li.cloneNode(true) as HTMLElement;
        clone.querySelectorAll("ul,ol").forEach((n) => n.remove());
        const runs = inlineRuns(clone, {}, ctx);
        out.push(
          new Paragraph({
            spacing: { line: ls, after: 60 },
            ...(tag === "ol"
              ? { numbering: { reference: "rf-numbered", level: 0, instance } }
              : { bullet: { level: 0 } }),
            children: runs.length > 0 ? runs : [new TextRun({ text: " " })],
          }),
        );
        nested.forEach((sub) => {
          const subItems = Array.from(sub.children).filter((c) => c.tagName.toLowerCase() === "li") as HTMLElement[];
          subItems.forEach((subLi) => {
            const subRuns = inlineRuns(subLi, {}, ctx);
            out.push(
              new Paragraph({
                spacing: { line: ls, after: 60 },
                ...(sub.tagName.toLowerCase() === "ol"
                  ? { numbering: { reference: "rf-numbered", level: 1, instance } }
                  : { bullet: { level: 1 } }),
                children: subRuns.length > 0 ? subRuns : [new TextRun({ text: " " })],
              }),
            );
          });
        });
      });
      return;
    }

    if (tag === "pre") {
      const text = el.textContent ?? "";
      text.split(/\r?\n/).forEach((lineText, i, arr) => {
        out.push(
          new Paragraph({
            spacing: { line: 240, after: i === arr.length - 1 ? 160 : 0, before: i === 0 ? 80 : 0 },
            shading: { type: ShadingType.CLEAR, fill: "F2F2F2", color: "auto" },
            indent: { left: 240 },
            children: [new TextRun({ text: lineText || " ", font: FONT_CODE, size: Math.max(16, ctx.bodySize - 4) })],
          }),
        );
      });
      return;
    }

    if (tag === "blockquote") {
      const runs = inlineRuns(el, { italics: true }, ctx);
      if (runs.length === 0) return;
      out.push(
        new Paragraph({
          spacing: { line: ls, after: 120 },
          indent: { left: 567, right: 567 },
          children: runs,
        }),
      );
      return;
    }

    if (tag === "hr") {
      out.push(
        new Paragraph({
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000", space: 1 } },
          spacing: { after: 160 },
          children: [],
        }),
      );
      return;
    }

    if (tag === "div" && cls.includes("rf-figure")) {
      const img = el.querySelector("img");
      const cap = el.querySelector(".rf-caption") as HTMLElement | null;
      const run = img ? imageRunFromElement(img as HTMLImageElement, ctx) : null;
      if (run) {
        out.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 160, after: 40 },
            children: [run],
          }),
        );
      }
      const capText = (cap?.textContent ?? "").trim();
      if (capText) out.push(captionParagraph(capText, ctx.preset));
      return;
    }

    if (tag === "div" && cls.includes("rf-table")) {
      const table = el.querySelector("table");
      const cap = el.querySelector(".rf-caption") as HTMLElement | null;
      if (table) {
        out.push(new Paragraph({ spacing: { before: 120, after: 0 }, children: [] }));
        out.push(htmlTableToDocx(table as HTMLTableElement, ctx));
      }
      const capText = (cap?.textContent ?? "").trim();
      if (capText) out.push(captionParagraph(capText, ctx.preset));
      out.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
      return;
    }

    if (tag === "table") {
      out.push(htmlTableToDocx(el as HTMLTableElement, ctx));
      out.push(new Paragraph({ spacing: { after: 80 }, children: [] }));
      return;
    }

    if (tag === "img") {
      const run = imageRunFromElement(el as HTMLImageElement, ctx);
      if (run) {
        out.push(
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 }, children: [run] }),
        );
      }
      return;
    }

    if (tag === "figure") {
      const img = el.querySelector("img");
      const run = img ? imageRunFromElement(img as HTMLImageElement, ctx) : null;
      if (run) {
        out.push(
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 120 }, children: [run] }),
        );
      }
      return;
    }

    // Fallback: keep the text.
    const text = (el.textContent ?? "").trim();
    if (text) {
      out.push(
        new Paragraph({ spacing: { line: ls, after: 120 }, children: [new TextRun({ text })] }),
      );
    }
  });

  return out;
}

/* ------------------------------ page parts ------------------------------ */

const center = (text: string, opts: { bold?: boolean; size?: number; caps?: boolean; spacing?: number; italics?: boolean } = {}) =>
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: opts.spacing ?? 120, line: 276 },
    children: [
      new TextRun({
        text: opts.caps ? text.toUpperCase() : text,
        bold: opts.bold,
        italics: opts.italics,
        size: opts.size,
      }),
    ],
  });

function coverParas(report: Report, preset: Preset): (Paragraph | Table)[] {
  const m = report.meta;
  const title = m.title || "Project Report Title";
  const college = m.collegeName || "College Name";
  const branch = m.branch || "Branch";
  const team = m.teamMembers
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const paras: Paragraph[] = [];
  paras.push(center(college, { bold: true, size: 32, caps: true, spacing: 200 }));
  if (preset.coverLayout === "rule") {
    paras.push(
      new Paragraph({
        border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: "000000", space: 4 } },
        spacing: { after: 300 },
        children: [],
      }),
    );
  }
  paras.push(center("A PROJECT REPORT ON", { bold: true, size: 24, spacing: 200 }));
  paras.push(center(`"${title}"`, { bold: true, size: 36, caps: true, spacing: 240 }));
  paras.push(
    center(`Submitted in partial fulfilment of the requirements for Semester ${m.semester || "___"} of ${branch}`, {
      size: 24,
      spacing: 320,
    }),
  );
  paras.push(center("SUBMITTED BY", { bold: true, size: 24, spacing: 120 }));
  paras.push(center(m.studentName || "Student Name", { bold: true, size: 26, spacing: 60 }));
  paras.push(center(`Roll No.: ${m.rollNumber || "________"}`, { size: 24, spacing: 60 }));
  if (team.length > 0) {
    team.forEach((member) => paras.push(center(member, { size: 24, spacing: 60 })));
  }
  paras.push(center("UNDER THE GUIDANCE OF", { bold: true, size: 24, spacing: 120 }));
  paras.push(center(m.guideName || "Guide Name", { bold: true, size: 26, spacing: 200 }));
  paras.push(center(`Academic Year: ${m.academicYear || "20XX-20XX"}`, { size: 24, spacing: 200 }));

  if (preset.coverLayout === "framed") {
    return [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: GRID_BORDER,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                margins: { top: 400, bottom: 400, left: 300, right: 300 },
                children: paras,
              }),
            ],
          }),
        ],
      }),
    ];
  }
  return paras;
}

function signatureTable(left: string[], right: string[], ctx: Ctx): Table {
  const cell = (lines: string[], align: (typeof AlignmentType)[keyof typeof AlignmentType]) =>
    new TableCell({
      width: { size: 50, type: WidthType.PERCENTAGE },
      borders: NO_BORDER,
      children: lines.map(
        (text, i) =>
          new Paragraph({
            alignment: align,
            spacing: { line: 276, after: 40, before: i === 0 ? 0 : 0 },
            children: [new TextRun({ text, bold: i === 0, size: i === 0 ? ctx.bodySize : ctx.bodySize })],
          }),
      ),
    });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: NO_BORDER,
    rows: [
      new TableRow({
        children: [cell(left, AlignmentType.LEFT), cell(right, AlignmentType.RIGHT)],
      }),
    ],
  });
}

function certificateParas(report: Report, preset: Preset, ctx: Ctx): (Paragraph | Table)[] {
  const m = report.meta;
  const out: (Paragraph | Table)[] = [];
  out.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 300, line: 276 },
      children: [new TextRun({ text: preset.certTitle, bold: true, size: 32, underline: { type: UnderlineType.SINGLE } })],
    }),
  );
  out.push(
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: line(preset.lineSpacing), after: 240 },
      children: [new TextRun({ text: preset.certBody(m), size: ctx.bodySize })],
    }),
  );
  out.push(new Paragraph({ spacing: { after: 600 }, children: [] }));
  out.push(
    signatureTable(
      ["____________________", m.guideName || "Project Guide", "Project Guide"],
      ["____________________", `Head of Department`, m.branch ? `Dept. of ${m.branch}` : "HOD"],
      ctx,
    ),
  );
  out.push(new Paragraph({ spacing: { before: 240, after: 120 }, children: [] }));
  out.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { line: 276, after: 60 },
      children: [
        new TextRun({ text: `Date: ${report.declarationDate || "____________"}`, size: ctx.bodySize }),
        new TextRun({ text: report.place ? `          Place: ${report.place}` : "", size: ctx.bodySize }),
      ],
    }),
  );
  out.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { line: 276, after: 60 },
      children: [
        new TextRun({ text: `College: ${m.collegeName || "____________"}`, size: ctx.bodySize }),
      ],
    }),
  );
  return out;
}

function declarationParas(report: Report, preset: Preset, ctx: Ctx): (Paragraph | Table)[] {
  const m = report.meta;
  const out: (Paragraph | Table)[] = [];
  out.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 300, line: 276 },
      children: [new TextRun({ text: preset.declTitle, bold: true, size: 32, underline: { type: UnderlineType.SINGLE } })],
    }),
  );
  out.push(
    new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: line(preset.lineSpacing), after: 300 },
      children: [new TextRun({ text: preset.declBody(m), size: ctx.bodySize })],
    }),
  );
  out.push(new Paragraph({ spacing: { after: 400 }, children: [] }));
  out.push(
    signatureTable(
      [`Date: ${report.declarationDate || "____________"}`, report.place ? `Place: ${report.place}` : ""],
      [
        "____________________",
        `Signature of Student`,
        m.studentName || "Student Name",
        `Roll No.: ${m.rollNumber || "________"}`,
      ],
      ctx,
    ),
  );
  out.push(new Paragraph({ spacing: { before: 300, after: 80 }, children: [] }));
  out.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { line: 276, after: 40 },
      children: [new TextRun({ text: "Certified by:", bold: true, size: ctx.bodySize })],
    }),
  );
  out.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { line: 276, after: 40 },
      children: [new TextRun({ text: `____________________          ____________________`, size: ctx.bodySize })],
    }),
  );
  out.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { line: 276, after: 40 },
      children: [
        new TextRun({
          text: `${(m.guideName || "Project Guide").padEnd(16, " ")}        Head of Department`,
          size: ctx.bodySize,
        }),
      ],
    }),
  );
  return out;
}

function tocRows(entries: TocEntry[], ctx: Ctx, bold = false): Paragraph[] {
  return entries.map(
    (entry) =>
      new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: ctx.contentWidthTwip, leader: LeaderType.DOT }],
        spacing: { line: 320, after: 40 },
        children: [
          new TextRun({ text: entry.title, size: ctx.bodySize, bold }),
          new TextRun({ text: `\t${entry.page}`, size: ctx.bodySize, bold }),
        ],
      }),
  );
}

function indexParas(doc: BuiltDocument, part: "index" | "figures" | "tables", ctx: Ctx): (Paragraph | Table)[] {
  const out: (Paragraph | Table)[] = [];
  const heading =
    part === "index" ? "INDEX" : part === "figures" ? "LIST OF FIGURES" : "LIST OF TABLES";
  out.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { after: 300, line: 276 },
      children: [new TextRun({ text: heading, bold: true, size: 32 })],
    }),
  );
  if (part === "index") {
    out.push(
      new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: ctx.contentWidthTwip }],
        spacing: { after: 80, line: 300 },
        children: [
          new TextRun({ text: "Chapter / Section", bold: true, size: ctx.bodySize }),
          new TextRun({ text: "\tPage No.", bold: true, size: ctx.bodySize }),
        ],
      }),
    );
    out.push(...tocRows(doc.indexEntries, ctx));
  } else if (part === "figures") {
    out.push(...tocRows(doc.figureEntries, ctx));
  } else {
    out.push(...tocRows(doc.tableEntries, ctx));
  }
  if (out.length <= 1) {
    out.push(new Paragraph({ children: [new TextRun({ text: "None." })] }));
  }
  return out;
}

/* ------------------------------ main export ------------------------------ */

export async function buildDocxBlob(report: Report): Promise<{ blob: Blob; doc: BuiltDocument }> {
  const doc = buildDocument(report);
  const preset = doc.preset;
  const m = report.meta;

  const contentWidthTwip = Math.round((8.27 - preset.margin.left - preset.margin.right) * 1440);
  const contentWidthPx = Math.round((contentWidthTwip / 1440) * 96);
  const ctx: Ctx = {
    preset,
    lineSpacing: preset.lineSpacing,
    contentWidthTwip,
    contentWidthPx,
    bodySize: preset.fontSize * 2,
    olInstance: 1,
  };

  /* ---- front matter children ---- */
  const frontChildren: (Paragraph | Table)[] = [];
  let first = true;

  for (const page of doc.pages) {
    if (page.kind === "cover") {
      if (!first) frontChildren.push(new Paragraph({ children: [new PageBreak()] }));
      frontChildren.push(...coverParas(report, preset));
    } else if (page.kind === "certificate") {
      if (!first) frontChildren.push(new Paragraph({ children: [new PageBreak()] }));
      frontChildren.push(...certificateParas(report, preset, ctx));
    } else if (page.kind === "declaration") {
      if (!first) frontChildren.push(new Paragraph({ children: [new PageBreak()] }));
      frontChildren.push(...declarationParas(report, preset, ctx));
    } else if (page.kind === "front") {
      if (!first) frontChildren.push(new Paragraph({ children: [new PageBreak()] }));
      if (page.first) {
        frontChildren.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            alignment: preset.heading.align === "center" ? AlignmentType.CENTER : AlignmentType.LEFT,
            spacing: { after: 240, line: 276 },
            children: [new TextRun({ text: (page.section.title || "").toUpperCase(), bold: true })],
          }),
        );
      }
      frontChildren.push(...htmlToDocx(page.html, ctx));
    } else if (page.kind === "index") {
      if (!first) frontChildren.push(new Paragraph({ children: [new PageBreak()] }));
      frontChildren.push(...indexParas(doc, page.part, ctx));
    }
    first = false;
  }

  /* ---- body children ---- */
  const bodyChildren: (Paragraph | Table)[] = [];
  let bodyFirst = true;
  for (const page of doc.pages) {
    if (page.kind !== "body") continue;
    if (!bodyFirst) bodyChildren.push(new Paragraph({ children: [new PageBreak()] }));
    bodyFirst = false;

    if (page.first) {
      if (page.chapterNo !== undefined) {
        bodyChildren.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60, line: 276 },
            children: [new TextRun({ text: `CHAPTER ${page.chapterNo}`, bold: true, size: 28 })],
          }),
        );
        bodyChildren.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 240, line: 276 },
            children: [new TextRun({ text: page.heading.toUpperCase(), bold: true })],
          }),
        );
      } else {
        bodyChildren.push(
          new Paragraph({
            heading: HeadingLevel.HEADING_1,
            alignment:
              preset.heading.align === "center" ? AlignmentType.CENTER : AlignmentType.LEFT,
            spacing: { after: 240, line: 276 },
            children: [new TextRun({ text: page.heading.toUpperCase(), bold: true })],
          }),
        );
      }
    }
    bodyChildren.push(...htmlToDocx(page.html, ctx));
  }
  if (bodyChildren.length === 0) {
    bodyChildren.push(new Paragraph({ children: [new TextRun({ text: "Add a chapter to start." })] }));
  }

  /* ---- headers, footers ---- */
  const headerText =
    preset.headerText === "college" ? m.collegeName : preset.headerText === "title" ? m.title : "";
  const pageNoRun = new TextRun({ children: [PageNumber.CURRENT], size: 20, italics: true });
  const pageNoPara = (align: (typeof AlignmentType)[keyof typeof AlignmentType]) =>
    new Paragraph({ alignment: align, spacing: { line: 240 }, children: [pageNoRun] });

  const headerParagraphs: Paragraph[] = [];
  if (preset.pageNumberPosition === "top-right") {
    headerParagraphs.push(pageNoPara(AlignmentType.RIGHT));
  }
  if (headerText) {
    headerParagraphs.push(
      new Paragraph({
        alignment: preset.pageNumberPosition === "top-right" ? AlignmentType.LEFT : AlignmentType.RIGHT,
        spacing: { line: 240 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "808080", space: 2 } },
        children: [new TextRun({ text: headerText.toUpperCase(), size: 18, italics: true, color: "444444" })],
      }),
    );
  }
  const headerNone = new Header({ children: [] });
  const header = new Header({ children: headerParagraphs.length > 0 ? headerParagraphs : [new Paragraph({ children: [] })] });

  const footerAlign =
    preset.pageNumberPosition === "bottom-right"
      ? AlignmentType.RIGHT
      : preset.pageNumberPosition === "bottom-center"
        ? AlignmentType.CENTER
        : AlignmentType.LEFT;
  const footer = new Footer({ children: [pageNoPara(footerAlign)] });
  const footerNone = new Footer({ children: [new Paragraph({ children: [] })] });

  const margins = {
    top: convertInchesToTwip(preset.margin.top),
    right: convertInchesToTwip(preset.margin.right),
    bottom: convertInchesToTwip(preset.margin.bottom),
    left: convertInchesToTwip(preset.margin.left),
  };
  const pageSize = { width: 11906, height: 16838 };

  /* ---- styles ---- */
  const heading1Align = preset.heading.align === "center" ? AlignmentType.CENTER : AlignmentType.LEFT;
  const document = new Document({
    creator: m.studentName || "Report Factory",
    title: m.title || "Project Report",
    description: "Project report made with Report Factory",
    styles: {
      default: {
        document: {
          run: { font: preset.fontFamily, size: ctx.bodySize, color: "000000" },
          paragraph: { spacing: { line: line(preset.lineSpacing), after: 120 } },
        },
      },
      paragraphStyles: [
        {
          id: "Heading1",
          name: "Heading 1",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: {
            font: preset.heading.fontFamily,
            size: preset.heading.fontSize * 2,
            bold: preset.heading.bold,
            color: "000000",
          },
          paragraph: {
            alignment: heading1Align,
            spacing: { before: 240, after: 240, line: 300 },
            outlineLevel: 0,
          },
        },
        {
          id: "Heading2",
          name: "Heading 2",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: preset.heading.fontFamily, size: 26, bold: true, color: "000000" },
          paragraph: { spacing: { before: 240, after: 120, line: 300 }, outlineLevel: 1 },
        },
        {
          id: "Heading3",
          name: "Heading 3",
          basedOn: "Normal",
          next: "Normal",
          quickFormat: true,
          run: { font: preset.heading.fontFamily, size: 24, bold: true, italics: true, color: "000000" },
          paragraph: { spacing: { before: 180, after: 100, line: 300 }, outlineLevel: 2 },
        },
      ],
    },
    numbering: {
      config: [
        {
          reference: "rf-numbered",
          levels: [
            {
              level: 0,
              format: LevelFormat.DECIMAL,
              text: "%1.",
              alignment: AlignmentType.START,
              style: { paragraph: { indent: { left: 567, hanging: 300 } } },
            },
            {
              level: 1,
              format: LevelFormat.LOWER_LETTER,
              text: "%2)",
              alignment: AlignmentType.START,
              style: { paragraph: { indent: { left: 1134, hanging: 300 } } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            size: pageSize,
            margin: margins,
            pageNumbers: { start: 1, formatType: NumberFormat.UPPER_ROMAN },
          },
          titlePage: true,
        },
        headers: { first: headerNone, default: header },
        footers: { first: footerNone, default: footer },
        children: frontChildren,
      },
      {
        properties: {
          type: SectionType.NEXT_PAGE,
          page: {
            size: pageSize,
            margin: margins,
            pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
          },
        },
        headers: { default: header },
        footers: { default: footer },
        children: bodyChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(document);
  return { blob, doc };
}

/** One click DOCX download. File name is title and roll number. */
export async function exportDocx(report: Report, fileBase: string): Promise<void> {
  const { blob } = await buildDocxBlob(report);
  downloadBlob(blob, `${fileBase}.docx`);
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function formatRefFor(report: Report, index: number): string {
  return formatReference(report.references[index], index, report.referenceStyle);
}

export function sectionNumber(report: Report, id: string): number {
  return chapterNumber(report.sections, id);
}

export type { Ctx };
export { inlineRuns, textRun };
