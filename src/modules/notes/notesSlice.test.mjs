import assert from "node:assert";
import { test } from "node:test";
import { notesReducer, noteAdded, noteUpdated, noteDeleted, notesLoaded } from "./notesSlice.ts";

const a = { id: "a", title: "x", content: "y" };

test("initialises to an empty list", () => {
  assert.deepStrictEqual(notesReducer(undefined, { type: "@@INIT" }), []);
});

test("noteAdded prepends a note with defaults and a generated id", () => {
  const next = notesReducer([a], noteAdded());
  assert.strictEqual(next.length, 2);
  assert.deepStrictEqual(next[1], a);
  assert.strictEqual(next[0].title, "New Note");
  assert.strictEqual(next[0].content, "");
  assert.ok(next[0].id && next[0].id !== "a");
});

test("noteAdded accepts initial fields", () => {
  const [n] = notesReducer([], noteAdded({ title: "t", content: "c" }));
  assert.strictEqual(n.title, "t");
  assert.strictEqual(n.content, "c");
});

test("noteUpdated changes one field", () => {
  const next = notesReducer([a], noteUpdated({ id: "a", field: "title", value: "z" }));
  assert.deepStrictEqual(next, [{ id: "a", title: "z", content: "y" }]);
});

test("noteUpdated ignores unknown ids", () => {
  const state = [a];
  assert.strictEqual(notesReducer(state, noteUpdated({ id: "nope", field: "title", value: "z" })), state);
});

test("noteDeleted removes a note", () => {
  assert.deepStrictEqual(notesReducer([a], noteDeleted("a")), []);
});

test("notesLoaded replaces the list", () => {
  const notes = [{ id: "l", title: "t", content: "c" }];
  assert.deepStrictEqual(notesReducer([a], notesLoaded(notes)), notes);
});

test("does not mutate its input", () => {
  const state = [a];
  const out = notesReducer(state, noteUpdated({ id: "a", field: "content", value: "z" }));
  assert.notStrictEqual(out, state);
  assert.strictEqual(state[0].content, "y");
  assert.strictEqual(out[0].content, "z");
});

test("unknown actions return the same state", () => {
  const state = [a];
  assert.strictEqual(notesReducer(state, { type: "unknown" }), state);
});
