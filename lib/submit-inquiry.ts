import { DUPLICATE_MESSAGE, FAILURE_MESSAGE, SUCCESS_MESSAGE } from "./constants";
import {
  readLastSubmitAt,
  remainingThrottleMs,
  writeLastSubmitAt,
  type KeyValueStorage,
} from "./throttle";
import {
  validateInquiry,
  type FieldErrors,
  type InquiryInput,
  type ValidInquiry,
} from "./validation";

export type SubmitInquiryResult =
  | { ok: true; message: string }
  | { ok: false; message?: string; fieldErrors: FieldErrors }
  | { ok: false; message: string; fieldErrors?: FieldErrors };

export type InquiryTransport = (
  data: ValidInquiry,
) => Promise<
  { ok: true } | { ok: false; message?: string; fieldErrors?: FieldErrors }
>;

export type SubmitInquiryOptions = {
  honeypot?: string;
  now?: number;
  storage?: KeyValueStorage | null;
  send?: InquiryTransport;
};

export async function submitInquiry(
  input: InquiryInput,
  options: SubmitInquiryOptions = {},
): Promise<SubmitInquiryResult> {
  if ((options.honeypot ?? "").trim() !== "") {
    return { ok: false, message: FAILURE_MESSAGE, fieldErrors: {} };
  }

  const validated = validateInquiry(input);
  if (!validated.ok) {
    return { ok: false, message: "입력 내용을 확인해 주세요.", fieldErrors: validated.fieldErrors };
  }

  const now = options.now ?? Date.now();
  const storage = options.storage === undefined ? null : options.storage;
  const previous = storage ? readLastSubmitAt(storage) : null;
  if (remainingThrottleMs(now, previous) > 0) {
    return { ok: false, message: DUPLICATE_MESSAGE, fieldErrors: {} };
  }

  if (storage) {
    try {
      writeLastSubmitAt(storage, now);
    } catch {
      // Privacy mode can reject localStorage. The send still proceeds.
    }
  }

  if (!options.send) {
    restore(storage, previous);
    return { ok: false, message: FAILURE_MESSAGE, fieldErrors: {} };
  }

  try {
    const sent = await options.send(validated.data);
    if (!sent.ok) {
      restore(storage, previous);
      if (sent.fieldErrors && Object.keys(sent.fieldErrors).length > 0) {
        return {
          ok: false,
          message: sent.message,
          fieldErrors: sent.fieldErrors,
        };
      }
      return { ok: false, message: sent.message || FAILURE_MESSAGE, fieldErrors: {} };
    }
  } catch {
    restore(storage, previous);
    return { ok: false, message: FAILURE_MESSAGE, fieldErrors: {} };
  }

  return { ok: true, message: SUCCESS_MESSAGE };
}

function restore(storage: KeyValueStorage | null, previous: number | null): void {
  if (!storage) {
    return;
  }
  try {
    writeLastSubmitAt(storage, previous);
  } catch {
    // Ignore storage failures while recovering a failed submit.
  }
}
