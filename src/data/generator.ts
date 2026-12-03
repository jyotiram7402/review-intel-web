import type { Aspect } from "@/engine/catalog";
import type { ReviewInput } from "@/engine/types";

export interface Product {
  id: string;
  name: string;
  category: string;
  noun: string;
  code: string;
}

export const PRODUCTS: Product[] = [
  { id: "SMARTWATCH-X1", name: "Smartwatch X1", category: "Wearables", noun: "watch", code: "SW" },
  { id: "EARBUDS-Z2", name: "Earbuds Z2", category: "Audio", noun: "earbuds", code: "EB" },
  { id: "BLENDER-PRO-900", name: "Blender Pro 900", category: "Kitchen", noun: "blender", code: "BL" },
  { id: "LAPTOP-AIR-14", name: "Laptop Air 14", category: "Computing", noun: "laptop", code: "LP" },
  { id: "ROBOVAC-S5", name: "RoboVac S5", category: "Home", noun: "vacuum", code: "RV" },
  { id: "AIRFRYER-7L", name: "AirFryer 7L", category: "Kitchen", noun: "air fryer", code: "AF" },
];

class Random {
  private state: number;

  constructor(seed: number) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let value = this.state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }

  chance(probability: number): boolean {
    return this.next() < probability;
  }

  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }

  sample<T>(items: readonly T[], count: number): T[] {
    const pool = [...items];
    const chosen: T[] = [];
    while (chosen.length < count && pool.length) {
      chosen.push(pool.splice(Math.floor(this.next() * pool.length), 1)[0]);
    }
    return chosen;
  }
}

const POSITIVE: Record<Aspect, readonly string[]> = {
  quality: [
    "The build quality of the {noun} feels premium and solid.",
    "Materials feel sturdy and the finish is flawless.",
    "Well made, no creaks or loose parts anywhere.",
    "Craftsmanship is excellent for this price range.",
  ],
  durability: [
    "Still works like new after six months of daily use.",
    "Dropped it twice and it is still going strong, very durable.",
    "Survived a year of rough handling without a scratch.",
    "Built to last, no wear and tear so far.",
  ],
  performance: [
    "Performance is fast and the {noun} is very responsive.",
    "Powerful and accurate, it does exactly what it promises.",
    "Zero lag, everything feels quick and smooth.",
    "The display is sharp and the sound is crisp.",
  ],
  battery: [
    "Battery easily lasts several days on one charge.",
    "Charging is quick and the battery never drains unexpectedly.",
    "Battery life is excellent, I charge it once a week.",
    "The charger works great and the battery stays cool.",
  ],
  price: [
    "Great value for the price.",
    "Affordable and worth every penny.",
    "Fair price for what you get, a real deal.",
    "Costs less than the competition and performs better.",
  ],
  delivery: [
    "Delivery was fast and arrived a day early.",
    "Shipped quickly and the courier was polite.",
    "Arrived on time with tracking updates all the way.",
    "Dispatch was prompt and delivery was smooth.",
  ],
  packaging: [
    "Packaging was neat, sealed and secure.",
    "The box arrived in perfect condition, well packed.",
    "Nice packaging with protective inserts inside.",
    "Everything was sealed properly and nothing was missing.",
  ],
  customer_service: [
    "Customer service replied within an hour and solved my issue.",
    "Support was friendly and the warranty claim was quick.",
    "Had a question and the helpline was very helpful.",
    "Replacement was handled fast by customer support.",
  ],
  usability: [
    "Setup took two minutes, very easy to use.",
    "The app is intuitive and pairing was instant.",
    "Instructions are clear and installation was effortless.",
    "User friendly interface, my parents figured it out quickly.",
  ],
  design: [
    "Slim design and a comfortable fit.",
    "Looks stylish and the color is gorgeous.",
    "Lightweight, compact and the size is just right.",
    "Love the look, the design is beautiful.",
  ],
  safety: [
    "Feels safe to use around kids.",
    "Runs cool and never gets hot, feels very safe.",
  ],
};

