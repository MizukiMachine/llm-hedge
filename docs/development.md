# Development

## 前提

- Node.js 18+
- pnpm 10.25.0
- `@anthropic-ai/sdk` は peer dependency かつ local build / typecheck 用の dev dependency

## セットアップ

```bash
pnpm install
```

## コマンド

```bash
pnpm test
pnpm typecheck
pnpm build
```

## パッケージ構成

- `src/index.ts` が npm package の single entrypoint
- `dist/index.js` と `dist/index.d.ts` が published entry
- `prepack` で `tsc -p tsconfig.json` を実行
- unit test は Node.js built-in test runner と `tsx` で `tests/*.test.ts` を実行

## 開発メモ

- unit test は外部 API を呼ばない
- 本番 API key や provider URL はライブラリ側では解決せず、呼び出し側から `createLlmClient` に渡す
- retry、candidate selection、result acceptance は呼び出し側で差し替えられる policy として扱う
