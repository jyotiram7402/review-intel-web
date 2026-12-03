import { ArrowRight } from "lucide-react";

import { MODELS } from "@/engine/config";

const STAGES = [
  { title: "Preprocessing", detail: "Clean text, transcribe voice, normalise images", model: MODELS.speechRecognition },
  { title: "Feature extraction", detail: "Text, speech and vision embeddings", model: `${MODELS.textEncoder.split("/")[1]} · wav2vec2 · CLIP` },
  { title: "Multimodal fusion", detail: "Gated fusion with cross-modal consistency", model: "gated fusion network" },
  { title: "Authentication", detail: "AI-generated and fake review detection", model: MODELS.aiDetector.split("/")[1] },
  { title: "Aspect sentiment", detail: "Overall and aspect-level polarity", model: MODELS.aspectSentiment.split("/")[1] },
  { title: "Insights", detail: "Advertisements and prioritized complaints", model: MODELS.generator.split("/")[1] },
];

export function PipelineDiagram() {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
      {STAGES.map((stage, index) => (
        <div key={stage.title} className="flex shrink-0 items-center gap-2">
          <div className="w-52 rounded-xl border border-white/10 bg-slate-900/70 p-4">
            <p className="text-[11px] font-medium uppercase tracking-wide text-indigo-300">
              Stage {index + 1}
            </p>
            <p className="mt-1 text-sm font-semibold text-white">{stage.title}</p>
            <p className="mt-1 text-xs text-slate-400">{stage.detail}</p>
            <p className="mt-2 truncate font-mono text-[11px] text-slate-500">{stage.model}</p>
          </div>
          {index < STAGES.length - 1 ? (
            <ArrowRight className="h-4 w-4 shrink-0 text-slate-600" />
          ) : null}
        </div>
      ))}
    </div>
  );
}
