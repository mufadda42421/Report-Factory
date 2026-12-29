"use client";

import { useEffect } from "react";

/**
 * Adds the .rf-in class to every [data-reveal] element when it scrolls into
 * view. Elements can set data-reveal-delay (ms) to stagger their entrance.
 * Without JavaScript, or with reduced motion, the CSS keeps everything visible.
 */
export function LandingMotion() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    // The hidden start state is added here, so the text stays visible if the script does not run.
    items.forEach((item) => item.classList.add("rf-reveal"));

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || typeof IntersectionObserver === "undefined") {
      items.forEach((item) => item.classList.add("rf-in"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target as HTMLElement;
          const delay = Number(target.dataset.revealDelay ?? 0);
          target.style.transitionDelay = `${delay}ms`;
          target.classList.add("rf-in");
          observer.unobserve(target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );

    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return null;
}
