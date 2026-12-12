"use client";

import { useRef } from "react";
import { useT } from "@/components/i18n";

export function Rail({ label, children }: { label?: string; children: React.ReactNode }) {
  const t = useT();
  const name = label ?? t("arrivalsRegion");
  const scroller = useRef<HTMLDivElement>(null);

  function move(direction: number) {
    const node = scroller.current;
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollBy({
      left: direction * Math.max(240, node.clientWidth * 0.8),
      behavior: reduce ? "auto" : "smooth",
    });
  }

  return (
    <div className="rail-wrap">
      <div className="rail-controls">
        <button type="button" className="icon-btn rail-btn" aria-label={t("prevItems")} onClick={() => move(-1)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M14.5 5.5 8 12l6.5 6.5" />
          </svg>
        </button>
        <button type="button" className="icon-btn rail-btn" aria-label={t("nextItems")} onClick={() => move(1)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M9.5 5.5 16 12l-6.5 6.5" />
          </svg>
        </button>
      </div>
      <div ref={scroller} className="rail" tabIndex={0} aria-label={name}>
        {children}
      </div>
    </div>
  );
}
