"use client";

import { AspectBars, SentimentDonut } from "@/components/charts";
import { Card, SectionTitle, Stat } from "@/components/ui";
import type { IntelligenceReport } from "@/engine/types";
import { percent } from "@/lib/format";

export function SummaryPanel({ report }: { report: IntelligenceReport }) {
  const { summary } = report;
  const total = Math.max(summary.totalReviews, 1);
  const critical = report.complaints.filter((issue) => issue.priority === "critical").length;
  const high = report.complaints.filter((issue) => issue.priority === "high").length;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Reviews" value={summary.totalReviews} hint="analyzed in this run" />
        <Stat
          label="Genuine"
          value={summary.genuine}
          hint={percent(summary.genuine / total)}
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
        <Stat
          label="Complaint issues"
          value={report.complaints.length}
          hint={`${critical} critical · ${high} high`}
          accent="text-amber-300"
        />
        <Stat
          label="Advertisements"
          value={report.advertisements.length}
          hint={`${report.elapsedMs} ms inference`}
          accent="text-sky-300"
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <SectionTitle
            title="Sentiment of genuine reviews"
            description="Fake and AI-generated reviews are excluded"
          />
          <SentimentDonut distribution={summary.sentimentDistribution} />
        </Card>
        <Card className="lg:col-span-3">
          <SectionTitle
            title="Aspect-based sentiment"
            description="How often each aspect is praised or criticised"
          />
          <AspectBars distribution={summary.aspectDistribution} />
        </Card>
      </div>
    </div>
  );
}
