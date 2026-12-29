"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart3,
  BookOpen,
  Check,
  Download,
  FileText,
  Info,
  Layers,
  Loader2,
  Mail,
  Printer,
  RotateCcw,
  Settings2,
  Sparkles,
} from "lucide-react";

import { ReportPages, PrintRoot } from "@/components/ReportPreview";
import { ChapterList } from "@/components/builder/ChapterList";
import { ChartMaker } from "@/components/builder/ChartMaker";
import { ReferencesEditor } from "@/components/builder/ReferencesEditor";
import { SetupForm } from "@/components/builder/SetupForm";
import { Button } from "@/components/ui/button";
import { buildDocument } from "@/lib/document";
import { exportDocx } from "@/lib/docx-export";
import { getPreset } from "@/lib/presets";
import { loadReport, saveReport } from "@/lib/storage";
import { buildSampleReport } from "@/lib/sample";
import { emptyReport } from "@/lib/templates";
import { readableFileBase } from "@/lib/report-html";
import type { Report, ReportMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

type Tab = "details" | "chapters" | "references" | "chart" | "preview" | "export";

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: "details", label: "Details", icon: Settings2 },
  { id: "chapters", label: "Chapters", icon: Layers },
  { id: "references", label: "References", icon: BookOpen },
  { id: "chart", label: "Chart", icon: BarChart3 },
  { id: "preview", label: "Preview", icon: FileText },
  { id: "export", label: "Export", icon: Download },
];

export function BuilderApp() {
  const [report, setReport] = useState<Report | null>(null);
  const [previewReport, setPreviewReport] = useState<Report | null>(null);
  const [tab, setTab] = useState<Tab>("details");
  const [zoom, setZoom] = useState(0.58);
  const [busy, setBusy] = useState<"docx" | "pdf" | null>(null);
  const [savedAt, setSavedAt] = useState<string>("");
  const [notice, setNotice] = useState<string>("");
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    const loaded = loadReport();
    setReport(loaded);
    setPreviewReport(loaded);
    const width = window.innerWidth;
    setZoom(width < 640 ? 0.42 : width < 1100 ? 0.5 : 0.58);
  }, []);

  useEffect(() => {
    if (!report) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveReport(report);
      setSavedAt(new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }));
    }, 500);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [report]);

  useEffect(() => {
    if (!report) return;
    const timer = window.setTimeout(() => setPreviewReport(report), 350);
    return () => window.clearTimeout(timer);
  }, [report]);

  const built = useMemo(() => {
    if (!previewReport) return null;
    try {
      return buildDocument(previewReport);
    } catch (error) {
      console.error("Could not build the preview", error);
      return null;
    }
  }, [previewReport]);

  const patch = (next: Partial<Report>) => setReport((current) => (current ? { ...current, ...next } : current));

  const setMeta = (key: keyof ReportMeta, value: string) =>
    setReport((current) => (current ? { ...current, meta: { ...current.meta, [key]: value } } : current));

  const fileBase = report ? readableFileBase(report.meta.title, report.meta.rollNumber) : "Project-Report";

  const handleDocx = async () => {
    if (!report) return;
    setBusy("docx");
    setNotice("");
    try {
      await exportDocx(report, fileBase);
      setNotice(`DOCX saved as ${fileBase}.docx`);
    } catch (error) {
      console.error(error);
      setNotice("The DOCX file could not be made. Please try again.");
    } finally {
      setBusy(null);
    }
  };

  const handlePdf = () => {
    if (!report) return;
    setBusy("pdf");
    setNotice("");
    const previous = document.title;
    document.title = fileBase;
    window.setTimeout(() => {
      window.print();
      setBusy(null);
      window.setTimeout(() => {
        document.title = previous;
      }, 2000);
    }, 300);
  };

  if (!report) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" /> Opening your report…
        </div>
      </div>
    );
  }

  const previewNode = built ? (
    <div className="space-y-6">
      <ReportPages report={previewReport ?? report} doc={built} />
    </div>
  ) : (
    <p className="text-sm text-slate-500">Building the preview…</p>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-xs font-bold text-white">
              RF
            </span>
            <span className="text-sm font-semibold text-slate-900">Report Factory</span>
          </Link>
          <span className="hidden text-xs text-slate-400 sm:inline">
            {getPreset(report.preset).shortName} · A4
          </span>
          <div className="ml-auto flex items-center gap-2">
            <span className="hidden items-center gap-1 text-xs text-slate-500 sm:flex">
              {savedAt ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Saved in this browser {savedAt}
                </>
              ) : (
                "Saved in this browser"
              )}
            </span>
            <span className="hidden items-center gap-1 rounded-full border border-slate-200 px-2.5 py-1 text-xs text-slate-500 sm:inline-flex">
              <Info className="h-3.5 w-3.5" /> No login needed
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                if (!confirm("Load the sample report? This replaces what you have in this browser.")) return;
                const sample = buildSampleReport();
                setReport(sample);
                setPreviewReport(sample);
                setNotice("Sample report loaded.");
              }}
            >
              <Sparkles className="h-3.5 w-3.5" /> Sample
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                if (!confirm("Clear the report in this browser and start again?")) return;
                const fresh = emptyReport();
                setReport(fresh);
                setPreviewReport(fresh);
                setNotice("A new empty report is ready.");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> New
            </Button>
          </div>
        </div>
        <div className="mx-auto max-w-[1500px] overflow-x-auto px-2">
          <nav className="flex min-w-max gap-1 pb-2">
            {TABS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                    active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100",
                    item.id === "preview" && "lg:hidden",
                  )}
                >
                  <Icon className="h-4 w-4" /> {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-4 pb-24 pt-5 lg:pb-5">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(420px,46%)]">
          <div className={cn("min-w-0", tab === "preview" && "hidden lg:block")}>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
              {tab === "details" ? (
                <SetupForm
                  report={report}
                  onMetaChange={setMeta}
                  onPresetChange={(preset) => patch({ preset })}
                  onFieldChange={patch}
                />
              ) : null}
              {tab === "chapters" ? <ChapterList report={report} onChange={patch} /> : null}
              {tab === "references" ? <ReferencesEditor report={report} onChange={patch} /> : null}
              {tab === "chart" ? <ChartMaker report={report} onChange={patch} /> : null}
              {tab === "export" ? (
                <ExportPanel
                  report={report}
                  pageCount={built?.pages.length ?? 0}
                  bodyPages={built?.bodyPageCount ?? 0}
                  busy={busy}
                  notice={notice}
                  fileBase={fileBase}
                  onDocx={handleDocx}
                  onPdf={handlePdf}
                />
              ) : null}
            </div>
          </div>

          <div className={cn(tab !== "preview" && "hidden lg:block")}>
            <div className="lg:sticky lg:top-[104px]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Live preview</h2>
                  <p className="text-xs text-slate-500">
                    {built ? `${built.pages.length} pages · body starts at page 1` : "Building…"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={handlePdf} disabled={busy !== null}>
                    {busy === "pdf" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Printer className="h-3.5 w-3.5" />}
                    Print / PDF
                  </Button>
                </div>
              </div>
              <div className="flex items-center gap-2 pb-2 text-xs text-slate-500">
                <span>Zoom</span>
                <input
                  type="range"
                  min={0.3}
                  max={1}
                  step={0.02}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-32"
                  aria-label="Preview zoom"
                />
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <div className="max-h-[calc(100vh-220px)] overflow-auto rounded-xl border border-slate-200 bg-slate-200/60 p-3">
                <div style={{ zoom }} className="mx-auto w-[794px] space-y-6">
                  {previewNode}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-slate-200 bg-white/95 px-3 py-2 backdrop-blur print:hidden lg:hidden">
        <Button variant="outline" className="flex-1" onClick={() => setTab("preview")}>
          <FileText className="h-4 w-4" /> Preview
        </Button>
        <Button className="flex-1" onClick={() => setTab("export")}>
          <Download className="h-4 w-4" /> Make report
        </Button>
      </div>

      <PrintRoot report={previewReport ?? report} doc={built ?? buildDocument(emptyReport())} />
    </div>
  );
}

