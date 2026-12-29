"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Download, FilePlus2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { chapterNumber, uid } from "@/lib/templates";
import type { Report } from "@/lib/types";
import { cn } from "@/lib/utils";

type ChartType = "bar" | "line" | "pie";
type Row = { id: string; label: string; value: string };

const DEFAULT_ROWS: Row[] = [
  { id: "r1", label: "Module A", value: "82" },
  { id: "r2", label: "Module B", value: "91" },
  { id: "r3", label: "Module C", value: "76" },
  { id: "r4", label: "Module D", value: "88" },
];

const PALETTE = ["#1e3a8a", "#0e7490", "#15803d", "#b45309", "#7c2d12", "#6d28d9", "#be123c", "#334155"];

export function ChartMaker({ report, onChange }: { report: Report; onChange: (patch: Partial<Report>) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<{ destroy: () => void; toBase64Image: () => string } | null>(null);
  const [rows, setRows] = useState<Row[]>(DEFAULT_ROWS);
  const [chartType, setChartType] = useState<ChartType>("bar");
  const [title, setTitle] = useState("Performance comparison");
  const [chapterId, setChapterId] = useState(report.sections.find((s) => s.type === "chapter")?.id ?? "");
  const [caption, setCaption] = useState("Chart of results");
  const [pasted, setPasted] = useState("");

  const chapters = report.sections.filter((s) => s.type === "chapter" || s.type === "appendix");

  useEffect(() => {
    let cancelled = false;

    const draw = async () => {
      const { Chart, registerables } = await import("chart.js");
      if (cancelled) return;
      Chart.register(...registerables);
      const canvas = canvasRef.current;
      if (!canvas) return;
      chartRef.current?.destroy();
      const data = rows.map((r) => Number(r.value) || 0);
      const labels = rows.map((r) => r.label || "Item");
      const chart = new Chart(canvas, {
        type: chartType,
        data: {
          labels,
          datasets: [
            {
              label: title || "Value",
              data,
              backgroundColor: chartType === "line" ? "rgba(30,58,138,0.55)" : PALETTE.slice(0, labels.length),
              borderColor: chartType === "line" ? "#1e3a8a" : PALETTE.slice(0, labels.length),
              borderWidth: chartType === "line" ? 2 : 1,
              fill: false,
            },
          ],
        },
        options: {
          animation: false,
          responsive: false,
          devicePixelRatio: 2,
          plugins: {
            legend: { display: chartType === "pie", position: "bottom" },
            title: { display: Boolean(title), text: title, font: { size: 16, family: "Times New Roman" } },
          },
          scales:
            chartType === "pie"
              ? undefined
              : {
                  y: { beginAtZero: true, grid: { color: "#e5e7eb" } },
                  x: { grid: { display: false } },
                },
        },
      });
      chartRef.current = chart as unknown as { destroy: () => void; toBase64Image: () => string };
    };

    void draw();
    return () => {
      cancelled = true;
    };
  }, [rows, chartType, title]);

  useEffect(() => {
    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
  }, []);

  const parsePasted = () => {
    const lines = pasted
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const parsed: Row[] = [];
    lines.forEach((line) => {
      const parts = line.split(/\t|,|;/).map((p) => p.trim());
      if (parts.length >= 2) {
        parsed.push({ id: uid(), label: parts[0], value: parts[1].replace(/[^0-9.\-]/g, "") });
      }
    });
    if (parsed.length > 0) {
      setRows(parsed);
      setPasted("");
    } else {
      alert("No rows found. Use one row per line, like: Module A, 82");
    }
  };

  const insertIntoChapter = () => {
    const chart = chartRef.current;
    const target = report.sections.find((s) => s.id === chapterId);
    if (!chart || !target) {
      alert("Pick a chapter first.");
      return;
    }
    const src = chart.toBase64Image();
    const width = 520;
    const height = 300;
    const cap = (caption.trim() || "Chart").replace(/"/g, "&quot;");
    const figure =
      `<div class="rf-figure" data-figure-id="${uid()}" contenteditable="false">` +
      `<img src="${src}" width="${width}" height="${height}" alt="${cap}" />` +
      `<p class="rf-caption" data-kind="figure" data-text="${cap}">${cap}</p></div>`;
    onChange({
      sections: report.sections.map((s) => (s.id === target.id ? { ...s, html: `${s.html}${figure}` } : s)),
    });
  };

  const downloadPng = () => {
    const chart = chartRef.current;
    if (!chart) return;
    const link = document.createElement("a");
    link.href = chart.toBase64Image();
    link.download = `${(title || "chart").replace(/[^a-zA-Z0-9]+/g, "-").toLowerCase()}.png`;
    link.click();
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Chart maker</h2>
        <p className="text-sm text-slate-500">
          Type your numbers below. Pick a chart type. The chart becomes a numbered figure in the chapter you choose.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="chart-title">Chart title</Label>
          <Input id="chart-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-600">Type</span>
            <div className="flex rounded-md border border-slate-200 p-0.5">
              {(["bar", "line", "pie"] as ChartType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setChartType(type)}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium capitalize",
                    chartType === type ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100",
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="chart-paste">Paste a table of numbers (optional)</Label>
          <textarea
            id="chart-paste"
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            placeholder={"Module A, 82\nModule B, 91"}
            className="h-20 w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <Button size="sm" variant="outline" onClick={parsePasted}>
            Load rows
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-2">Label</th>
              <th className="px-3 py-2">Value</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-slate-100">
                <td className="px-2 py-1">
                  <Input
                    value={row.label}
                    onChange={(e) =>
                      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, label: e.target.value } : r)))
                    }
                    className="h-9 border-slate-200"
                  />
                </td>
                <td className="px-2 py-1">
                  <Input
                    value={row.value}
                    inputMode="decimal"
                    onChange={(e) =>
                      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, value: e.target.value } : r)))
                    }
                    className="h-9 w-28 border-slate-200"
                  />
                </td>
                <td className="px-2 py-1 text-right">
                  <button
                    type="button"
                    aria-label="Remove row"
                    onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                    className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-slate-100 p-2">
          <Button size="sm" variant="ghost" onClick={() => setRows((prev) => [...prev, { id: uid(), label: "", value: "" }])}>
            <Plus className="h-3.5 w-3.5" /> Add row
          </Button>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <canvas ref={canvasRef} width={800} height={460} className="mx-auto max-w-full" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="chart-caption">Figure caption</Label>
          <Input id="chart-caption" value={caption} onChange={(e) => setCaption(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="chart-chapter">Insert into</Label>
          <Select id="chart-chapter" value={chapterId} onChange={(e) => setChapterId(e.target.value)}>
            {chapters.map((chapter) => (
              <option key={chapter.id} value={chapter.id}>
                {chapter.type === "chapter"
                  ? `Chapter ${chapterNumber(report.sections, chapter.id)}: ${chapter.title}`
                  : chapter.title}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={insertIntoChapter}>
          <FilePlus2 className="h-4 w-4" /> Insert into chapter
        </Button>
        <Button variant="outline" onClick={downloadPng}>
          <Download className="h-4 w-4" /> Download PNG
        </Button>
      </div>
    </div>
  );
}
