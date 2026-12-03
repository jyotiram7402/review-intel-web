"use client";

import { Database, FileText, MessageSquare, Play, Upload } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { ReportView } from "@/components/report/report-view";
import { Button, Card, SectionTitle } from "@/components/ui";
import { getDataset } from "@/data";
import { PRODUCTS } from "@/data/generator";
import type { IntelligenceReport, ReviewInput } from "@/engine/types";
import { parseReviewText } from "@/lib/reviews";

import { HistoryPanel } from "./history-panel";
import { ProcessingOverlay } from "./processing-overlay";
import {
  EMPTY_SINGLE_REVIEW,
  SingleReviewForm,
  toReviewInput,
  type SingleReviewState,
} from "./single-review-form";

type Mode = "dataset" | "upload" | "paste" | "single";

const MODES: Array<{ id: Mode; label: string; icon: typeof Database }> = [
  { id: "dataset", label: "Sample dataset", icon: Database },
  { id: "upload", label: "Upload file", icon: Upload },
  { id: "paste", label: "Paste reviews", icon: FileText },
  { id: "single", label: "Single review", icon: MessageSquare },
];

interface Job {
  body: Record<string, unknown>;
  count: number;
  title: string;
  source: string;
}

const PASTE_PLACEHOLDER = `Battery overheats while charging, dangerous.
Great value, the display is sharp and setup was easy.
Customer service never replied to my refund request.`;

