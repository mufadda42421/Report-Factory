"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatReference } from "@/lib/citations";
import { uid } from "@/lib/templates";
import type { Report, ReferenceEntry, ReferenceStyle } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ReferencesEditor({
  report,
  onChange,
}: {
  report: Report;
  onChange: (patch: Partial<Report>) => void;
}) {
  const setReferences = (references: ReferenceEntry[]) => onChange({ references });

  const updateEntry = (id: string, patch: Partial<ReferenceEntry>) => {
    setReferences(report.references.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= report.references.length) return;
    const next = [...report.references];
    [next[index], next[target]] = [next[target], next[index]];
    setReferences(next);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">References</h2>
          <p className="text-sm text-slate-500">Type your entries. The formatter arranges them in a fixed style.</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Style</span>
          <div className="flex rounded-md border border-slate-200 p-0.5">
            {(["ieee", "apa"] as ReferenceStyle[]).map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => onChange({ referenceStyle: style })}
                className={cn(
                  "rounded px-2.5 py-1 text-xs font-medium uppercase",
                  report.referenceStyle === style ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100",
                )}
              >
                {style}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {report.references.map((entry, index) => (
          <div key={entry.id} className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">Reference {index + 1}</span>
              <div className="flex items-center">
                <button
                  type="button"
                  aria-label="Move up"
                  onClick={() => move(index, -1)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  onClick={() => move(index, 1)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Delete reference"
                  onClick={() => setReferences(report.references.filter((r) => r.id !== entry.id))}
                  className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <Input
                value={entry.authors}
                placeholder="Authors: A. Kumar, S. Patel"
                onChange={(e) => updateEntry(entry.id, { authors: e.target.value })}
              />
              <Input
                value={entry.year}
                placeholder="Year: 2024"
                onChange={(e) => updateEntry(entry.id, { year: e.target.value })}
              />
              <Input
                className="sm:col-span-2"
                value={entry.title}
                placeholder="Title of the paper or book"
                onChange={(e) => updateEntry(entry.id, { title: e.target.value })}
              />
              <Input
                value={entry.publisher}
                placeholder="Publisher or journal"
                onChange={(e) => updateEntry(entry.id, { publisher: e.target.value })}
              />
              <Input
                value={entry.link}
                placeholder="Link (optional)"
                onChange={(e) => updateEntry(entry.id, { link: e.target.value })}
              />
            </div>
            <p className="mt-2 rounded bg-slate-50 px-2 py-1.5 text-xs leading-relaxed text-slate-700">
              {formatReference(entry, index, report.referenceStyle)}
            </p>
          </div>
        ))}
      </div>

      <Button
        variant="outline"
        onClick={() =>
          setReferences([
            ...report.references,
            { id: uid(), authors: "", title: "", year: "", publisher: "", link: "", style: "ieee" },
          ])
        }
      >
        <Plus className="h-4 w-4" /> Add reference
      </Button>

      <p className="text-xs text-slate-500">
        The formatter only arranges the fields you type. It does not look anything up and it does not write text for you.
      </p>
    </div>
  );
}
