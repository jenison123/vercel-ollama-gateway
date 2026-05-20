import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { AppConfig, ModelConfig } from "./types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

let cachedConfig: AppConfig | null = null;

export function loadConfig(): AppConfig {
  if (!cachedConfig) {
    const raw = readFileSync(join(__dirname, "..", "config.json"), "utf8");
    cachedConfig = JSON.parse(raw) as AppConfig;
  }

  return cachedConfig;
}

export function getAllowedModels(): ModelConfig[] {
  return loadConfig().models;
}

export function isModelAllowed(modelId: string): boolean {
  return getAllowedModels().some((model) => model.id === modelId);
}
