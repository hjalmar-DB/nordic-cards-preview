"use client";

import { useEffect, useState } from "react";
import { useT } from "@/components/i18n";

function parts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [days, hours, minutes, seconds];
}

export function Countdown({ iso }: { iso: string | null }) {
  const t = useT();
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const target = iso ? Date.parse(iso) : NaN;
  const left = now != null && Number.isFinite(target) ? target - now : null;
  const values = left != null && left > 0 ? parts(left) : null;
  const labels = ["d", "h", "m", "s"];

  return (
    <div className="count" aria-label={t("untilRelease")}>
      {(values ?? [0, 0, 0, 0]).map((value, index) => (
        <span key={labels[index]} className="count-cell">
          <b>{String(value).padStart(2, "0")}</b>
          <small>{labels[index]}</small>
        </span>
      ))}
    </div>
  );
}
