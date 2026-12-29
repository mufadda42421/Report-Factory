"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2, Lock } from "lucide-react";

import { RichTextEditor } from "@/components/builder/RichTextEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AUTO_SECTIONS, SECTION_LABELS, uid } from "@/lib/templates";
import type { Report, ReportSection, SectionType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { chapterNumber } from "@/lib/templates";

const ADDABLE: { type: SectionType; title: string }[] = [
  { type: "chapter", title: "New Chapter" },
  { type: "appendix", title: "Appendix B" },
];

export function ChapterList({
  report,
  onChange,
}: {
  report: Report;
  onChange: (patch: Partial<Report>) => void;
}) {
  const [selectedId, setSelectedId] = useState<string>(report.sections.find((s) => s.type === "acknowledgement")?.id ?? report.sections[0]?.id ?? "");
  const selected = report.sections.find((s) => s.id === selectedId) ?? report.sections[0];

  const update = (sections: ReportSection[]) => onChange({ sections });

  const move = (index: number, direction: -1 | 1) => {
    const next = [...report.sections];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    // The cover page always stays first.
    if (next[target].type === "cover" || next[index].type === "cover") return;
    [next[index], next[target]] = [next[target], next[index]];
    update(next);
  };

  const remove = (section: ReportSection) => {
    if (AUTO_SECTIONS.includes(section.type)) return;
    if (!confirm(`Delete "${section.title}"? The text in it will be lost.`)) return;
    update(report.sections.filter((s) => s.id !== section.id));
  };

  const rename = (section: ReportSection, title: string) => {
    update(report.sections.map((s) => (s.id === section.id ? { ...s, title } : s)));
  };

  const setHtml = (section: ReportSection, html: string) => {
    update(report.sections.map((s) => (s.id === section.id ? { ...s, html } : s)));
  };

  const add = (type: SectionType) => {
    const section: ReportSection = {
      id: uid(),
      type,
      title: type === "chapter" ? `Chapter ${report.sections.filter((s) => s.type === "chapter").length + 1}` : "Appendix B",
      html: "<p>Write your content here.</p>",
    };
    const refsIndex = report.sections.findIndex((s) => s.type === "references");
    const next = [...report.sections];
    if (type === "chapter" && refsIndex >= 0) next.splice(refsIndex, 0, section);
    else next.push(section);
    update(next);
    setSelectedId(section.id);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[280px,1fr]">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Sections</h2>
          <span className="text-xs text-slate-500">{report.sections.length}</span>
        </div>
        <div className="space-y-1.5">
          {report.sections.map((section, index) => {
            const locked = AUTO_SECTIONS.includes(section.type);
            const active = section.id === selected?.id;
            const label =
              section.type === "chapter"
                ? `Chapter ${chapterNumber(report.sections, section.id)}`
                : SECTION_LABELS[section.type];
            return (
              <div
                key={section.id}
                className={cn(
                  "group flex items-center gap-1 rounded-md border px-2 py-1.5",
                  active ? "border-slate-900 bg-slate-50" : "border-slate-200 bg-white",
                )}
              >
                <button
                  type="button"
                  className="min-w-0 flex-1 text-left"
                  onClick={() => setSelectedId(section.id)}
                >
                  <div className="flex items-center gap-1 text-[11px] uppercase tracking-wide text-slate-400">
                    {label}
                    {locked ? <Lock className="h-2.5 w-2.5" /> : null}
                  </div>
                  <div className="truncate text-sm text-slate-800">{section.title}</div>
                </button>
                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    aria-label="Move up"
                    onClick={() => move(index, -1)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Move down"
                    onClick={() => move(index, 1)}
                    className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  {!locked ? (
                    <button
                      type="button"
                      aria-label="Delete"
                      onClick={() => remove(section)}
                      className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          {ADDABLE.map((item) => (
            <Button key={item.type} size="sm" variant="outline" onClick={() => add(item.type)}>
              <Plus className="h-3.5 w-3.5" /> {item.title}
            </Button>
          ))}
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        {selected ? (
          <>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700" htmlFor="section-title">
                Section title
              </label>
              <Input
                id="section-title"
                value={selected.title}
                disabled={selected.type === "cover"}
                onChange={(e) => rename(selected, e.target.value)}
              />
              {selected.type === "chapter" ? (
                <p className="text-xs text-slate-500">
                  The word “CHAPTER {chapterNumber(report.sections, selected.id)}” is added on the page for you. Write the
                  title in the box above. Number your sub headings yourself, like 1.1 Overview.
                </p>
              ) : null}
            </div>

            {AUTO_SECTIONS.includes(selected.type) ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                {selected.type === "cover"
                  ? "The cover page is built from the report details and the preset you picked. It updates by itself."
                  : selected.type === "certificate"
                    ? "The certificate page uses the wording of your preset, your guide name and the HOD signature line. It updates by itself."
                    : selected.type === "declaration"
                      ? "The declaration page uses the wording of your preset and the declaration date. It updates by itself."
                      : "The index, the list of figures and the list of tables build themselves. Page numbers come from the layout in the preview."}
              </div>
            ) : selected.type === "references" ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
                The references list is built from the References tab. Add your books, papers and links there.
              </div>
            ) : (
              <RichTextEditor value={selected.html} onChange={(html) => setHtml(selected, html)} />
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500">Select a section to edit it.</p>
        )}
      </div>
    </div>
  );
}