const NEGATIVE: Record<Aspect, readonly string[]> = {
  quality: [
    "Build quality is poor, the {noun} feels cheap and flimsy.",
    "Materials feel cheap and the finish was scratched out of the box.",
    "Poorly made, the plastic creaks and flexes.",
    "Quality is disappointing for the price.",
  ],
  durability: [
    "It stopped working after three weeks.",
    "The {noun} broke within a month, not durable at all.",
    "Cracked after a small drop, very fragile.",
    "Fell apart after two months of light use, defective unit.",
  ],
  performance: [
    "Performance is slow and laggy.",
    "Constantly lags and freezes, very frustrating.",
    "Not accurate at all, readings are all over the place.",
    "The display is dim and the sound is muffled.",
  ],
  battery: [
    "Battery drains in a few hours.",
    "Charging is painfully slow and the battery dies quickly.",
    "Battery life is terrible, barely lasts a day.",
    "The charger stopped working and the battery drains overnight.",
  ],
  price: [
    "Overpriced for what it offers.",
    "Too expensive, not worth the money.",
    "Price is ridiculous compared to similar products.",
    "Not good value, I regret paying this much.",
  ],
  delivery: [
    "Delivery was delayed by over a week.",
    "Shipping was late and the courier was rude.",
    "Arrived two weeks late with no tracking updates.",
    "Delivery was a mess, the package went missing first.",
  ],
  packaging: [
    "The box arrived crushed and damaged.",
    "Packaging was torn and the seal was broken.",
    "Poor packaging, the item was rattling inside the box.",
    "Box was dented and wet when it arrived.",
  ],
  customer_service: [
    "Customer service never replied to my refund request.",
    "Support kept me waiting for days and the refund still has not arrived.",
    "Warranty claim was ignored, really disappointing support.",
    "The helpline was rude and unhelpful.",
  ],
  usability: [
    "Setup was confusing and the instructions are useless.",
    "The app keeps disconnecting and pairing is a struggle.",
    "Installation was complicated and the manual is wrong.",
    "Interface is clunky and hard to use.",
  ],
  design: [
    "Uncomfortable to hold and the grip feels loose.",
    "Looks ugly in person and the color is different from the photos.",
    "Too bulky and heavy for daily use.",
    "Design is awkward and the size is wrong.",
  ],
  safety: [],
};

const SAFETY: Record<string, readonly string[]> = {
  "SMARTWATCH-X1": [
    "It started overheating while charging and the back got dangerously hot.",
    "Got so hot on the charger that I smelled burning plastic.",
    "The watch overheats after the update and left a burn mark on my wrist.",
  ],
  "EARBUDS-Z2": [
    "Left earbud got hot in my ear and the case was overheating while charging.",
    "The charging case started smoking on my desk, really unsafe.",
  ],
  "BLENDER-PRO-900": [
    "Motor started sparking and I saw smoke coming out of the base.",
    "Smelled burning after two minutes and the jar got hot, dangerous.",
    "The base overheated and melted near the switch, it is a fire hazard.",
  ],
  "LAPTOP-AIR-14": [
    "Overheating under light load, the bottom gets too hot to touch.",
    "Charger gets dangerously hot and started smelling burnt.",
  ],
  "ROBOVAC-S5": [
    "Battery overheated during charging and the dock melted slightly.",
    "It kept running into the heater and the bumper started smoking.",
  ],
  "AIRFRYER-7L": [
    "Smoke came out of the back and the burning smell filled the kitchen.",
    "The handle got hot enough to burn my hand, unsafe design.",
    "Heating element sparked and the basket coating is peeling, toxic fumes.",
  ],
};

const SAFETY_FOLLOW_UP = [
  "Terrible experience, I stopped using it.",
  "Returned it immediately, not safe.",
  "Awful, I expected much better.",
];

const POSITIVE_CLOSERS = [
  "Would buy again.",
  "Happy with it.",
  "No complaints so far.",
  "Recommended.",
  "Using it daily for a month now.",
];

const NEGATIVE_CLOSERS = [
  "Would not buy again.",
  "Returning it.",
  "Not happy at all.",
  "Save your money.",
  "Very disappointed.",
];

const MIXED = [
  ["Sound is great and the fit is comfortable.", "Battery drains in a few hours though."],
  ["Setup was easy and the app is intuitive.", "Delivery was delayed by over a week."],
  ["Design looks stylish.", "Build quality feels cheap for the price."],
  ["Performance is fast and smooth.", "Customer service was slow to reply about my refund."],
  ["Great value for the price.", "The box arrived crushed and the manual was missing."],
];

