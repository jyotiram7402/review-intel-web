import type { ReviewInput } from "@/engine/types";

import { generateDataset, PRODUCTS, type Product } from "./generator";
import { SAMPLE_REVIEWS } from "./samples";

let cached: ReviewInput[] | null = null;

export function getDataset(): ReviewInput[] {
  if (!cached) {
    cached = [...SAMPLE_REVIEWS, ...generateDataset()];
  }
  return cached;
}

export function getProducts(): Product[] {
  return PRODUCTS;
}

export function getProduct(productId: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === productId);
}

export function getProductReviews(productId: string): ReviewInput[] {
  return getDataset().filter((review) => review.productId === productId);
}

export { SAMPLE_REVIEWS };
