"use client";

import { ASPECT_LABELS } from "@/engine/catalog";
import type { ReviewAnalysis } from "@/engine/types";
import { Badge, Meter } from "@/components/ui";
import { formatSignal, percent, SENTIMENT_CLASSES } from "@/lib/format";

function SignalGroup({
  title,
  signals,
  tone,
}: {
  title: string;
  signals: Array<[string, number]>;
  tone: string;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">{title}</p>
      <div className="space-y-2">
        {signals.map(([name, value]) => (
          <div key={name} className={`text-xs ${tone}`}>
            <div className="mb-1 flex justify-between text-slate-300">
              <span>{formatSignal(name)}</span>
              <span className="tabular-nums">{percent(value)}</span>
            </div>
            <Meter value={value} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ReviewDetail({ analysis }: { analysis: ReviewAnalysis }) {
  const entries = Object.entries(analysis.authenticity.signals);
  const aiSignals = entries.filter(([name]) => name.startsWith("ai_"));
  const fakeSignals = entries.filter(([name]) => name.startsWith("fake_"));
  const { consistency, visual } = analysis;
  return (
    <div className="grid gap-6 border-t border-white/5 bg-slate-950/40 p-5 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-1">
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
            Aspect sentiment
          </p>
          {analysis.aspects.length ? (
            <div className="flex flex-wrap gap-2">
              {analysis.aspects.map((aspect) => (
                <Badge key={aspect.aspect} className={SENTIMENT_CLASSES[aspect.sentiment]}>
                  {ASPECT_LABELS[aspect.aspect] ?? aspect.aspect}
                  <span className="ml-1 opacity-70">{aspect.polarity.toFixed(2)}</span>
                </Badge>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500">No aspect mentioned</p>
          )}
        </div>
        {analysis.transcript ? (
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
              Voice transcript
            </p>
            <p className="text-sm italic text-slate-300">&ldquo;{analysis.transcript}&rdquo;</p>
          </div>
        ) : null}
        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
            Cross-modal consistency
          </p>
          <dl className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-md bg-white/5 p-2">
              <dt className="text-slate-500">Text · voice</dt>
              <dd className="mt-1 font-medium text-slate-200">
                {consistency.textAudio === null ? "—" : percent(consistency.textAudio)}
              </dd>
            </div>
            <div className="rounded-md bg-white/5 p-2">
              <dt className="text-slate-500">Text · image</dt>
              <dd className="mt-1 font-medium text-slate-200">
                {consistency.textImage === null ? "—" : percent(consistency.textImage)}
              </dd>
            </div>
            <div className="rounded-md bg-white/5 p-2">
              <dt className="text-slate-500">Overall</dt>
              <dd
                className={`mt-1 font-medium ${
                  consistency.consistent ? "text-emerald-300" : "text-rose-300"
                }`}
              >
                {percent(consistency.score)}
              </dd>
            </div>
          </dl>
        </div>
        {visual ? (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-slate-400">
              Visual defect check
            </p>
            <p className="text-sm text-slate-200">
              Defect probability{" "}
              <span className="font-semibold">{percent(visual.defectProbability)}</span>
            </p>
            {visual.topFinding ? (
              <p className="mt-1 text-xs text-slate-400">Top match: {visual.topFinding}</p>
            ) : null}
          </div>
        ) : null}
      </div>
      <SignalGroup title="AI-generation signals" signals={aiSignals} tone="text-violet-300" />
      <SignalGroup title="Fake-review signals" signals={fakeSignals} tone="text-rose-300" />
    </div>
  );
}
