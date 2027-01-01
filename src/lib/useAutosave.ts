import {
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";

/** A change goes out this long after the last key or click. */
const QUIET_MS = 600;

export type Autosave = {
  /**
   * invalid: the form holds nothing that may be stored. idle: nothing changed yet. typing: the change goes out
   * when the focus leaves the field (holdWhileTyping).
   */
  phase: "idle" | "invalid" | "typing" | "saving" | "saved" | "failed";
  /** What the last failed write threw, or undefined. */
  error: unknown;
  /** The form holds something that no further waiting stores: its write failed, or it is not valid. */
  stuck: boolean;
  /** Writes a waiting change now. Resolves to false when the form still holds something that is not stored. */
  flush: () => Promise<boolean>;
  /** For a field that loses the focus: as flush, but a failed write waits for the person. */
  onBlur: () => void;
  /** Gives up what is not stored now. A later change is stored again. */
  discard: () => void;
};

export type AutosaveOptions<T> = {
  /**
   * Writes at once when the window goes away, in place of `write`. It must be safe to send twice, and the request
   * needs `keepalive`, which takes at most 64 KiB. Without it, the browser asks before a waiting change gets lost.
   */
  leave?: (value: T) => Promise<unknown>;
  /** What the person typed, for a form that is not valid from the start. */
  typed?: unknown;
  /**
   * A change waits while the focus is in a text field, and goes out when the field loses it or the form closes.
   * For a form in which a half typed value does harm, such as the 5 of 55.
   */
  holdWhileTyping?: boolean;
  /** Lets the page around the form ask whether it may go (mayLeave). */
  ref?: RefObject<Autosave | null>;
};

/** Whether the form behind `ref` may go: there is none, or everything in it is stored. */
export async function mayLeave(ref: RefObject<Autosave | null>): Promise<boolean> {
  return (await ref.current?.flush()) ?? true;
}

const NOT_TYPED = ["button", "checkbox", "color", "file", "radio", "range", "reset", "submit"];

/** Whether the person is in a field where a value grows key by key. */
function isInTextField(): boolean {
  const field = document.activeElement;
  if (field instanceof HTMLInputElement) return !NOT_TYPED.includes(field.type);
  return field instanceof HTMLTextAreaElement;
}

/** Whether no answer came, or none in time. The server can have stored the change. */
function isUnanswered(error: unknown): boolean {
  const { name, status } = (error ?? {}) as { name?: string; status?: number };
  return error instanceof TypeError || name === "TimeoutError" || status === 0;
}

/** A state of the form, to compare it with another one. */
interface Keys {
  key: string;
  typedKey: string;
}

const isSame = (one: Keys | null, other: Keys) =>
  one?.key === other.key && one.typedKey === other.typedKey;

/**
 * Stores `value` shortly after it changed (docs/adr/ADR-2027-01-01-k7d.md). null is a form that is not valid, and
 * is never written. The first value counts as stored. One write runs at a time, and the last value wins.
 *
 * `write` rejects when the change is not stored. The next write can start before React renders, so what `write`
 * needs from the answer of the last one, such as a revision, is in a ref and not in a state.
 */
export function useAutosave<T>(
  value: T | null,
  write: (value: T) => Promise<unknown>,
  { leave, typed = value, holdWhileTyping = false, ref }: AutosaveOptions<T> = {},
): Autosave {
  const now = { value, key: JSON.stringify(value), typedKey: JSON.stringify(typed), write, leave };
  const { key, typedKey } = now;
  const [stored, setStored] = useState({ key, typedKey });
  const [wrote, setWrote] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [failure, setFailure] = useState<{ error: unknown } | null>(null);
  const latest = useRef(now);
  const settled = useRef(stored);
  const sending = useRef("");
  const running = useRef<Promise<boolean> | null>(null);
  const discarded = useRef<Keys | null>(null);
  useLayoutEffect(() => {
    latest.current = now;
  });

  const flush = useCallback(() => {
    async function storeLatest(): Promise<boolean> {
      while (latest.current.value !== null && latest.current.key !== settled.current.key) {
        if (isSame(discarded.current, latest.current)) return true;
        const sent = latest.current;
        sending.current = sent.key;
        try {
          await sent.write(sent.value as T);
        } catch (error) {
          if (isUnanswered(error)) {
            // Nobody knows what is stored now, so a change back to the old value goes out too.
            settled.current = { ...settled.current, key: "" };
            setStored(settled.current);
          }
          // A change that came during the write gets its own try.
          if (latest.current.key !== sent.key) continue;
          setFailure({ error });
          return isSame(discarded.current, latest.current);
        }
        settled.current = { key: sent.key, typedKey: sent.typedKey };
        setStored(settled.current);
        setWrote(true);
        setFailure(null);
      }
      return (
        isSame(discarded.current, latest.current) ||
        latest.current.value !== null ||
        latest.current.typedKey === settled.current.typedKey
      );
    }
    if (!running.current) {
      setIsSending(true);
      running.current = storeLatest().finally(() => {
        running.current = null;
        setIsSending(false);
      });
    }
    return running.current;
  }, []);

  const waiting = value !== null && key !== stored.key;
  // The form shows again what is stored, so the next change starts without the old error.
  if (failure && key === stored.key) setFailure(null);
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => {
      if (!holdWhileTyping || !isInTextField()) void flush();
    }, QUIET_MS);
    return () => clearTimeout(timer);
  }, [waiting, key, flush, holdWhileTyping]);

  /** Whether the server gets the last change only with another write. */
  const isUnsent = useCallback(
    () => latest.current.key !== (running.current ? sending.current : settled.current.key),
    [],
  );

  // A page of a shell goes away with its component, and a page of its own with the window.
  useEffect(() => {
    function leavePage() {
      const { value: last, leave: send } = latest.current;
      if (last === null || !isUnsent() || isSame(discarded.current, latest.current)) return;
      // Nobody is there any more who could read an error.
      if (send) send(last).catch(() => {});
      else void flush();
    }
    window.addEventListener("pagehide", leavePage);
    return () => {
      window.removeEventListener("pagehide", leavePage);
      void flush();
    };
  }, [flush, isUnsent]);

  const failed = failure !== null && waiting;
  const stuck = failed || (value === null && typedKey !== stored.typedKey);
  useEffect(() => {
    function warn(event: BeforeUnloadEvent) {
      // Without `leave`, nothing goes out safely any more when the window closes.
      const isOnItsWay = !latest.current.leave && (running.current !== null || waiting);
      if (stuck || isOnItsWay) event.preventDefault();
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [stuck, waiting]);

  function phaseNow(): Autosave["phase"] {
    if (failed) return "failed";
    if (value === null) return "invalid";
    if (waiting) return holdWhileTyping && !isSending && isInTextField() ? "typing" : "saving";
    return wrote ? "saved" : "idle";
  }
  const save: Autosave = {
    phase: phaseNow(),
    error: failed ? failure.error : undefined,
    stuck,
    flush,
    onBlur: () => void (failed || flush()),
    discard: () => (discarded.current = { key, typedKey }),
  };
  useImperativeHandle(ref, () => save);
  return save;
}
