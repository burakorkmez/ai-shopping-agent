"use client";

import { useEffect } from "react";

/**
 * The first time an element scrolls into view:
 * - `[data-reveal]` gets `data-shown` (CSS fades it in),
 * - `video[data-src]` gets its `src`, so below-the-fold videos don't load with the page.
 */
export function RevealOnScroll() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          if (el instanceof HTMLVideoElement && el.dataset.src) el.src = el.dataset.src;
          else el.setAttribute("data-shown", "");
          observer.unobserve(el);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" },
    );
    document.querySelectorAll("[data-reveal], video[data-src]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}