const AI_STYLE = [
  "This {noun} is a game-changer for my daily routine. The sleek design blends seamlessly with any setting. Furthermore, the performance is a testament to quality engineering. Overall, it delivers unparalleled results every day. In conclusion, I highly recommend this top-notch device.",
  "In today's fast-paced world, this {noun} stands out as a must-have. It boasts a sleek design and seamless functionality. Moreover, the build quality exceeded my expectations in every way. Additionally, the user experience is unparalleled. Whether you're a beginner or an expert, look no further.",
  "This product truly elevates the everyday experience. The {noun} boasts top-notch craftsmanship and seamless performance. Furthermore, it is worth noting that the value is exceptional. Overall, it exceeded my expectations completely. In conclusion, a must-have for anyone.",
  "Delve into a new level of convenience with this {noun}. It seamlessly integrates into any lifestyle with its sleek design. Moreover, the performance is a testament to thoughtful engineering. Additionally, the quality is unparalleled at this price. Overall, I highly recommend it.",
];

const PROMOTIONAL = [
  "Best product ever!!! BUY NOW and use my code SAVE20 for a discount!!!",
  "Five stars, must buy! Limited offer, click here and don't miss it!!!",
  "AMAZING DEAL, follow me and DM me for a promo code!!! Best in the world!!!",
  "BUY NOW!!! Best product ever, use my code DEAL10 today!!!",
];

const MISMATCH = [
  "Terrible {noun}, broke on day one and support ignored me. Worst purchase ever.",
  "Awful quality and it stopped working in a week. Total waste of money.",
  "Horrible, the {noun} overheats and the refund was refused. Never again.",
];

const BURST = [
  "Great {noun}, love it.",
  "Works perfectly, five stars from me.",
  "Excellent, exactly as described.",
  "Superb {noun}, buying another one.",
  "Best {noun} I have owned, five stars.",
];

const VOICE_OPENERS = [
  "Hi, quick voice review.",
  "Okay so here is my honest take.",
  "Just recording this after a few weeks of use.",
];

const DEFECT_FOR_ASPECT: Partial<Record<Aspect, string>> = {
  durability: "a photo of a broken product",
  quality: "a photo of a cracked or scratched product",
  packaging: "a photo of a damaged package",
  battery: "a photo of a burnt or melted product",
};

const POSITIVE_ASPECTS = (Object.keys(POSITIVE) as Aspect[]).filter(
  (aspect) => aspect !== "safety",
);
const NEGATIVE_ASPECTS = (Object.keys(NEGATIVE) as Aspect[]).filter(
  (aspect) => NEGATIVE[aspect].length > 0,
);

interface Builder {
  product: Product;
  rng: Random;
  sequence: number;
  reviews: ReviewInput[];
}

function fill(template: string, product: Product): string {
  return template.replace(/\{noun\}/g, product.noun);
}

function reviewerId(rng: Random): string {
  return `U${rng.int(1000, 9999)}`;
}

function nextId(builder: Builder): string {
  builder.sequence += 1;
  return `${builder.product.code}-${String(builder.sequence).padStart(3, "0")}`;
}

function push(builder: Builder, review: Omit<ReviewInput, "reviewId" | "productId">): ReviewInput {
  const record: ReviewInput = {
    reviewId: nextId(builder),
    productId: builder.product.id,
    ...review,
  };
  builder.reviews.push(record);
  return record;
}

function asVoice(builder: Builder, sentences: string[]): Pick<ReviewInput, "text" | "transcript"> {
  const opener = builder.rng.pick(VOICE_OPENERS);
  return { text: null, transcript: `${opener} ${sentences.join(" ")}` };
}

function addPositive(builder: Builder, count: number): void {
  const { rng, product } = builder;
  for (let index = 0; index < count; index += 1) {
    const aspects = rng.sample(POSITIVE_ASPECTS, rng.int(1, 2));
    const sentences = aspects.map((aspect) => fill(rng.pick(POSITIVE[aspect]), product));
    if (rng.chance(0.4)) {
      sentences.push(rng.pick(POSITIVE_CLOSERS));
    }
    const media = rng.chance(0.12) ? asVoice(builder, sentences) : { text: sentences.join(" ") };
    push(builder, {
      reviewerId: reviewerId(rng),
      rating: aspects.length > 1 || rng.chance(0.6) ? 5 : 4,
      ...media,
      ...(rng.chance(0.08)
        ? { imageDefect: Number((0.04 + rng.next() * 0.14).toFixed(2)) }
        : {}),
    });
  }
}

