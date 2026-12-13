import { test } from "node:test";
import assert from "node:assert";
import { sleep, dispatchAfter } from "./asyncDispatch.ts";

test("sleep waits ~2000ms", async () => {
  const t0 = Date.now();
  await sleep();
  const elapsed = Date.now() - t0;
  assert.ok(elapsed >= 1900, `sleep took ${elapsed}ms, expected ~2000ms`);
});

test("dispatchAfter waits then dispatches", async () => {
  const delayMs = 2000;
  const t0 = Date.now();
  const result = await dispatchAfter(
    () => "dispatched",
    () => "dispatched",
    delayMs,
  );
  const elapsed = Date.now() - t0;
  assert.strictEqual(result, "dispatched");
  assert.ok(elapsed >= delayMs - 100, `dispatchAfter took ${elapsed}ms, expected >= ${delayMs}ms`);
});

test("dispatchAfter returns the dispatch result", async () => {
  const dispatched = [];
  const dispatch = (action) => {
    dispatched.push(action);
    return action;
  };
  const result = await dispatchAfter(dispatch, () => "noteAdded", 2000);
  assert.strictEqual(result, "noteAdded");
  assert.deepStrictEqual(dispatched, ["noteAdded"]);
});