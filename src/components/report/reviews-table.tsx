"use client";

import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge, Card, Empty } from "@/components/ui";
import type { AuthenticityLabel, ReviewAnalysis } from "@/engine/types";
import {
  AUTHENTICITY_CLASSES,
  AUTHENTICITY_LABELS,
  percent,
  SENTIMENT_CLASSES,
  titleCase,
} from "@/lib/format";

import { ReviewDetail } from "./review-detail";

const PAGE_SIZE = 25;

type LabelFilter = AuthenticityLabel | "all";

export function ReviewsTable({ reviews }: { reviews: ReviewAnalysis[] }) {
  const [label, setLabel] = useState<LabelFilter>("all");
  const [product, setProduct] = useState("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [expanded, setExpanded] = useState<string | null>(null);

  const products = useMemo(
    () => Array.from(new Set(reviews.map((item) => item.productId))).sort(),
    [reviews],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return reviews.filter(
      (item) =>
        (label === "all" || item.authenticity.label === label) &&
        (product === "all" || item.productId === product) &&
        (!needle ||
          item.reviewId.toLowerCase().includes(needle) ||
          item.text.toLowerCase().includes(needle) ||
          (item.transcript ?? "").toLowerCase().includes(needle)),
    );
  }, [reviews, label, product, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);

  const select =
    "rounded-md border border-white/10 bg-slate-900 px-2 py-1.5 text-sm text-slate-200";

  return (
    <Card padding="p-0">
      <div className="flex flex-wrap items-center gap-3 border-b border-white/5 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2 top-2 h-4 w-4 text-slate-500" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
            placeholder="Search reviews"
            className={`${select} w-56 pl-8`}
          />
        </div>
        <select
          value={label}
          onChange={(event) => {
            setLabel(event.target.value as LabelFilter);
            setPage(0);
          }}
          className={select}
        >
          <option value="all">All labels</option>
          <option value="genuine">Genuine</option>
          <option value="fake">Fake</option>
          <option value="ai_generated">AI-generated</option>
        </select>
        <select
          value={product}
          onChange={(event) => {
            setProduct(event.target.value);
            setPage(0);
          }}
          className={select}
        >
          <option value="all">All products</option>
          {products.map((id) => (
            <option key={id} value={id}>
              {id}
            </option>
          ))}
        </select>
        <span className="ml-auto text-xs text-slate-500">
          {filtered.length} of {reviews.length} reviews
        </span>
      </div>
      {visible.length === 0 ? (
        <div className="p-4">
          <Empty>No reviews match the current filters.</Empty>
        </div>
      ) : (
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[840px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">ID</th>
                <th className="px-4 py-2 font-medium">Product</th>
                <th className="px-4 py-2 font-medium">Rating</th>
                <th className="px-4 py-2 font-medium">Review</th>
                <th className="px-4 py-2 font-medium">Sentiment</th>
                <th className="px-4 py-2 font-medium">Authenticity</th>
                <th className="px-4 py-2 font-medium">AI / Fake</th>
                <th className="px-2 py-2" />
              </tr>
            </thead>
            <tbody>
              {visible.map((item) => {
                const open = expanded === item.reviewId;
                const content = item.text || item.transcript || "";
                return (
                  <ReviewRow
                    key={item.reviewId}
                    item={item}
                    open={open}
                    content={content}
                    onToggle={() => setExpanded(open ? null : item.reviewId)}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 ? (
        <div className="flex items-center justify-between border-t border-white/5 px-4 py-3 text-xs text-slate-400">
          <button
            type="button"
            className="rounded-md px-2 py-1 hover:bg-white/5 disabled:opacity-40"
            disabled={current === 0}
            onClick={() => setPage(current - 1)}
          >
            Previous
          </button>
          <span>
            Page {current + 1} of {pages}
          </span>
          <button
            type="button"
            className="rounded-md px-2 py-1 hover:bg-white/5 disabled:opacity-40"
            disabled={current >= pages - 1}
            onClick={() => setPage(current + 1)}
          >
            Next
          </button>
        </div>
      ) : null}
    </Card>
  );
}

function ReviewRow({
  item,
  open,
  content,
  onToggle,
}: {
  item: ReviewAnalysis;
  open: boolean;
  content: string;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        onClick={onToggle}
        className={`cursor-pointer border-t border-white/5 align-top transition hover:bg-white/5 ${
          open ? "bg-white/5" : ""
        }`}
      >
        <td className="px-4 py-3 font-mono text-xs text-slate-400">{item.reviewId}</td>
        <td className="px-4 py-3 text-xs text-slate-300">{item.productId}</td>
        <td className="px-4 py-3 text-slate-300">{item.rating === null ? "—" : `${item.rating}★`}</td>
        <td className="max-w-md px-4 py-3 text-slate-200">
          <span className={open ? "" : "line-clamp-2"}>{content}</span>
          {item.transcript && item.text ? (
            <span className="ml-2 text-xs text-slate-500">+ voice</span>
          ) : null}
          {item.visual ? <span className="ml-2 text-xs text-slate-500">+ photo</span> : null}
        </td>
        <td className="px-4 py-3">
          <Badge className={SENTIMENT_CLASSES[item.sentiment.label]}>
            {titleCase(item.sentiment.label)}
          </Badge>
        </td>
        <td className="px-4 py-3">
          <Badge className={AUTHENTICITY_CLASSES[item.authenticity.label]}>
            {AUTHENTICITY_LABELS[item.authenticity.label]}
          </Badge>
        </td>
        <td className="px-4 py-3 text-xs tabular-nums text-slate-400">
          {percent(item.authenticity.aiProbability)} / {percent(item.authenticity.fakeProbability)}
        </td>
        <td className="px-2 py-3 text-slate-500">
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </td>
      </tr>
      {open ? (
        <tr>
          <td colSpan={8} className="p-0">
            <ReviewDetail analysis={item} />
          </td>
        </tr>
      ) : null}
    </>
  );
}
