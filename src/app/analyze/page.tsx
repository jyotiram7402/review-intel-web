import type { Metadata } from "next";

import { Workbench } from "@/components/workbench/workbench";

export const metadata: Metadata = {
  title: "Workbench · Review Intelligence",
};

export default function AnalyzePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Workbench</h1>
        <p className="mt-1 text-sm text-slate-400">
          Run the multimodal pipeline on the sample dataset, your own file or a single review with
          voice and photo.
        </p>
      </div>
      <Workbench />
    </div>
  );
}
