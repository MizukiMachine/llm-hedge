import assert from "node:assert/strict";
import { test } from "node:test";
import { parseJsonObject, tryParseJson } from "../src/index.js";

test("tryParseJson returns objects only", () => {
  assert.deepEqual(tryParseJson('{"ok":true}'), { ok: true });
  assert.equal(tryParseJson("[1,2,3]"), null);
  assert.equal(tryParseJson("not json"), null);
});

test("parseJsonObject extracts the first object span from model text", () => {
  assert.deepEqual(parseJsonObject('answer:\n```json\n{"score":2}\n```'), { score: 2 });
  assert.equal(parseJsonObject("no object here"), null);
});