function addNegative(builder: Builder, count: number): void {
  const { rng, product } = builder;
  for (let index = 0; index < count; index += 1) {
    const aspects = rng.sample(NEGATIVE_ASPECTS, rng.int(1, 2));
    const sentences = aspects.map((aspect) => fill(rng.pick(NEGATIVE[aspect]), product));
    if (rng.chance(0.45)) {
      sentences.push(rng.pick(NEGATIVE_CLOSERS));
    }
    const defectAspect = aspects.find((aspect) => DEFECT_FOR_ASPECT[aspect]);
    const media = rng.chance(0.15) ? asVoice(builder, sentences) : { text: sentences.join(" ") };
    push(builder, {
      reviewerId: reviewerId(rng),
      rating: rng.chance(0.6) ? 1 : 2,
      ...media,
      ...(defectAspect && rng.chance(0.55)
        ? {
            imageDefect: Number((0.55 + rng.next() * 0.4).toFixed(2)),
            imageFinding: DEFECT_FOR_ASPECT[defectAspect],
          }
        : {}),
    });
  }
}

function addMixed(builder: Builder, count: number): void {
  const { rng } = builder;
  for (const pair of rng.sample(MIXED, count)) {
    push(builder, { reviewerId: reviewerId(rng), rating: 3, text: pair.join(" ") });
  }
}

function addSafety(builder: Builder): void {
  const { rng, product } = builder;
  const incidents = SAFETY[product.id] ?? [];
  for (const incident of incidents) {
    const sentences = [incident, rng.pick(SAFETY_FOLLOW_UP)];
    push(builder, {
      reviewerId: reviewerId(rng),
      rating: 1,
      text: sentences.join(" "),
      ...(rng.chance(0.6)
        ? {
            imageDefect: Number((0.7 + rng.next() * 0.28).toFixed(2)),
            imageFinding: "a photo of a burnt or melted product",
          }
        : {}),
    });
  }
}

function addDuplicates(builder: Builder, count: number): void {
  const { rng } = builder;
  const originals = builder.reviews.filter((review) => review.text && (review.rating ?? 0) >= 4);
  for (const original of rng.sample(originals, count)) {
    push(builder, { reviewerId: reviewerId(rng), rating: original.rating, text: original.text });
  }
}

function addAiGenerated(builder: Builder, count: number): void {
  const { rng, product } = builder;
  for (const template of rng.sample(AI_STYLE, count)) {
    push(builder, { reviewerId: reviewerId(rng), rating: 5, text: fill(template, product) });
  }
}

function addPromotional(builder: Builder, count: number): void {
  const { rng } = builder;
  for (const text of rng.sample(PROMOTIONAL, count)) {
    push(builder, { reviewerId: reviewerId(rng), rating: 5, text });
  }
}

function addRatingMismatch(builder: Builder): void {
  const { rng, product } = builder;
  push(builder, { reviewerId: reviewerId(rng), rating: 5, text: fill(rng.pick(MISMATCH), product) });
}

function addReviewerBurst(builder: Builder): void {
  const { rng, product } = builder;
  const reviewer = reviewerId(rng);
  for (const template of rng.sample(BURST, 4)) {
    push(builder, { reviewerId: reviewer, rating: 5, text: fill(template, product) });
  }
}

export function generateProductReviews(product: Product, index: number): ReviewInput[] {
  const builder: Builder = {
    product,
    rng: new Random(0x9e3779b9 + index * 7919),
    sequence: 0,
    reviews: [],
  };
  addPositive(builder, 24);
  addNegative(builder, 12);
  addMixed(builder, 3);
  addSafety(builder);
  addDuplicates(builder, 2);
  addAiGenerated(builder, 2);
  addPromotional(builder, 2);
  addRatingMismatch(builder);
  addReviewerBurst(builder);
  return builder.reviews;
}

export function generateDataset(): ReviewInput[] {
  return PRODUCTS.flatMap((product, index) => generateProductReviews(product, index));
}
