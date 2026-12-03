"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";

import { AspectBars, SentimentDonut } from "@/components/charts";
import { AdvertisementCard } from "@/components/report/advertisements";
import { ComplaintCard } from "@/components/report/complaints";
import { Badge, Card, SectionTitle, Stat } from "@/components/ui";
import { ASPECT_LABELS } from "@/engine/catalog";
import type {
  AdvertisementContent,
  ComplaintIssue,
  PriorityLevel,
  ReportSummary,
} from "@/engine/types";
import { percent, PRIORITY_CLASSES, titleCase } from "@/lib/format";

import { PipelineDiagram } from "./pipeline-diagram";

export interface ProductOverview {
  id: string;
  name: string;
  category: string;
  reviews: number;
  genuine: number;
  averageRating: number | null;
  positiveShare: number;
  topIssue: { aspect: string; priority: PriorityLevel } | null;
}

export interface OverviewProps {
  summary: ReportSummary;
  elapsedMs: number;
  complaints: ComplaintIssue[];
  advertisements: AdvertisementContent[];
  products: ProductOverview[];
}

export function Overview({ summary, elapsedMs, complaints, advertisements, products }: OverviewProps) {
  const total = Math.max(summary.totalReviews, 1);
  return (
    <div className="space-y-10">
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-center">
        <div>
          <Badge className="bg-indigo-500/15 text-indigo-300 ring-indigo-500/30">
            <Sparkles className="mr-1 h-3 w-3" /> Multimodal review intelligence
          </Badge>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Turn customer reviews into decisions
          </h1>
          <p className="mt-4 max-w-xl text-base text-slate-400">
            Text, voice and photo reviews are authenticated, scored for sentiment on every product
            aspect, then turned into advertisement content and a prioritized list of complaints
            with corrective measures.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/analyze"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium text-white shadow-glow transition hover:bg-indigo-400"
            >
              Open the workbench <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dataset"
              className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-inset ring-white/10 transition hover:bg-white/15"
            >
              Browse the dataset
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Reviews" value={summary.totalReviews} hint={`${elapsedMs} ms inference`} />
          <Stat
            label="Genuine"
            value={percent(summary.genuine / total)}
            hint={`${summary.genuine} reviews`}
            accent="text-emerald-300"
          />
          <Stat
            label="Fake"
            value={summary.fake}
            hint={percent(summary.fake / total)}
            accent="text-rose-300"
          />
          <Stat
            label="AI-generated"
            value={summary.aiGenerated}
            hint={percent(summary.aiGenerated / total)}
            accent="text-violet-300"
          />
        </div>
      </section>

      <section>
        <SectionTitle title="Pipeline" description="Every review passes through six stages" />
        <PipelineDiagram />
      </section>

      <section className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <SectionTitle title="Sentiment" description="Genuine reviews only" />
          <SentimentDonut distribution={summary.sentimentDistribution} />
        </Card>
        <Card className="lg:col-span-3">
          <SectionTitle title="Aspects" description="What customers talk about" />
          <AspectBars distribution={summary.aspectDistribution} />
        </Card>
      </section>

      <section>
        <SectionTitle title="Products" description="Health of every product in the dataset" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <Card key={product.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-white">{product.name}</p>
                  <p className="text-xs text-slate-500">
                    {product.category} · {product.id}
                  </p>
                </div>
                {product.topIssue ? (
                  <Badge className={PRIORITY_CLASSES[product.topIssue.priority]}>
                    {titleCase(product.topIssue.priority)}
                  </Badge>
                ) : null}
              </div>
              <dl className="grid grid-cols-3 gap-2 text-xs">
                <div className="rounded-md bg-white/5 p-2">
                  <dt className="text-slate-500">Reviews</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">
                    {product.reviews}
                    <span className="text-slate-500"> / {product.genuine} genuine</span>
                  </dd>
                </div>
                <div className="rounded-md bg-white/5 p-2">
                  <dt className="text-slate-500">Rating</dt>
                  <dd className="mt-0.5 font-medium text-slate-200">
                    {product.averageRating === null ? "—" : `${product.averageRating.toFixed(1)}★`}
                  </dd>
                </div>
                <div className="rounded-md bg-white/5 p-2">
                  <dt className="text-slate-500">Positive</dt>
                  <dd className="mt-0.5 font-medium text-emerald-300">
                    {percent(product.positiveShare)}
                  </dd>
                </div>
              </dl>
              <p className="text-xs text-slate-400">
                {product.topIssue
                  ? `Top issue: ${ASPECT_LABELS[product.topIssue.aspect] ?? product.topIssue.aspect}`
                  : "No open complaints"}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle
          title="Most severe complaints"
          description="Grouped by product and aspect, ranked by severity"
          action={
            <Link href="/analyze" className="text-sm text-indigo-300 hover:underline">
              See all
            </Link>
          }
        />
        <div className="space-y-4">
          {complaints.map((issue, index) => (
            <ComplaintCard key={`${issue.productId}-${issue.aspect}`} issue={issue} rank={index + 1} />
          ))}
        </div>
      </section>

      <section>
        <SectionTitle
          title="Advertisement content"
          description="Written from genuine positive reviews"
        />
        <div className="grid gap-6 lg:grid-cols-2">
          {advertisements.map((advertisement) => (
            <AdvertisementCard key={advertisement.productId} advertisement={advertisement} />
          ))}
        </div>
      </section>
    </div>
  );
}
