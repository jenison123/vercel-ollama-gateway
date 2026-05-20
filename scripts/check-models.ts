import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = join(__dirname, "..", "config.json");

const OLLAMA_API_KEY = process.env.OLLAMA_API_KEY;
const MODELS_URL = "https://ollama.com/v1/models";
const CHAT_URL = "https://ollama.com/api/chat";
const CONCURRENCY = 4;
const TEST_PROMPT = "Reply with exactly: ok";

interface OpenAiModel {
  id: string;
}

interface ModelsResponse {
  data: OpenAiModel[];
}

interface ModelConfig {
  id: string;
  label: string;
}

interface AppConfig {
  models: ModelConfig[];
}

function toLabel(id: string): string {
  return id
    .split(/[:_-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

async function fetchModels(): Promise<string[]> {
  const response = await fetch(MODELS_URL, {
    headers: { Authorization: `Bearer ${OLLAMA_API_KEY}` },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch models: ${response.status} ${await response.text()}`);
  }

  const data = (await response.json()) as ModelsResponse;
  return data.data.map((model) => model.id).sort();
}

async function testModel(modelId: string): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 120_000);

  try {
    const response = await fetch(CHAT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OLLAMA_API_KEY}`,
      },
      body: JSON.stringify({
        model: modelId,
        messages: [{ role: "user", content: TEST_PROMPT }],
        stream: false,
      }),
      signal: controller.signal,
    });

    const text = await response.text();

    if (!response.ok) {
      console.log(`  ✗ ${modelId} — HTTP ${response.status}: ${text.slice(0, 120)}`);
      return false;
    }

    const data = JSON.parse(text) as { message?: { content?: string } };
    const content = data.message?.content?.trim();

    if (!content) {
      console.log(`  ✗ ${modelId} — empty response`);
      return false;
    }

    console.log(`  ✓ ${modelId} — "${content.slice(0, 40)}"`);
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.log(`  ✗ ${modelId} — ${message}`);
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function runPool<T, R>(
  items: T[],
  worker: (item: T) => Promise<R>,
  concurrency: number,
): Promise<R[]> {
  const results: R[] = [];
  let index = 0;

  async function next(): Promise<void> {
    const current = index++;
    if (current >= items.length) return;

    results[current] = await worker(items[current]);
    await next();
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, () => next()),
  );

  return results;
}

async function main(): Promise<void> {
  if (!OLLAMA_API_KEY) {
    console.error("Set OLLAMA_API_KEY environment variable.");
    process.exit(1);
  }

  console.log("Fetching models from ollama.com/v1/models...");
  const modelIds = await fetchModels();
  console.log(`Found ${modelIds.length} models. Testing chat access...\n`);

  const results = await runPool(modelIds, testModel, CONCURRENCY);
  const available = modelIds.filter((_, i) => results[i]);

  const config: AppConfig = {
    models: available.map((id) => ({ id, label: toLabel(id) })),
  };

  writeFileSync(CONFIG_PATH, `${JSON.stringify(config, null, 2)}\n`, "utf8");

  console.log(`\nDone: ${available.length}/${modelIds.length} models available.`);
  console.log(`Updated ${CONFIG_PATH}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