function ExportPanel({
  report,
  pageCount,
  bodyPages,
  busy,
  notice,
  fileBase,
  onDocx,
  onPdf,
}: {
  report: Report;
  pageCount: number;
  bodyPages: number;
  busy: "docx" | "pdf" | null;
  notice: string;
  fileBase: string;
  onDocx: () => void;
  onPdf: () => void;
}) {
  const mailBody = encodeURIComponent(
    `Hello,\n\nPlease find my project report "${report.meta.title || "Project Report"}" attached.\n\nStudent: ${
      report.meta.studentName || "-"
    }\nRoll No.: ${report.meta.rollNumber || "-"}\nCollege: ${report.meta.collegeName || "-"}\n\nI have attached the DOCX and PDF files made by Report Factory.`,
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Export</h2>
        <p className="text-sm text-slate-500">
          {pageCount} pages in total. {bodyPages} numbered body pages. File name:{" "}
          <span className="font-medium text-slate-700">{fileBase}.docx</span>
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900">Word file (DOCX)</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Real heading styles, section break for page numbers, images and tables inside the file.
          </p>
          <Button className="mt-3 w-full" onClick={onDocx} disabled={busy !== null}>
            {busy === "docx" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
            Download DOCX
          </Button>
        </div>
        <div className="rounded-lg border border-slate-200 p-4">
          <h3 className="text-sm font-semibold text-slate-900">PDF</h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Makes the PDF by printing the preview. In the print window pick “Save as PDF”. Set margins to None.
          </p>
          <Button className="mt-3 w-full" variant="accent" onClick={onPdf} disabled={busy !== null}>
            {busy === "pdf" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
            Print / Save PDF
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 p-4">
        <h3 className="text-sm font-semibold text-slate-900">Send by email</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          On a phone, download the files first, then attach them in your mail app.
        </p>
        <a
          href={`mailto:?subject=${encodeURIComponent(`Project report - ${report.meta.title || "Project Report"}`)}&body=${mailBody}`}
          className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-800 hover:bg-slate-50"
        >
          <Mail className="h-4 w-4" /> Open mail app
        </a>
      </div>

      {notice ? <p className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</p> : null}

      <div className="space-y-2 rounded-lg bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
        <p className="font-semibold text-slate-800">About page numbers in the DOCX</p>
        <p>
          The Word file has two sections. The front matter (certificate, declaration, acknowledgement, abstract, index)
          uses roman numerals i, ii, iii. Chapter 1 starts again at page 1 with normal numbers. The DOCX index shows the
          page numbers that the app laid out here in the preview. Word may move a chapter by a page if your fonts differ,
          so check the numbers before you print. All chapter titles use real Heading 1 styles, so you can insert Word’s
          own table of contents later (References → Table of Contents) and update it.
        </p>
        <p>
          The PDF from the print window matches the preview exactly, because it is the same layout. Front matter keeps
          roman numerals and chapters keep normal numbers.
        </p>
      </div>
    </div>
  );
}
