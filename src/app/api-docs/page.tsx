import type { Metadata } from "next";

import { Card, SectionTitle } from "@/components/ui";

export const metadata: Metadata = {
  title: "API · Review Intelligence",
};

const ENDPOINTS = [
  { method: "GET", path: "/api/health", description: "Service status and configured models" },
  {
    method: "GET",
    path: "/api/dataset?productId=&format=csv",
    description: "Sample dataset as JSON or CSV, optionally for one product",
  },
  {
    method: "GET",
    path: "/api/analyze?productId=",
    description: "Analyze the sample dataset",
  },
  {
    method: "POST",
    path: "/api/analyze",
    description: "Analyze a batch of reviews sent as JSON",
  },
  { method: "GET", path: "/api/runs", description: "Saved analysis runs (needs Supabase)" },
  { method: "GET", path: "/api/runs/{id}", description: "One saved run with its full report" },
];

const REQUEST = `curl -X POST https://your-deployment.vercel.app/api/analyze \\
  -H "Content-Type: application/json" \\
  -d '{
    "reviews": [
      {
        "reviewId": "1",
        "productId": "SMARTWATCH-X1",
        "rating": 1,
        "text": "Battery overheats while charging and the strap broke in a week."
      }
    ]
  }'`;

const RESPONSE = `{
  "summary": { "totalReviews": 1, "genuine": 1, "fake": 0, "aiGenerated": 0, ... },
  "reviews": [
    {
      "reviewId": "1",
      "sentiment": { "label": "negative", "confidence": 0.84, "polarity": -0.84 },
      "aspects": [
        { "aspect": "battery", "sentiment": "negative", "polarity": -0.84, ... },
        { "aspect": "durability", "sentiment": "negative", ... }
      ],
      "authenticity": { "label": "genuine", "aiProbability": 0.07, "fakeProbability": 0.0, ... }
    }
  ],
  "advertisements": [],
  "complaints": [
    {
      "productId": "SMARTWATCH-X1",
      "aspect": "battery",
      "priority": "high",
      "severityScore": 0.71,
      "criticalTerms": ["overheats"],
      "recommendedMeasures": [
        "Assign an owner and resolve within the current sprint",
        "Perform thermal and battery-cell testing on the affected lot",
        ...
      ]
    }
  ]
}`;

export default function ApiDocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">REST API</h1>
        <p className="mt-1 text-sm text-slate-400">
          The same pipeline that powers the workbench, available over HTTP.
        </p>
      </div>
      <Card padding="p-0">
        <table className="w-full text-sm">
          <thead className="text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Method</th>
              <th className="px-4 py-3 font-medium">Endpoint</th>
              <th className="px-4 py-3 font-medium">Description</th>
            </tr>
          </thead>
          <tbody>
            {ENDPOINTS.map((endpoint) => (
              <tr key={`${endpoint.method} ${endpoint.path}`} className="border-t border-white/5">
                <td className="px-4 py-3 font-mono text-xs text-indigo-300">{endpoint.method}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-200">{endpoint.path}</td>
                <td className="px-4 py-3 text-slate-400">{endpoint.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <SectionTitle title="Request" description="Fields: reviewId, productId, text, rating, reviewerId, transcript, imageDefect" />
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-300 scrollbar-thin">
            {REQUEST}
          </pre>
        </Card>
        <Card>
          <SectionTitle title="Response" description="Abbreviated" />
          <pre className="overflow-x-auto rounded-lg bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-300 scrollbar-thin">
            {RESPONSE}
          </pre>
        </Card>
      </div>
    </div>
  );
}
