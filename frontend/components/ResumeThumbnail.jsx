"use client";

import { memo, useEffect, useRef, useState } from "react";
import ResumePreview from "./ResumePreview";

function ResumeThumbnail({ resume, template = "", accentColor = "" }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.42);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const VIRTUAL_WIDTH = 760;
    const updateScale = () => {
      const width = el.clientWidth || 340;
      setScale(Math.min(0.5, Math.max(0.28, width / VIRTUAL_WIDTH)));
    };

    updateScale();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateScale);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  const activeTemplate = template || resume?.template || "classic";
  const activeAccent = accentColor || resume?.accentColor || "";

  return (
    <div
      ref={containerRef}
      className="relative h-64 w-full overflow-hidden bg-slate-100/80"
    >
      <div
        className="pointer-events-none select-none origin-top-left w-[760px] px-4 pt-4"
        style={{ transform: `scale(${scale})` }}
        aria-hidden="true"
      >
        <ResumePreview
          resume={resume}
          template={activeTemplate}
          accentColor={activeAccent}
        />
      </div>

      {/* Subtle bottom fade for real-world document feel */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 via-slate-950/25 to-transparent" />
    </div>
  );
}

export default memo(ResumeThumbnail);