export function Workbench() {
  const [mode, setMode] = useState<Mode>("dataset");
  const [productId, setProductId] = useState("all");
  const [fileReviews, setFileReviews] = useState<ReviewInput[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pasteText, setPasteText] = useState("");
  const [single, setSingle] = useState<SingleReviewState>(EMPTY_SINGLE_REVIEW);
  const [running, setRunning] = useState(false);
  const [overlayCount, setOverlayCount] = useState(0);
  const [overlayDone, setOverlayDone] = useState(false);
  const [pending, setPending] = useState<{ report: IntelligenceReport; title: string } | null>(
    null,
  );
  const [report, setReport] = useState<IntelligenceReport | null>(null);
  const [title, setTitle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [historyKey, setHistoryKey] = useState(0);

  useEffect(() => {
    if (pending && overlayDone) {
      setReport(pending.report);
      setTitle(pending.title);
      setPending(null);
      setRunning(false);
    }
  }, [pending, overlayDone]);

  const onOverlayComplete = useCallback(() => setOverlayDone(true), []);

  const buildJob = (): Job | null => {
    if (mode === "dataset") {
      const reviews = getDataset();
      const selected =
        productId === "all" ? reviews : reviews.filter((item) => item.productId === productId);
      const name = PRODUCTS.find((product) => product.id === productId)?.name;
      return {
        body: { source: "dataset", productId: productId === "all" ? undefined : productId },
        count: selected.length,
        title: name ? `Sample dataset · ${name}` : "Sample dataset · all products",
        source: "dataset",
      };
    }
    if (mode === "upload") {
      if (!fileReviews.length) {
        setError("Upload a CSV, JSON or JSONL file with reviews first");
        return null;
      }
      return {
        body: { reviews: fileReviews },
        count: fileReviews.length,
        title: fileName ?? "Uploaded file",
        source: "upload",
      };
    }
    if (mode === "paste") {
      let reviews: ReviewInput[];
      try {
        reviews = parseReviewText(pasteText);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not parse the pasted text");
        return null;
      }
      if (!reviews.length) {
        setError("Paste one review per line, or CSV / JSON with a text column");
        return null;
      }
      return {
        body: { reviews },
        count: reviews.length,
        title: `Pasted reviews (${reviews.length})`,
        source: "paste",
      };
    }
    const review = toReviewInput(single);
    if (!review) {
      setError("Add review text, a voice note or a product photo");
      return null;
    }
    return { body: { reviews: [review] }, count: 1, title: "Single review", source: "single" };
  };

  const run = async () => {
    setError(null);
    const job = buildJob();
    if (!job) {
      return;
    }
    setOverlayCount(job.count);
    setOverlayDone(false);
    setRunning(true);
    setReport(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(job.body),
      });
      const payload = (await response.json()) as IntelligenceReport & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error ?? "Analysis failed");
      }
      setPending({ report: payload, title: job.title });
      void fetch("/api/runs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: job.title, source: job.source, report: payload }),
      })
        .then((saved) => {
          if (saved.ok) {
            setHistoryKey((value) => value + 1);
          }
        })
        .catch(() => undefined);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Analysis failed");
      setRunning(false);
    }
  };

  const handleFile = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    input.value = "";
    if (!file) {
      return;
    }
    setError(null);
    setFileName(file.name);
    setFileReviews([]);
    if (/\.xlsx?$/i.test(file.name)) {
      setError("Excel files are not supported. Save the sheet as CSV and upload that instead.");
      return;
    }
    try {
      const reviews = parseReviewText(await file.text());
      setFileReviews(reviews);
      if (!reviews.length) {
        setError("No reviews were found in the file");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not read the file");
    }
  };

  const openSaved = useCallback((saved: IntelligenceReport, label: string) => {
    setReport(saved);
    setTitle(label);
    setError(null);
  }, []);

  const select =
    "w-full rounded-md border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 focus:border-indigo-400 focus:outline-none";

  return (
    <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
      {running ? <ProcessingOverlay count={overlayCount} onComplete={onOverlayComplete} /> : null}
      <div className="space-y-6">
        <Card>
          <SectionTitle title="Input" description="Choose what to analyze" />
          <div className="grid grid-cols-2 gap-2">
            {MODES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMode(item.id);
                  setError(null);
                }}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition ${
                  mode === item.id
                    ? "border-indigo-400/60 bg-indigo-500/10 text-white"
                    : "border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200"
                }`}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            ))}
          </div>
          <div className="mt-5">
            {mode === "dataset" ? (
              <label className="block text-xs text-slate-400">
                Product
                <select
                  value={productId}
                  onChange={(event) => setProductId(event.target.value)}
                  className={`${select} mt-1`}
                >
                  <option value="all">All products ({getDataset().length} reviews)</option>
                  {PRODUCTS.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} (
                      {getDataset().filter((item) => item.productId === product.id).length})
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {mode === "upload" ? (
              <div>
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-white/15 py-6 text-xs text-slate-500 hover:border-indigo-400/50 hover:text-slate-300">
                  <Upload className="h-5 w-5" />
                  {fileName ? `${fileName} · ${fileReviews.length} reviews` : "CSV, JSON or JSONL"}
                  <input
                    type="file"
                    accept=".csv,.tsv,.json,.jsonl,.txt,text/csv,text/plain,application/json"
                    className="hidden"
                    onChange={(event) => void handleFile(event.currentTarget)}
                  />
                </label>
                <p className="mt-2 text-xs text-slate-500">
                  Needs a text column (text, review, comment, feedback). Optional: review_id,
                  product_id, rating, reviewer_id, audio_transcript, image_defect.{" "}
                  <a href="/api/dataset?format=csv" className="text-indigo-300 hover:underline">
                    Download the sample CSV
                  </a>
                </p>
              </div>
            ) : null}
            {mode === "paste" ? (
              <label className="block text-xs text-slate-400">
                One review per line, or CSV / JSON
                <textarea
                  value={pasteText}
                  onChange={(event) => setPasteText(event.target.value)}
                  rows={8}
                  placeholder={PASTE_PLACEHOLDER}
                  className={`${select} mt-1 font-mono text-xs placeholder:text-slate-600`}
                />
              </label>
            ) : null}
            {mode === "single" ? <SingleReviewForm state={single} onChange={setSingle} /> : null}
          </div>
          {error ? (
            <p className="mt-3 rounded-md bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>
          ) : null}
          <Button className="mt-5 w-full" onClick={() => void run()} disabled={running}>
            <Play className="h-4 w-4" /> Run analysis
          </Button>
        </Card>
        <HistoryPanel refreshKey={historyKey} onOpen={openSaved} />
      </div>
      <div className="min-w-0">
        {report ? (
          <ReportView report={report} title={title} />
        ) : (
          <Card className="flex min-h-[420px] flex-col items-center justify-center text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500/15 text-indigo-300">
              <Play className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-white">No report yet</h2>
            <p className="mt-1 max-w-sm text-sm text-slate-400">
              Pick the sample dataset, upload your own reviews or record a single voice review,
              then run the analysis.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
