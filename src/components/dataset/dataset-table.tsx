"use client";

import { Download, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge, Card, Empty } from "@/components/ui";
import type { Product } from "@/data/generator";
import type { ReviewInput } from "@/engine/types";

const PAGE_SIZE = 30;

type Modality = "all" | "text" | "voice" | "photo";

function modality(review: ReviewInput): Modality[] {
  const kinds: Modality[] = [];
  if (review.text) {
    kinds.push("text");
  }
  if (review.transcript) {
    kinds.push("voice");
  }
  if (review.imageDefect !== null && review.imageDefect !== undefined) {
    kinds.push("photo");
  }
  return kinds;
}

export function DatasetTable({
  reviews,
  products,
}: {
  reviews: ReviewInput[];
  products: Product[];
}) {
  const [product, setProduct] = useState("all");
  const [kind, setKind] = useState<Modality>("all");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return reviews.filter(
      (review) =>
        (product === "all" || review.productId === product) &&
        (kind === "all" || modality(review).includes(kind)) &&
        (!needle ||
          review.reviewId.toLowerCase().includes(needle) ||
          (review.text ?? "").toLowerCase().includes(needle) ||
          (review.transcript ?? "").toLowerCase().includes(needle)),
    );
  }, [reviews, product, kind, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages - 1);
  const visible = filtered.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE);
  const select =
    "rounded-md border border-white/10 bg-slate-900 px-2 py-1.5 text-sm text-slate-200";
  const downloadHref =
    product === "all" ? "/api/dataset?format=csv" : `/api/dataset?format=csv&productId=${product}`;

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
            placeholder="Search"
            className={`${select} w-56 pl-8`}
          />
        </div>
        <select
          value={product}
          onChange={(event) => {
            setProduct(event.target.value);
            setPage(0);
          }}
          className={select}
        >
          <option value="all">All products</option>
          {products.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          value={kind}
          onChange={(event) => {
            setKind(event.target.value as Modality);
            setPage(0);
          }}
          className={select}
        >
          <option value="all">All modalities</option>
          <option value="text">Text</option>
          <option value="voice">Voice</option>
          <option value="photo">Photo</option>
        </select>
        <span className="text-xs text-slate-500">{filtered.length} reviews</span>
        <a
          href={downloadHref}
          className="ml-auto inline-flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium text-white ring-1 ring-inset ring-white/10 hover:bg-white/15"
        >
          <Download className="h-3.5 w-3.5" /> CSV
        </a>
      </div>
      {visible.length === 0 ? (
        <div className="p-4">
          <Empty>No reviews match the current filters.</Empty>
        </div>
      ) : (
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2 font-medium">ID</th>
                <th className="px-4 py-2 font-medium">Product</th>
                <th className="px-4 py-2 font-medium">Reviewer</th>
                <th className="px-4 py-2 font-medium">Rating</th>
                <th className="px-4 py-2 font-medium">Content</th>
                <th className="px-4 py-2 font-medium">Modalities</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((review) => (
                <tr key={review.reviewId} className="border-t border-white/5 align-top">
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{review.reviewId}</td>
                  <td className="px-4 py-3 text-xs text-slate-300">{review.productId}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">
                    {review.reviewerId ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {review.rating === null || review.rating === undefined
                      ? "—"
                      : `${review.rating}★`}
                  </td>
                  <td className="max-w-lg px-4 py-3 text-slate-200">
                    {review.text ?? <span className="italic text-slate-400">{review.transcript}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {modality(review).map((item) => (
                        <Badge key={item} className="bg-white/5 text-slate-300 ring-white/10">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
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
