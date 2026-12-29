"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import type { BuiltDocument, DocPage, TocEntry } from "@/lib/document";
import type { Preset, Report } from "@/lib/types";

const A4_W = 794;
const A4_H = 1123;

function HeaderAndNumber({ preset, report, page }: { preset: Preset; report: Report; page: DocPage }) {
  const headerText =
    preset.headerText === "college"
      ? report.meta.collegeName
      : preset.headerText === "title"
        ? report.meta.title
        : "";
  const showNumber = page.label;
  const topRight = preset.pageNumberPosition === "top-right";
  const bottomRight = preset.pageNumberPosition === "bottom-right";

  return (
    <>
      {(headerText || (topRight && showNumber)) && page.kind !== "cover" ? (
        <div
          style={{
            position: "absolute",
            left: `${preset.margin.left}in`,
            right: `${preset.margin.right}in`,
            top: "0.42in",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 12,
            fontSize: "9pt",
            fontStyle: "italic",
            color: "#333",
          }}
        >
          <div
            style={{
              flex: 1,
              borderBottom: "0.5pt solid #999",
              paddingBottom: 3,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {headerText ? headerText.toUpperCase() : ""}
          </div>
          {topRight && showNumber ? <div style={{ borderBottom: "0.5pt solid #999", paddingBottom: 3 }}>{showNumber}</div> : null}
        </div>
      ) : null}

      {!topRight && showNumber ? (
        <div
          style={{
            position: "absolute",
            left: `${preset.margin.left}in`,
            right: `${preset.margin.right}in`,
            bottom: "0.4in",
            textAlign: bottomRight ? "right" : "center",
            fontSize: "10pt",
            fontStyle: "italic",
          }}
        >
          {showNumber}
        </div>
      ) : null}
    </>
  );
}

function Cover({ preset, report }: { preset: Preset; report: Report }) {
  const m = report.meta;
  const team = m.teamMembers
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const inner = (
    <div style={{ textAlign: "center", width: "100%" }}>
      <div style={{ fontSize: "16pt", fontWeight: 700, textTransform: "uppercase", lineHeight: 1.35 }}>
        {m.collegeName || "Your College Name"}
      </div>
      {preset.coverLayout === "rule" ? (
        <div style={{ borderBottom: "2pt solid #000", margin: "14px 0 26px" }} />
      ) : (
        <div style={{ height: 22 }} />
      )}
      <div style={{ fontSize: "12pt", fontWeight: 700, letterSpacing: 1 }}>A PROJECT REPORT ON</div>
      <div style={{ fontSize: "18pt", fontWeight: 700, textTransform: "uppercase", margin: "14px 0 18px", lineHeight: 1.3 }}>
        “{m.title || "Your Project Title"}”
      </div>
      <div style={{ fontSize: "12pt", marginBottom: 26, lineHeight: 1.5 }}>
        Submitted in partial fulfilment of the requirements for Semester {m.semester || "___"} of{" "}
        {m.branch || "Your Branch"}
      </div>
      <div style={{ fontSize: "12pt", fontWeight: 700, marginBottom: 8 }}>SUBMITTED BY</div>
      <div style={{ fontSize: "13pt", fontWeight: 700 }}>{m.studentName || "Student Name"}</div>
      <div style={{ fontSize: "12pt", marginBottom: 4 }}>Roll No.: {m.rollNumber || "________"}</div>
      {team.map((member) => (
        <div key={member} style={{ fontSize: "12pt" }}>
          {member}
        </div>
      ))}
      <div style={{ height: 20 }} />
      <div style={{ fontSize: "12pt", fontWeight: 700, marginBottom: 8 }}>UNDER THE GUIDANCE OF</div>
      <div style={{ fontSize: "13pt", fontWeight: 700, marginBottom: 22 }}>{m.guideName || "Guide Name"}</div>
      <div style={{ fontSize: "12pt" }}>Academic Year: {m.academicYear || "20XX-20XX"}</div>
    </div>
  );

  if (preset.coverLayout === "framed") {
    return (
      <div style={{ border: "3pt double #000", padding: "26px 20px", height: "100%", display: "flex", alignItems: "center" }}>
        {inner}
      </div>
    );
  }
  return <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>{inner}</div>;
}

function SignatureRow({
  left,
  right,
  fontSize = 12,
}: {
  left: string[];
  right: string[];
  fontSize?: number;
}) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 24, marginTop: 40 }}>
      <div style={{ fontSize: `${fontSize}pt`, lineHeight: 1.6, textAlign: "left" }}>
        {left.map((line, i) => (
          <div key={`${line}-${i}`} style={{ fontWeight: i === 0 ? 400 : i === 1 ? 700 : 400 }}>
            {line}
          </div>
        ))}
      </div>
      <div style={{ fontSize: `${fontSize}pt`, lineHeight: 1.6, textAlign: "right" }}>
        {right.map((line, i) => (
          <div key={`${line}-${i}`} style={{ fontWeight: i === 2 || i === 1 ? 700 : 400 }}>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
}

function Certificate({ preset, report }: { preset: Preset; report: Report }) {
  const m = report.meta;
  return (
    <div style={{ textAlign: "justify" }}>
      <div style={{ textAlign: "center", fontSize: "16pt", fontWeight: 700, letterSpacing: 2, marginBottom: 30, textDecoration: "underline" }}>
        {preset.certTitle}
      </div>
      <p style={{ fontSize: "12pt", lineHeight: preset.lineSpacing, marginBottom: 20 }}>{preset.certBody(m)}</p>
      <SignatureRow
        left={["____________________", m.guideName || "Project Guide", "Project Guide"]}
        right={["____________________", "Head of Department", `Dept. of ${m.branch || "Branch"}`]}
      />
      <div style={{ marginTop: 48, fontSize: "12pt", lineHeight: 2 }}>
        <div>Date: {report.declarationDate || "____________"}</div>
        {report.place ? <div>Place: {report.place}</div> : null}
        <div>College: {m.collegeName || "____________"}</div>
      </div>
    </div>
  );
}

function Declaration({ preset, report }: { preset: Preset; report: Report }) {
  const m = report.meta;
  return (
    <div>
      <div style={{ textAlign: "center", fontSize: "16pt", fontWeight: 700, letterSpacing: 2, marginBottom: 30, textDecoration: "underline" }}>
        {preset.declTitle}
      </div>
      <p style={{ fontSize: "12pt", lineHeight: preset.lineSpacing, textAlign: "justify", marginBottom: 24 }}>{preset.declBody(m)}</p>
      <SignatureRow
        left={[`Date: ${report.declarationDate || "____________"}`, report.place ? `Place: ${report.place}` : ""]}
        right={["____________________", "Signature of Student", m.studentName || "Student Name", `Roll No.: ${m.rollNumber || "________"}`]}
      />
      <div style={{ marginTop: 60, fontSize: "12pt", lineHeight: 2 }}>
        <div style={{ fontWeight: 700 }}>Certified by:</div>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 24 }}>
          <div>
            <div>____________________</div>
            <div style={{ fontWeight: 700 }}>{m.guideName || "Project Guide"}</div>
            <div>Project Guide</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div>____________________</div>
            <div style={{ fontWeight: 700 }}>Head of Department</div>
            <div>Dept. of {m.branch || "Branch"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function IndexRow({ entry, bold }: { entry: TocEntry; bold?: boolean }) {
  return (
    <div style={{ display: "flex", alignItems: "baseline", gap: 6, fontSize: "12pt", lineHeight: 2, fontWeight: bold ? 700 : 400 }}>
      <span>{entry.title}</span>
      <span style={{ flex: 1, borderBottom: "1px dotted #444", transform: "translateY(-4px)", minWidth: 20 }} />
      <span>{entry.page}</span>
    </div>
  );
}

function IndexPage({ doc, part }: { doc: BuiltDocument; part: "index" | "figures" | "tables" }) {
  const title = part === "index" ? "INDEX" : part === "figures" ? "LIST OF FIGURES" : "LIST OF TABLES";
  const entries = part === "index" ? doc.indexEntries : part === "figures" ? doc.figureEntries : doc.tableEntries;
  return (
    <div>
      <div style={{ textAlign: "center", fontSize: "14pt", fontWeight: 700, letterSpacing: 2, marginBottom: 18 }}>{title}</div>
      {part === "index" ? (
        <div style={{ display: "flex", fontSize: "12pt", fontWeight: 700, borderBottom: "1pt solid #000", paddingBottom: 4, marginBottom: 6 }}>
          <span style={{ flex: 1 }}>Chapter / Section</span>
          <span>Page No.</span>
        </div>
      ) : null}
      {entries.map((entry) => (
        <IndexRow key={`${entry.title}-${entry.page}`} entry={entry} />
      ))}
      {entries.length === 0 ? <div style={{ fontSize: "12pt" }}>None.</div> : null}
    </div>
  );
}

function BodyHeading({ page, preset }: { page: Extract<DocPage, { kind: "body" }>; preset: Preset }) {
  return (
    <div style={{ marginBottom: 18 }}>
      {page.chapterNo !== undefined ? (
        <div style={{ textAlign: "center", fontSize: "14pt", fontWeight: 700, marginBottom: 4 }}>
          CHAPTER {page.chapterNo}
        </div>
      ) : null}
      <div
        style={{
          textAlign: preset.heading.align === "center" ? "center" : "left",
          fontSize: `${preset.heading.fontSize}pt`,
          fontWeight: preset.heading.bold ? 700 : 400,
          textTransform: preset.heading.uppercase ? "uppercase" : "none",
          lineHeight: 1.3,
        }}
      >
        {page.heading}
      </div>
    </div>
  );
}

function PageView({ page, preset, report, doc }: { page: DocPage; preset: Preset; report: Report; doc: BuiltDocument }) {
  const pad = `${preset.margin.top}in ${preset.margin.right}in ${preset.margin.bottom}in ${preset.margin.left}in`;

  return (
    <div
      className="rf-page rf-page-card"
      style={{
        width: A4_W,
        height: A4_H,
        fontFamily: preset.fontFamily,
        fontSize: `${preset.fontSize}pt`,
        lineHeight: preset.lineSpacing,
      }}
    >
      <HeaderAndNumber preset={preset} report={report} page={page} />
      <div className="rf-page-inner rf-content" style={{ padding: pad }}>
        {page.kind === "cover" ? <Cover preset={preset} report={report} /> : null}
        {page.kind === "certificate" ? <Certificate preset={preset} report={report} /> : null}
        {page.kind === "declaration" ? <Declaration preset={preset} report={report} /> : null}
        {page.kind === "index" ? <IndexPage doc={doc} part={page.part} /> : null}
        {page.kind === "front" ? (
          <div>
            {page.first ? (
              <div
                style={{
                  textAlign: preset.heading.align === "center" ? "center" : "left",
                  fontSize: `${preset.heading.fontSize}pt`,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  marginBottom: 16,
                }}
              >
                {page.section.title}
              </div>
            ) : null}
            <div dangerouslySetInnerHTML={{ __html: page.html }} />
          </div>
        ) : null}
        {page.kind === "body" ? (
          <div>
            {page.first ? <BodyHeading page={page} preset={preset} /> : null}
            <div dangerouslySetInnerHTML={{ __html: page.html }} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ReportPages({ report, doc }: { report: Report; doc: BuiltDocument }) {
  if (doc.pages.length === 0) {
    return (
      <div className="rf-page rf-page-card" style={{ width: A4_W, height: A4_H, padding: 48, color: "#64748b" }}>
        Add a chapter to see the preview.
      </div>
    );
  }
  return (
    <>
      {doc.pages.map((page) => (
        <PageView key={page.key} page={page} preset={doc.preset} report={report} doc={doc} />
      ))}
    </>
  );
}

/** Print copy of the report. Hidden on screen, shown when the browser prints. */
export function PrintRoot({ report, doc }: { report: Report; doc: BuiltDocument }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return createPortal(
    <div className="rf-print-root">
      {doc.pages.map((page) => (
        <PageView key={`print-${page.key}`} page={page} preset={doc.preset} report={report} doc={doc} />
      ))}
    </div>,
    document.body,
  );
}
