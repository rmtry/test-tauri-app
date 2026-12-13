import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { noteAdded, noteDeleted, noteUpdated } from "./notesSlice.ts";
import type { NotesDispatch } from "./store.ts";

/**
 * Notes store's reducer dispatch, extended with an async/await module.
 *
 * The Redux reducer itself stays synchronous, but callers often need to await
 * a promise (e.g. a network round-trip) before dispatching an action. This
 * module provides that bridge without changing the store's shape.
 */

/** Yield a short, testable delay (default 2000ms). */
export function sleep(ms: number = 2000): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Async/await dispatcher: dispatches a single action after a resolved promise,
 * returning the dispatch result.
 */
export async function dispatchAfter(
  dispatch: NotesDispatch,
  action: () => ReturnType<NotesDispatch>,
  delayMs: number = 2000,
) {
  await sleep(delayMs);
  return dispatch(action());
}

/**
 * Async/await dispatcher hook.
 *
 * Returns async action creators that resolve after `delayMs`, then dispatch the
 * underlying reducer action. The store's synchronous API is untouched.
 */
export function useAsyncDispatch(delayMs: number = 2000) {
  const dispatch = useDispatch<NotesDispatch>();

  const ref = useRef<NotesDispatch>(dispatch);
  useEffect(() => {
    ref.current = dispatch;
  }, [dispatch]);

  return {
    addNoteAsync: () => dispatchAfter(ref.current, () => noteAdded(), delayMs),
    updateNoteAsync: (
      id: string,
      field: "title" | "content",
      value: string,
    ) => dispatchAfter(ref.current, () => noteUpdated({ id, field, value }), delayMs),
    deleteNoteAsync: (id: string) => dispatchAfter(ref.current, () => noteDeleted(id), delayMs),
  };
}