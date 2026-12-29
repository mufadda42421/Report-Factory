"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PRESET_LIST } from "@/lib/presets";
import type { Report, ReportMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

const FIELDS: { key: keyof ReportMeta; label: string; placeholder: string; hint?: string; full?: boolean }[] = [
  { key: "title", label: "Project title", placeholder: "Smart Attendance System Using Face Recognition", full: true },
  { key: "studentName", label: "Student name", placeholder: "Rahul Mehta" },
  { key: "rollNumber", label: "Roll number", placeholder: "210120110012" },
  { key: "branch", label: "Branch", placeholder: "Computer Engineering" },
  { key: "semester", label: "Semester", placeholder: "7" },
  { key: "collegeName", label: "College name", placeholder: "Government Engineering College, Ahmedabad", full: true },
  { key: "guideName", label: "Guide name", placeholder: "Prof. S. R. Patel" },
  { key: "academicYear", label: "Academic year", placeholder: "2026-2027" },
];

export function SetupForm({
  report,
  onMetaChange,
  onPresetChange,
  onFieldChange,
}: {
  report: Report;
  onMetaChange: (key: keyof ReportMeta, value: string) => void;
  onPresetChange: (preset: Report["preset"]) => void;
  onFieldChange: (patch: Partial<Report>) => void;
}) {
  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Report details</h2>
          <p className="text-sm text-slate-500">Everything here prints on the cover page and the certificate.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {FIELDS.map((field) => (
            <div key={field.key} className={cn("space-y-1.5", field.full && "sm:col-span-2")}>
              <Label htmlFor={`meta-${field.key}`}>{field.label}</Label>
              <Input
                id={`meta-${field.key}`}
                value={report.meta[field.key]}
                placeholder={field.placeholder}
                onChange={(e) => onMetaChange(field.key, e.target.value)}
              />
            </div>
          ))}
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="meta-team">Team members (optional)</Label>
            <Textarea
              id="meta-team"
              value={report.meta.teamMembers}
              placeholder={"One name per line, or separated by commas"}
              onChange={(e) => onMetaChange("teamMembers", e.target.value)}
              className="min-h-[70px]"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="decl-date">Declaration date</Label>
            <Input
              id="decl-date"
              value={report.declarationDate}
              onChange={(e) => onFieldChange({ declarationDate: e.target.value })}
              placeholder="29 December 2026"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="decl-place">Place (optional)</Label>
            <Input
              id="decl-place"
              value={report.place}
              onChange={(e) => onFieldChange({ place: e.target.value })}
              placeholder="Ahmedabad"
            />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Format preset</h2>
          <p className="text-sm text-slate-500">
            A preset sets the page size, margins, font, line spacing, heading style, cover layout, certificate and
            declaration wording, and the page number position.
          </p>
        </div>
        <div className="grid gap-3">
          {PRESET_LIST.map((preset) => {
            const active = report.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onPresetChange(preset.id)}
                className={cn(
                  "rounded-lg border p-3 text-left transition-colors",
                  active
                    ? "border-slate-900 bg-slate-50 ring-1 ring-slate-900"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-slate-900">{preset.name}</span>
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border",
                      active ? "border-slate-900 bg-slate-900" : "border-slate-300",
                    )}
                  >
                    {active ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{preset.description}</p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
