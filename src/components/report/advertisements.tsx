"use client";

import { Megaphone, Quote } from "lucide-react";

import { Card, Empty } from "@/components/ui";
import { PRODUCTS } from "@/data/generator";
import type { AdvertisementContent } from "@/engine/types";

export function productName(productId: string): string {
  return PRODUCTS.find((product) => product.id === productId)?.name ?? productId;
}

export function AdvertisementCard({ advertisement }: { advertisement: AdvertisementContent }) {
  return (
    <Card className="flex flex-col gap-4 border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-slate-900/60 to-slate-900/60">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-emerald-300">
          {productName(advertisement.productId)}
        </span>
        <span className="flex items-center gap-1 text-xs text-slate-400">
          <Megaphone className="h-3.5 w-3.5" />
          {advertisement.supportingReviews} supporting reviews
        </span>
      </div>
      <div>
        <h3 className="text-xl font-semibold text-white">{advertisement.headline}</h3>
        <p className="mt-1 text-sm text-emerald-200/80">{advertisement.tagline}</p>
      </div>
      <p className="text-sm leading-relaxed text-slate-200">{advertisement.body}</p>
      {advertisement.highlights.length ? (
        <ul className="grid gap-1.5 text-sm text-slate-300 sm:grid-cols-2">
          {advertisement.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-2">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
              {highlight}
            </li>
          ))}
        </ul>
      ) : null}
      {advertisement.testimonials.length ? (
        <div className="space-y-2 border-t border-white/5 pt-3">
          {advertisement.testimonials.map((testimonial) => (
            <p key={testimonial} className="flex items-start gap-2 text-sm italic text-slate-300">
              <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-300" />
              {testimonial}
            </p>
          ))}
        </div>
      ) : null}
    </Card>
  );
}

export function Advertisements({ advertisements }: { advertisements: AdvertisementContent[] }) {
  if (advertisements.length === 0) {
    return <Empty>No genuine positive reviews to build advertisement content from.</Empty>;
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {advertisements.map((advertisement) => (
        <AdvertisementCard key={advertisement.productId} advertisement={advertisement} />
      ))}
    </div>
  );
}
