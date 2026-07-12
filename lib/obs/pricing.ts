/**
 * Model price table (USD per 1M tokens) and cost helpers.
 *
 * Mirrors the accounting the agent runtime does in `agent/usage_pricing.py`
 * (input/output token pricing per model). Kept here so the viewing surface can
 * recompute or backfill cost when an emitter reports tokens but no dollars.
 */
import type { TokenUsage } from "./types";

export interface ModelPrice {
  /** USD per 1M input (prompt) tokens */
  input: number;
  /** USD per 1M output (completion) tokens */
  output: number;
}

export const MODEL_PRICES: Record<string, ModelPrice> = {
  "gpt-5.5": { input: 1.25, output: 10 },
  "gpt-5.5-reasoning": { input: 3.5, output: 21 },
  "gpt-5-mini": { input: 0.25, output: 2 },
  "claude-opus-4-8": { input: 5, output: 25 },
  "claude-sonnet-5": { input: 3, output: 15 },
  "claude-haiku-4-5": { input: 0.8, output: 4 },
  // local models (ollama) — nominal small-model pricing so cost views populate
  "llama3.2": { input: 0.1, output: 0.4 },
  "llama3.2:latest": { input: 0.1, output: 0.4 },
  "deepseek-v3.2": { input: 0.28, output: 0.42 },
  // fallback used when a model isn't in the table
  default: { input: 1.5, output: 8 },
};

export function priceFor(model?: string | null): ModelPrice {
  if (model && MODEL_PRICES[model]) return MODEL_PRICES[model];
  return MODEL_PRICES.default;
}

/** Cost of a single completion given its token usage. */
export function costOf(model: string | null | undefined, tokens: TokenUsage): number {
  const p = priceFor(model);
  return (tokens.prompt * p.input + tokens.completion * p.output) / 1_000_000;
}

export const KNOWN_MODELS = Object.keys(MODEL_PRICES).filter((m) => m !== "default");
