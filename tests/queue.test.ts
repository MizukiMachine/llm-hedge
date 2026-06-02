import assert from "node:assert/strict";
import { test } from "node:test";
import { createLlmQueue, sleep, type LlmTraceEvent } from "../src/index.js";

const request = { model: "test-model", maxTokens: 128 };

test("queue releases a slot when the release function is called", async () => {
  const events: LlmTraceEvent[] = [];
  const queue = createLlmQueue({
    concurrency: 1,
    onTrace: (event) => events.push(event)
  });

  const releaseFirst = await queue.acquire(undefined, request);
  let secondStarted = false;
  const second = queue.acquire(undefined, request).then((release) => {
    secondStarted = true;
    return release;
  });

  await sleep(10);
  assert.equal(secondStarted, false);

  releaseFirst();
  const releaseSecond = await second;
  assert.equal(secondStarted, true);
  releaseSecond();

  assert.equal(events.filter((event) => event.kind === "started").length, 2);
  assert.equal(events.filter((event) => event.kind === "finished").length, 2);
});

test("queue aborts waiting entries without consuming a slot", async () => {
  const events: LlmTraceEvent[] = [];
  const queue = createLlmQueue({
    concurrency: 1,
    onTrace: (event) => events.push(event)
  });

  const releaseFirst = await queue.acquire(undefined, request);
  const controller = new AbortController();
  const waiting = queue.acquire(controller.signal, request);

  controller.abort();

  await assert.rejects(waiting, /cancelled/);
  releaseFirst();

  assert.equal(events.filter((event) => event.kind === "aborted_waiting").length, 1);
  assert.equal(events.filter((event) => event.kind === "started").length, 1);
});
