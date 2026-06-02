import assert from "node:assert/strict";
import { test } from "node:test";
import { hedge, raceCandidates, sleep } from "../src/index.js";

test("hedge adopts the fastest success and aborts slower copies", async () => {
  const started: number[] = [];
  const aborted: number[] = [];

  const value = await hedge(async ({ signal }) => {
    const index = started.length;
    started.push(index);
    signal.addEventListener("abort", () => aborted.push(index), { once: true });

    if (index === 1) {
      await sleep(5);
      return "winner";
    }

    await new Promise<void>((resolve) => {
      signal.addEventListener("abort", () => resolve(), { once: true });
      setTimeout(resolve, 100);
    });
    return `slow-${index}`;
  }, { slots: 3 });

  assert.equal(value, "winner");
  assert.deepEqual(started, [0, 1, 2]);
  assert.deepEqual(aborted.sort((a, b) => a - b), [0, 2]);
});

test("raceCandidates aborts in-flight attempts when the external signal aborts", async () => {
  const controller = new AbortController();
  const aborted: number[] = [];

  const race = raceCandidates(
    [1, 2],
    (item, { signal }) => new Promise<string>((_resolve, reject) => {
      signal.addEventListener("abort", () => {
        aborted.push(item);
        reject(new Error(`aborted-${item}`));
      }, { once: true });
    }),
    { signal: controller.signal }
  );

  controller.abort();

  await assert.rejects(race, /aborted-/);
  assert.deepEqual(aborted.sort((a, b) => a - b), [1, 2]);
});
