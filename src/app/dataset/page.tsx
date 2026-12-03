import type { Metadata } from "next";

import { DatasetTable } from "@/components/dataset/dataset-table";
import { Stat } from "@/components/ui";
import { getDataset, getProducts } from "@/data";

export const metadata: Metadata = {
  title: "Dataset · Review Intelligence",
};

export default function DatasetPage() {
  const reviews = getDataset();
  const products = getProducts();
  const voice = reviews.filter((review) => review.transcript).length;
  const photo = reviews.filter(
    (review) => review.imageDefect !== null && review.imageDefect !== undefined,
  ).length;
  const reviewers = new Set(reviews.map((review) => review.reviewerId)).size;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Dataset</h1>
        <p className="mt-1 text-sm text-slate-400">
          Sample reviews across {products.length} products, including duplicates, promotional spam,
          AI-written text, rating mismatches, reviewer bursts and safety incidents.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Stat label="Reviews" value={reviews.length} />
        <Stat label="Products" value={products.length} />
        <Stat label="Reviewers" value={reviewers} />
        <Stat label="Voice / photo" value={`${voice} / ${photo}`} hint="reviews with media" />
      </div>
      <DatasetTable reviews={reviews} products={products} />
    </div>
  );
}
