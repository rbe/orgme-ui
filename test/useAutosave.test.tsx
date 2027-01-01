// id: ADR-2027-01-01-k7d
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRef, type RefObject } from "react";
import { mayLeave, useAutosave, type Autosave } from "../src/index.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Lets the quiet time pass, and the writes that it starts. */
const pass = (ms = 600) => act(() => vi.advanceTimersByTimeAsync(ms));

function open(
  write: (value: string) => Promise<unknown>,
  leave?: (value: string) => Promise<unknown>,
) {
  return renderHook(({ value }: { value: string | null }) => useAutosave(value, write, { leave }), {
    initialProps: { value: "a" as string | null },
  });
}

/** A write that ends only when the test says so. */
function heldWrite() {
  const ends: (() => void)[] = [];
  const write = vi.fn(() => new Promise<void>((resolve) => ends.push(resolve)));
  return { write, end: () => act(async () => ends.shift()?.()) };
}

function asksBeforeLeaving(): boolean {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

describe("a form that saves itself", () => {
  it("writes nothing at the start, and one time after the last change", async () => {
    const write = vi.fn(async () => {});
    const { result, rerender } = open(write);
    await pass();
    expect(result.current.phase).toBe("idle");
    rerender({ value: "ab" });
    await pass(300);
    rerender({ value: "abc" });
    await pass(300);
    expect(write).not.toHaveBeenCalled();
    expect(result.current.phase).toBe("saving");
    await pass(300);
    expect(write.mock.calls).toEqual([["abc"]]);
    expect(result.current.phase).toBe("saved");
  });

  it("writes at once on flush, and nothing for a change back to what is stored", async () => {
    const write = vi.fn(async () => {});
    const { result, rerender } = open(write);
    rerender({ value: "b" });
    rerender({ value: "a" });
    await act(async () => expect(await result.current.flush()).toBe(true));
    expect(write).not.toHaveBeenCalled();
    rerender({ value: "b" });
    await act(async () => expect(await result.current.flush()).toBe(true));
    expect(write).toHaveBeenCalledWith("b");
  });

  it("sends one write at a time, and the last value wins", async () => {
    const { write, end } = heldWrite();
    const { result, rerender } = open(write);
    rerender({ value: "b" });
    await pass();
    rerender({ value: "c" });
    await pass();
    rerender({ value: "a" });
    await pass();
    expect(write.mock.calls).toEqual([["b"]]);
    await end();
    expect(write.mock.calls).toEqual([["b"], ["a"]]);
    await end();
    expect(result.current.phase).toBe("saved");
  });

  it("never writes a form that is not valid", async () => {
    const write = vi.fn(async () => {});
    const { result, rerender, unmount } = open(write);
    rerender({ value: "b" });
    rerender({ value: null });
    await pass();
    expect(result.current.phase).toBe("invalid");
    expect(result.current.stuck).toBe(true);
    expect(asksBeforeLeaving()).toBe(true);
    await act(async () => expect(await result.current.flush()).toBe(false));
    unmount();
    expect(write).not.toHaveBeenCalled();
  });

  it("keeps a failed change, asks before leaving, and tries again", async () => {
    const write = vi.fn(async () => {});
    write.mockRejectedValueOnce(new Error("kaputt"));
    const { result, rerender } = open(write);
    rerender({ value: "b" });
    await pass();
    expect(result.current.phase).toBe("failed");
    expect(result.current.error).toEqual(new Error("kaputt"));
    expect(asksBeforeLeaving()).toBe(true);
    await act(async () => expect(await result.current.flush()).toBe(true));
    expect(result.current.phase).toBe("saved");
    expect(asksBeforeLeaving()).toBe(false);
  });

  it("writes the last change when the form or the page goes", async () => {
    const write = vi.fn(async () => {});
    const first = open(write);
    first.rerender({ value: "b" });
    first.unmount();
    expect(write.mock.calls).toEqual([["b"]]);

    const second = open(write);
    second.rerender({ value: "c" });
    window.dispatchEvent(new Event("pagehide"));
    expect(write.mock.calls).toEqual([["b"], ["c"]]);
  });

  it("stores nothing that the person discarded", async () => {
    const write = vi.fn(async () => {});
    write.mockRejectedValueOnce(new Error("kaputt"));
    const { result, rerender, unmount } = open(write);
    rerender({ value: "b" });
    await pass();
    act(() => result.current.onBlur());
    act(() => result.current.discard());
    await act(async () => expect(await result.current.flush()).toBe(true));
    unmount();
    expect(write).toHaveBeenCalledTimes(1);
  });

  it("goes when the person discards during a write that fails", async () => {
    let fail = () => {};
    const { result, rerender } = open(
      () => new Promise((_, reject) => (fail = () => reject(new Error("kaputt")))),
    );
    rerender({ value: "b" });
    await pass();
    act(() => result.current.discard());
    await act(async () => {
      const gone = result.current.flush();
      fail();
      expect(await gone).toBe(true);
    });
  });

  it("asks before the window closes on a change that is not stored yet", async () => {
    const { write, end } = heldWrite();
    const { rerender } = open(write);
    expect(asksBeforeLeaving()).toBe(false);
    rerender({ value: "b" });
    expect(asksBeforeLeaving()).toBe(true);
    await pass();
    expect(asksBeforeLeaving()).toBe(true);
    await end();
    expect(asksBeforeLeaving()).toBe(false);
  });

  it("sends with leave when the window goes, also while a write runs", async () => {
    const { write } = heldWrite();
    const leave = vi.fn(async () => {});
    const { rerender } = open(write, leave);
    rerender({ value: "b" });
    await pass();
    rerender({ value: "c" });
    expect(asksBeforeLeaving()).toBe(false);
    window.dispatchEvent(new Event("pagehide"));
    expect(leave.mock.calls).toEqual([["c"]]);
    // The running write stores b, so the way back to a has to go out too.
    rerender({ value: "a" });
    window.dispatchEvent(new Event("pagehide"));
    expect(leave.mock.calls).toEqual([["c"], ["a"]]);
  });

  it("stores a change that came after a discard", async () => {
    const write = vi.fn(async () => {});
    const { result, rerender } = open(write);
    rerender({ value: "b" });
    act(() => result.current.discard());
    await pass();
    expect(write).not.toHaveBeenCalled();
    rerender({ value: "c" });
    await pass();
    expect(write.mock.calls).toEqual([["c"]]);
  });

  it("tries a change that came during a write that fails", async () => {
    let fail = () => {};
    const write = vi.fn(async () => {});
    write.mockImplementationOnce(
      () => new Promise((_, reject) => (fail = () => reject(new Error("kaputt")))),
    );
    const { result, rerender } = open(write);
    rerender({ value: "b" });
    await pass();
    rerender({ value: "c" });
    await act(async () => fail());
    expect(write.mock.calls).toEqual([["b"], ["c"]]);
    expect(result.current.phase).toBe("saved");
  });

  it("forgets the error when the form shows again what is stored", async () => {
    const write = vi.fn(async () => {});
    write.mockRejectedValueOnce(new Error("kaputt"));
    const { result, rerender } = open(write);
    rerender({ value: "b" });
    await pass();
    rerender({ value: "a" });
    expect(result.current.stuck).toBe(false);
    rerender({ value: "c" });
    expect(result.current.phase).toBe("saving");
  });

  it("lets the page ask whether the form may go", async () => {
    const ref = createRef<Autosave>() as RefObject<Autosave | null>;
    expect(await mayLeave(ref)).toBe(true);
    const write = vi.fn(async () => {});
    const { rerender } = renderHook(
      ({ text }) => useAutosave(text.trim() || null, write, { typed: text, ref }),
      { initialProps: { text: "" } },
    );
    expect(await mayLeave(ref)).toBe(true);
    rerender({ text: " " });
    await act(async () => expect(await mayLeave(ref)).toBe(false));
    rerender({ text: "b" });
    await act(async () => expect(await mayLeave(ref)).toBe(true));
    expect(write.mock.calls).toEqual([["b"]]);
  });

  it("writes the old value again when nobody knows what is stored", async () => {
    const write = vi.fn(async () => {});
    write.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const { result, rerender } = open(write);
    rerender({ value: "b" });
    await pass();
    expect(result.current.stuck).toBe(true);
    rerender({ value: "a" });
    await pass();
    expect(write.mock.calls).toEqual([["b"], ["a"]]);
    expect(result.current.phase).toBe("saved");
  });

  it("holds a half typed value until the focus leaves the field", async () => {
    const write = vi.fn(async () => {});
    const field = document.body.appendChild(document.createElement("input"));
    field.focus();
    const { result, rerender } = renderHook(
      ({ value }) => useAutosave(value, write, { holdWhileTyping: true }),
      { initialProps: { value: "1" } },
    );
    rerender({ value: "5" });
    await pass();
    expect(result.current.phase).toBe("typing");
    rerender({ value: "55" });
    await pass();
    expect(write).not.toHaveBeenCalled();
    await act(async () => expect(await result.current.flush()).toBe(true));
    expect(write.mock.calls).toEqual([["55"]]);
    field.remove();
    rerender({ value: "60" });
    await pass();
    expect(write).toHaveBeenCalledTimes(2);
  });
});
