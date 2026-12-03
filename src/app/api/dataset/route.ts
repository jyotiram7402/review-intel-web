import { NextResponse } from "next/server";

import { getDataset, getProductReviews, getProducts } from "@/data";
import { toCsv } from "@/lib/csv";
import { DATASET_COLUMNS, toDatasetRow } from "@/lib/reviews";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const params = new URL(request.url).searchParams;
  const productId = params.get("productId");
  const reviews = productId ? getProductReviews(productId) : getDataset();
  if (params.get("format") === "csv") {
    const name = productId ? `reviews-${productId.toLowerCase()}.csv` : "reviews.csv";
    return new Response(toCsv(DATASET_COLUMNS, reviews.map(toDatasetRow)), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${name}"`,
      },
    });
  }
  return NextResponse.json({ products: getProducts(), count: reviews.length, reviews });
}
