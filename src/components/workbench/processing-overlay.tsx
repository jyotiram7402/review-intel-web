"use client";

import { Check, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { MODELS } from "@/engine/config";

const STAGES = [
  { label: "Cleaning text and preparing media", model: "preprocessing" },
  { label: "Transcribing voice notes", model: MODELS.speechRecognition },
  { label: "Encoding reviews", model: MODELS.textEncoder },
  { label: "Scoring product photos", model: MODELS.visionLanguage },
  { label: "Fusing modalities", model: "gated fusion · consistency check" },
  { label: "Detecting AI-generated and fake reviews", model: MODELS.aiDetector },
  { label: "Aspect-based sentiment", model: MODELS.aspectSentiment },
  { label: "Generating advertisements and prioritizing complaints", model: MODELS.generator },
];

const STAGE_MS = 190;

export function ProcessingOverlay({
  count,
  onComplete,
}: {
  count: number;
  onComplete: () => void;
}) {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (stage >= STAGES.length) {
      onComplete();
      return;
    }
    const timer = window.setTimeout(() => setStage((value) => value + 1), STAGE_MS);
    return () => window.clearTimeout(timer);
  }, [stage, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
        <p className="text-sm font-semibold text-white">
          Analyzing {count} review{count === 1 ? "" : "s"}
        </p>
        <p className="mt-1 text-xs text-slate-500">Multimodal pipeline · CPU inference</p>
        <ul className="mt-5 space-y-2.5">
          {STAGES.map((item, index) => {
            const done = index < stage;
            const active = index === stage;
            return (
              <li key={item.label} className="flex items-center gap-3 text-sm">
                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                    done
                      ? "bg-emerald-500/20 text-emerald-300"
                      : active
                        ? "text-indigo-300"
                        : "bg-white/5 text-slate-600"
                  }`}
                >
                  {done ? (
                    <Check className="h-3 w-3" />
                  ) : active ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  )}
                </span>
                <span className={done || active ? "text-slate-200" : "text-slate-500"}>
                  {item.label}
                  <span className="ml-2 font-mono text-[11px] text-slate-500">{item.model}</span>
                </span>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 h-1 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-indigo-400 transition-all duration-200"
            style={{ width: `${Math.min(100, (stage / STAGES.length) * 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}
