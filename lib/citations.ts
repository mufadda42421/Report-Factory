"use client";

import type { ReferenceEntry } from "./types";

function lastName(name: string): string {
  const parts = name.trim().replace(/\s+/g, " ").split(" ");
  return parts.length > 1 ? parts[parts.length - 1] : parts[0] ?? "";
}

function initials(name: string): string {
  const parts = name.trim().replace(/\s+/g, " ").split(" ");
  if (parts.length < 2) return "";
  return parts
    .slice(0, -1)
    .map((p) => `${p[0].toUpperCase()}.`)
    .join(" ");
}

/** Split "A. Kumar, S. Patel" or "Kumar A, Patel S" into author strings. */
function splitAuthors(value: string): string[] {
  return value
    .split(/,|;|\band\b/i)
    .map((a) => a.trim())
    .filter(Boolean);
}

function ieeeAuthors(value: string): string {
  const authors = splitAuthors(value);
  if (authors.length === 0) return "";
  const formatted = authors.map((author) => {
    const init = initials(author);
    const last = lastName(author);
    return init ? `${init} ${last}` : last;
  });
  if (formatted.length === 1) return formatted[0];
  if (formatted.length === 2) return `${formatted[0]} and ${formatted[1]}`;
  return `${formatted.slice(0, -1).join(", ")}, and ${formatted[formatted.length - 1]}`;
}

function apaAuthors(value: string): string {
  const authors = splitAuthors(value);
  if (authors.length === 0) return "";
  const formatted = authors.map((author) => {
    const init = initials(author);
    const last = lastName(author);
    return init ? `${last}, ${init}` : last;
  });
  if (formatted.length === 1) return formatted[0];
  if (formatted.length === 2) return `${formatted[0]}, & ${formatted[1]}`;
  return `${formatted.slice(0, -1).join(", ")}, & ${formatted[formatted.length - 1]}`;
}

/** Format one entry. Fixed templates only, no model and no lookup. */
export function formatReference(entry: ReferenceEntry, index: number, style: "ieee" | "apa"): string {
  const authors = entry.authors.trim();
  const title = entry.title.trim() || "Untitled";
  const year = entry.year.trim();
  const source = entry.publisher.trim();
  const link = entry.link.trim();

  if (style === "apa") {
    const parts: string[] = [];
    if (authors) parts.push(`${apaAuthors(authors)} (${year || "n.d."}).`);
    else parts.push(`(${year || "n.d."}).`);
    parts.push(`${title}.`);
    if (source) parts.push(`${source}.`);
    if (link) parts.push(link);
    return parts.join(" ");
  }

  const parts: string[] = [`[${index + 1}]`];
  if (authors) parts.push(`${ieeeAuthors(authors)},`);
  parts.push(`"${title},"`);
  if (source) parts.push(`${source},`);
  if (year) parts.push(year);
  let text = parts.join(" ").replace(/\s+,/g, ",").replace(/\s+\./g, ".");
  if (link) text += `, ${link}`;
  text = text.replace(/,?\s*$/, ".");
  if (!text.endsWith(".")) text += ".";
  return text.replace(/,\s*\./g, ".");
}
