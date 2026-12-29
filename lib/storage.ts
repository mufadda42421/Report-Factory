"use client";

import { emptyReport, todayISO } from "./templates";
import { sampleMeta, defaultSections } from "./templates";
import type { Report, ReferenceStyle } from "./types";

const KEY = "report-factory:report:v1";
const SAMPLE_KEY = "report-factory:sample-loaded";

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadReport(): Report {
  if (!isBrowser()) return emptyReport();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyReport();
    const parsed = JSON.parse(raw) as Partial<Report>;
    const base = emptyReport();
    const merged: Report = {
      ...base,
      ...parsed,
      version: 1,
      meta: { ...base.meta, ...(parsed.meta ?? {}) },
      sections: Array.isArray(parsed.sections) && parsed.sections.length > 0
        ? parsed.sections.map((s) => ({ ...s }))
        : defaultSections(),
      references: Array.isArray(parsed.references) ? parsed.references : [],
      referenceStyle: (parsed.referenceStyle as ReferenceStyle) ?? "ieee",
      declarationDate: parsed.declarationDate || todayISO(),
    };
    return merged;
  } catch {
    return emptyReport();
  }
}

export function saveReport(report: Report): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(report));
  } catch {
    // Storage full (usually many images). Keep the app usable.
    console.warn("Could not save the report. The browser storage may be full.");
  }
}

export function clearReport(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(KEY);
}

export function loadSample(): Report {
  const base = emptyReport();
  return { ...base, meta: sampleMeta(), preset: "gtu" };
}

export function hasLoadedSample(): boolean {
  if (!isBrowser()) return false;
  return window.localStorage.getItem(SAMPLE_KEY) === "1";
}

export function markSampleLoaded(): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(SAMPLE_KEY, "1");
}
