"use client";

import { DEFECT_FINDINGS } from "@/engine/catalog";

export interface ImageInspection {
  defectProbability: number;
  finding: string;
  scores: Record<string, number>;
  previewUrl: string;
}

const SIZE = 96;

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not read the image"));
    image.src = url;
  });
}

export async function inspectImageFile(file: File): Promise<ImageInspection> {
  const previewUrl = URL.createObjectURL(file);
  const image = await loadImage(previewUrl);
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available");
  }
  context.drawImage(image, 0, 0, SIZE, SIZE);
  const { data } = context.getImageData(0, 0, SIZE, SIZE);
  const pixels = SIZE * SIZE;
  const luminance = new Float32Array(pixels);
  let dark = 0;
  let warm = 0;
  for (let index = 0; index < pixels; index += 1) {
    const red = data[index * 4];
    const green = data[index * 4 + 1];
    const blue = data[index * 4 + 2];
    const value = 0.299 * red + 0.587 * green + 0.114 * blue;
    luminance[index] = value;
    if (value < 60) {
      dark += 1;
    }
    if (red > green + 30 && red > blue + 40) {
      warm += 1;
    }
  }
  let edges = 0;
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE - 1; x += 1) {
      if (Math.abs(luminance[y * SIZE + x] - luminance[y * SIZE + x + 1]) > 40) {
        edges += 1;
      }
    }
  }
  const darkShare = dark / pixels;
  const warmShare = warm / pixels;
  const edgeShare = edges / (SIZE * (SIZE - 1));
  const features = {
    dark: clamp(darkShare / 0.5),
    warm: clamp(warmShare / 0.3),
    edges: clamp(edgeShare / 0.25),
  };
  const scores: Record<string, number> = {
    [DEFECT_FINDINGS[0]]: clamp(0.55 * features.edges + 0.35 * features.dark),
    [DEFECT_FINDINGS[1]]: clamp(0.8 * features.edges + 0.1 * features.dark),
    [DEFECT_FINDINGS[2]]: clamp(0.4 * features.edges + 0.2 * (1 - features.warm)),
    [DEFECT_FINDINGS[3]]: clamp(0.55 * features.warm + 0.45 * features.dark),
    [DEFECT_FINDINGS[4]]: clamp(0.3 * features.dark + 0.2 * (1 - features.warm)),
  };
  const [finding, best] = Object.entries(scores).reduce((top, entry) =>
    entry[1] > top[1] ? entry : top,
  );
  return {
    defectProbability: Number(clamp(0.08 + 0.85 * best).toFixed(2)),
    finding,
    scores: Object.fromEntries(
      Object.entries(scores).map(([name, value]) => [name, Number(value.toFixed(2))]),
    ),
    previewUrl,
  };
}
