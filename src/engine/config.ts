export const AUTHENTICITY = {
  aiThreshold: 0.7,
  fakeThreshold: 0.55,
  duplicateSimilarity: 0.92,
  modelWeight: 0.7,
  reliability: {
    duplicate: 0.9,
    rating_mismatch: 0.6,
    promotional: 0.6,
    cross_modal: 0.45,
    reviewer_burst: 0.5,
  },
} as const;

export const PRIORITY = {
  frequencyWeight: 0.45,
  intensityWeight: 0.25,
  criticalWeight: 0.2,
  verificationWeight: 0.1,
  criticalThreshold: 0.75,
  highThreshold: 0.5,
  mediumThreshold: 0.3,
  visualDefectThreshold: 0.5,
  maxSamples: 3,
} as const;

export const FUSION = {
  textAudioRange: [0.1, 0.5] as const,
  consistencyThreshold: 0.5,
} as const;

export const ANALYSIS = {
  aspectNeutralBand: 0.15,
  sentimentNeutralBand: 0.05,
} as const;

export const MODELS = {
  textEncoder: "sentence-transformers/all-distilroberta-v1",
  sentiment: "cardiffnlp/twitter-roberta-base-sentiment-latest",
  aspectSentiment: "yangheng/deberta-v3-base-absa-v1.1",
  aiDetector: "openai-community/roberta-base-openai-detector",
  speechRecognition: "openai/whisper-small",
  speechEncoder: "facebook/wav2vec2-base",
  visionLanguage: "openai/clip-vit-base-patch32",
  generator: "google/flan-t5-base",
} as const;
