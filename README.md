# llm-hedge

## ライブラリ概要

- LLM 呼び出しの tail latency を hedging、speculation、bounded concurrency、cancellation で隠す TypeScript ライブラリ
- Anthropic-compatible な `baseURL` に向けたクライアント生成と、Message API completion の retry / timeout / queue 実行を提供
- ライブラリは race、queue、retry、abort、JSON extraction の仕組みだけを持ち、候補選択や採用判定などの policy は呼び出し側が決める
- Node.js 18+、ESM、`@anthropic-ai/sdk` peer dependency の小さな runtime package

## ライブラリの仕様と挙動

- `hedge` は同じ async 処理を `slots` 本同時に走らせ、最初に成功した値を返して残りを abort する
- `raceCandidates` は異なる候補を同時に走らせ、最初に成功した `{ item, value }` を返して未完了候補を abort する
- race 系 primitive は、全 attempt が失敗した場合だけ reject し、外部 `AbortSignal` で全 attempt を中断できる
- `mapConcurrentUnordered` は bounded pool を保ちながら、完了した順にすべての結果を async generator で返す
- `createLlmQueue` は concurrency と request start 間隔を制限し、待機中の request は `AbortSignal` で slot 消費前に取り下げられる
- queue は `queued`、`started`、`finished`、`aborted_waiting` の trace event を `onTrace` に渡す
- `completeWithRetry` は attempt ごとに queue slot を取り、LLM request を timeout と外部 cancellation に race させ、slot を必ず release する
- retry default は 429、5xx、`ECONNRESET` などの一時的エラーだけを対象にし、timeout と cancellation は terminal error として扱う
- JSON helper は strict parse を先に試し、失敗時は text 内の最初の `{...}` span から object を抽出する

## 利用イメージ

```ts
import {
  completeWithRetry,
  createLlmClient,
  createLlmQueue,
  hedge,
  raceCandidates
} from "llm-hedge";
```

```text
Application policy
  -> candidate selection / result acceptance / metrics
  -> llm-hedge
       -> queue admission
       -> hedge or speculative race
       -> retry and timeout gate
       -> Anthropic-compatible client
```

## 公開 API

| Export | 役割 |
| --- | --- |
| `hedge` | 同じ処理を複数本走らせて最初の成功を採用 |
| `raceCandidates` | 異なる候補を競争させて最初の成功を採用 |
| `mapConcurrentUnordered` | bounded concurrency で全結果を完了順に yield |
| `createLlmQueue` | concurrency / min interval 付き admission queue |
| `createLlmClient` | SDK retry を無効にした Anthropic-compatible client |
| `completeWithRetry` | queue、timeout、external abort、retry をまとめた 1 completion |
| `isRetryableError`, `defaultRetryDelayMs` | default retry policy |
| `mergeAbortSignals`, `throwIfAborted`, `abortError`, `sleep` | cancellation / timing utility |
| `parseJsonObject`, `tryParseJson` | tolerant JSON object extraction |

## 構成

- `src/race.ts`: `hedge` と `raceCandidates`
- `src/queue.ts`: cancellable admission queue と trace event
- `src/client.ts`: Anthropic-compatible client、retry classifier、completion wrapper
- `src/pool.ts`: completion-order bounded pool
- `src/abort.ts`: abort signal と timing utility
- `src/json.ts`: LLM output 向け JSON object extraction
- `src/index.ts`: package entrypoint と public exports
- `tests/*.test.ts`: race、queue、pool、JSON helper の挙動テスト

## 関連ドキュメント

- 開発手順: [docs/development.md](docs/development.md)

## License

MIT
