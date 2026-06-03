// llm-hedge: an execution layer that hides LLM tail latency with hedging,
// speculation, prefetch, and cancellation.
//
// The runtime primitives are organized by category and re-exported here so
// consumers import from a single entry point (`llm-hedge`).

export { sleep, abortError, throwIfAborted, mergeAbortSignals } from "./abort.js";
export { tryParseJson, parseJsonObject } from "./json.js";
export { createLlmQueue } from "./queue.js";
export type { LlmQueue, LlmQueueOptions, LlmRequestInfo, LlmTraceEvent } from "./queue.js";
export {
  createLlmClient,
  completeWithRetry,
  isRetryableError,
  defaultRetryDelayMs,
  DEFAULT_LLM_RETRIES,
  DEFAULT_LLM_ATTEMPTS,
  DEFAULT_LLM_BACKOFF_MS
} from "./client.js";
export type { CompleteWithRetryOptions } from "./client.js";
export { raceCandidates, hedge } from "./race.js";
export type { RaceCandidatesOptions, RaceLosersInfo, HedgeOptions } from "./race.js";
export { mapConcurrentUnordered } from "./pool.js";
export type { MapConcurrentUnorderedOptions, MapConcurrentUnorderedResult } from "./pool.js";
