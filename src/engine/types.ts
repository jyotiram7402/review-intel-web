export type Sentiment = "positive" | "neutral" | "negative";

export type AuthenticityLabel = "genuine" | "fake" | "ai_generated";

export type PriorityLevel = "critical" | "high" | "medium" | "low";

export interface ReviewInput {
  reviewId: string;
  productId: string;
  text?: string | null;
  rating?: number | null;
  reviewerId?: string | null;
  transcript?: string | null;
  imageDefect?: number | null;
  imageFinding?: string | null;
}

export interface SentimentScore {
  label: Sentiment;
  confidence: number;
  polarity: number;
}

export interface AspectSentiment {
  aspect: string;
  sentiment: Sentiment;
  polarity: number;
  confidence: number;
  evidence: string;
}

export interface ConsistencyReport {
  textAudio: number | null;
  textImage: number | null;
  score: number;
  consistent: boolean;
}

export interface VisualFindings {
  defectProbability: number;
  topFinding: string | null;
  scores: Record<string, number>;
}

export interface AuthenticityResult {
  label: AuthenticityLabel;
  aiProbability: number;
  fakeProbability: number;
  signals: Record<string, number>;
}

export interface ReviewAnalysis {
  reviewId: string;
  productId: string;
  reviewerId: string | null;
  rating: number | null;
  text: string;
  transcript: string | null;
  sentiment: SentimentScore;
  aspects: AspectSentiment[];
  authenticity: AuthenticityResult;
  consistency: ConsistencyReport;
  visual: VisualFindings | null;
}

export interface AdvertisementContent {
  productId: string;
  headline: string;
  tagline: string;
  body: string;
  highlights: string[];
  testimonials: string[];
  supportingReviews: number;
}

export interface ComplaintIssue {
  productId: string;
  aspect: string;
  grievanceCount: number;
  severityScore: number;
  priority: PriorityLevel;
  intensity: number;
  verifiedCount: number;
  criticalTerms: string[];
  sampleComplaints: string[];
  recommendedMeasures: string[];
  reviewIds: string[];
}

export interface ReportSummary {
  totalReviews: number;
  genuine: number;
  fake: number;
  aiGenerated: number;
  sentimentDistribution: Record<Sentiment, number>;
  aspectDistribution: Record<string, Record<string, number>>;
}

export interface IntelligenceReport {
  summary: ReportSummary;
  reviews: ReviewAnalysis[];
  advertisements: AdvertisementContent[];
  complaints: ComplaintIssue[];
  elapsedMs: number;
  generatedAt: string;
}

export const SENTIMENTS: readonly Sentiment[] = ["positive", "neutral", "negative"];

export const NEUTRAL_SCORE: SentimentScore = { label: "neutral", confidence: 0, polarity: 0 };
