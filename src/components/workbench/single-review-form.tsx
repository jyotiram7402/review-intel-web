"use client";

import { ImageIcon, Mic, MicOff, X } from "lucide-react";
import { useCallback, useState } from "react";

import { PRODUCTS } from "@/data/generator";
import type { ReviewInput } from "@/engine/types";
import { percent } from "@/lib/format";

import { inspectImageFile, type ImageInspection } from "./image-inspector";
import { useSpeechRecognition } from "./use-speech";

export interface SingleReviewState {
  productId: string;
  rating: string;
  reviewerId: string;
  text: string;
  transcript: string;
  image: ImageInspection | null;
}

export const EMPTY_SINGLE_REVIEW: SingleReviewState = {
  productId: PRODUCTS[0].id,
  rating: "5",
  reviewerId: "",
  text: "",
  transcript: "",
  image: null,
};

export function toReviewInput(state: SingleReviewState): ReviewInput | null {
  const text = state.text.trim();
  const transcript = state.transcript.trim();
  if (!text && !transcript && !state.image) {
    return null;
  }
  return {
    reviewId: "LIVE-001",
    productId: state.productId.trim() || "general",
    text: text || null,
    rating: state.rating ? Number(state.rating) : null,
    reviewerId: state.reviewerId.trim() || null,
    transcript: transcript || null,
    imageDefect: state.image?.defectProbability ?? null,
    imageFinding: state.image?.finding ?? null,
  };
}

const field =
  "w-full rounded-md border border-white/10 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-600 focus:border-indigo-400 focus:outline-none";

export function SingleReviewForm({
  state,
  onChange,
}: {
  state: SingleReviewState;
  onChange: (next: SingleReviewState) => void;
}) {
  const [imageError, setImageError] = useState<string | null>(null);
  const [inspecting, setInspecting] = useState(false);

  const appendTranscript = useCallback(
    (chunk: string) => {
      onChange({
        ...state,
        transcript: `${state.transcript} ${chunk}`.trim(),
      });
    },
    [state, onChange],
  );

  const speech = useSpeechRecognition(appendTranscript);

  const handleImage = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setInspecting(true);
    setImageError(null);
    try {
      const inspection = await inspectImageFile(file);
      onChange({ ...state, image: inspection });
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "Could not read the image");
    } finally {
      setInspecting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-xs text-slate-400">
          Product
          <input
            list="product-options"
            value={state.productId}
            onChange={(event) => onChange({ ...state, productId: event.target.value })}
            className={`${field} mt-1`}
          />
          <datalist id="product-options">
            {PRODUCTS.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </datalist>
        </label>
        <label className="text-xs text-slate-400">
          Star rating
          <select
            value={state.rating}
            onChange={(event) => onChange({ ...state, rating: event.target.value })}
            className={`${field} mt-1`}
          >
            <option value="">No rating</option>
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} ★
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-slate-400">
          Reviewer ID
          <input
            value={state.reviewerId}
            onChange={(event) => onChange({ ...state, reviewerId: event.target.value })}
            placeholder="optional"
            className={`${field} mt-1`}
          />
        </label>
      </div>
      <label className="block text-xs text-slate-400">
        Review text
        <textarea
          value={state.text}
          onChange={(event) => onChange({ ...state, text: event.target.value })}
          rows={4}
          placeholder="Battery overheats while charging and the strap broke in a week..."
          className={`${field} mt-1`}
        />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border border-white/10 p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-300">Voice review</p>
            {speech.supported ? (
              <button
                type="button"
                onClick={speech.listening ? speech.stop : speech.start}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
                  speech.listening
                    ? "bg-rose-500/20 text-rose-300"
                    : "bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30"
                }`}
              >
                {speech.listening ? (
                  <>
                    <MicOff className="h-3.5 w-3.5" /> Stop
                  </>
                ) : (
                  <>
                    <Mic className="h-3.5 w-3.5" /> Record
                  </>
                )}
              </button>
            ) : (
              <span className="text-[11px] text-slate-500">Recording needs Chrome or Edge</span>
            )}
          </div>
          <textarea
            value={state.transcript}
            onChange={(event) => onChange({ ...state, transcript: event.target.value })}
            rows={3}
            placeholder="Transcript appears here, or type what the customer said"
            className={`${field} mt-2`}
          />
          {speech.interim ? (
            <p className="mt-1 text-xs italic text-slate-500">{speech.interim}…</p>
          ) : null}
          {speech.error ? <p className="mt-1 text-xs text-rose-300">{speech.error}</p> : null}
        </div>
        <div className="rounded-lg border border-white/10 p-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-slate-300">Product photo</p>
            {state.image ? (
              <button
                type="button"
                onClick={() => onChange({ ...state, image: null })}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white"
              >
                <X className="h-3.5 w-3.5" /> Remove
              </button>
            ) : null}
          </div>
          {state.image ? (
            <div className="mt-2 flex gap-3">
              <div
                role="img"
                aria-label="Uploaded product"
                className="h-20 w-20 shrink-0 rounded-md bg-cover bg-center ring-1 ring-white/10"
                style={{ backgroundImage: `url(${state.image.previewUrl})` }}
              />
              <div className="text-xs text-slate-300">
                <p>
                  Defect probability{" "}
                  <span className="font-semibold text-white">
                    {percent(state.image.defectProbability)}
                  </span>
                </p>
                <p className="mt-1 text-slate-500">Top match: {state.image.finding}</p>
              </div>
            </div>
          ) : (
            <label className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-white/15 py-5 text-xs text-slate-500 hover:border-indigo-400/50 hover:text-slate-300">
              <ImageIcon className="h-5 w-5" />
              {inspecting ? "Inspecting…" : "Upload a photo of the product"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => void handleImage(event.target.files?.[0])}
              />
            </label>
          )}
          {imageError ? <p className="mt-1 text-xs text-rose-300">{imageError}</p> : null}
        </div>
      </div>
    </div>
  );
}
