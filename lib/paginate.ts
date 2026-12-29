"use client";

export type PageFlowOptions = {
  contentWidthPx: number;
  contentHeightPx: number;
  /** CSS class that gives the measured blocks their print styles. */
  className?: string;
  fontFamily?: string;
  fontSizePt?: number;
  lineHeight?: number;
};

/**
 * Split one section's HTML into pages that fit the content box.
 * A block is never split. A heading that lands at the bottom of a page
 * moves to the next page with the block that follows it.
 * Browser only: it measures the real rendered height with the report styles.
 */
export function paginateHtml(html: string, opts: PageFlowOptions): string[] {
  if (typeof window === "undefined") return [html];

  const measure = document.createElement("div");
  measure.className = `${opts.className ?? ""} rf-measure`;
  measure.style.position = "absolute";
  measure.style.visibility = "hidden";
  measure.style.pointerEvents = "none";
  measure.style.left = "-10000px";
  measure.style.top = "0";
  measure.style.width = `${opts.contentWidthPx}px`;
  if (opts.fontFamily) measure.style.fontFamily = opts.fontFamily;
  if (opts.fontSizePt) measure.style.fontSize = `${opts.fontSizePt}pt`;
  if (opts.lineHeight) measure.style.lineHeight = String(opts.lineHeight);
  measure.innerHTML = html;
  document.body.appendChild(measure);

  const blocks = (Array.from(measure.children) as HTMLElement[]).map((el) => {
    const style = window.getComputedStyle(el);
    const mt = parseFloat(style.marginTop || "0");
    const mb = parseFloat(style.marginBottom || "0");
    return {
      html: el.outerHTML,
      height: el.getBoundingClientRect().height,
      mt,
      mb,
      isHeading: /^H[1-4]$/.test(el.tagName),
    };
  });

  document.body.removeChild(measure);

  if (blocks.length === 0) return [];

  const pages: string[][] = [];
  let current: { html: string; isHeading: boolean }[] = [];
  let used = 0;

  const pushPage = () => {
    if (current.length > 0) pages.push(current.map((b) => b.html));
    current = [];
    used = 0;
  };

  for (const block of blocks) {
    const tooTall = used + block.mt + block.height > opts.contentHeightPx;
    if (tooTall && current.length > 0) {
      // Do not leave a heading stranded at the bottom of a page.
      const last = current[current.length - 1];
      let carried: { html: string; isHeading: boolean } | undefined;
      if (last.isHeading && current.length > 1) {
        carried = current.pop();
      }
      pushPage();
      if (carried) {
        current.push(carried);
        used += block.mt + block.height + 8;
      }
    }
    current.push({ html: block.html, isHeading: block.isHeading });
    used += block.mt + block.height + block.mb;
  }
  pushPage();

  return pages.map((page) => page.join(""));
}
