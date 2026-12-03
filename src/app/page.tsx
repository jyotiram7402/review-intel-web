import { Overview, type ProductOverview } from "@/components/overview/overview";
import { getDataset, getProducts } from "@/data";
import { analyzeReviews } from "@/engine/pipeline";

export default function OverviewPage() {
  const report = analyzeReviews(getDataset());
  const products: ProductOverview[] = getProducts().map((product) => {
    const reviews = report.reviews.filter((item) => item.productId === product.id);
    const genuine = reviews.filter((item) => item.authenticity.label === "genuine");
    const ratings = genuine.flatMap((item) => (item.rating === null ? [] : [item.rating]));
    const positive = genuine.filter((item) => item.sentiment.label === "positive").length;
    const topIssue = report.complaints.find((issue) => issue.productId === product.id);
    return {
      id: product.id,
      name: product.name,
      category: product.category,
      reviews: reviews.length,
      genuine: genuine.length,
      averageRating: ratings.length
        ? ratings.reduce((sum, value) => sum + value, 0) / ratings.length
        : null,
      positiveShare: genuine.length ? positive / genuine.length : 0,
      topIssue: topIssue ? { aspect: topIssue.aspect, priority: topIssue.priority } : null,
    };
  });
  return (
    <Overview
      summary={report.summary}
      elapsedMs={report.elapsedMs}
      complaints={report.complaints.slice(0, 4)}
      advertisements={report.advertisements.slice(0, 2)}
      products={products}
    />
  );
}
