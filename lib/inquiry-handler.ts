import { DUPLICATE_MESSAGE, FAILURE_MESSAGE, SUCCESS_MESSAGE } from "./constants";
import { buildGyeoteonInquiryPayload, type GyeoteonPetInquiryPayload } from "./payload";
import { sanitizeSingleLine } from "./sanitize";
import { createDedupStore, type DedupStore } from "./throttle";
import {
  normalizeKoreanPhone,
  validateInquiry,
  type FieldErrors,
  type InquiryInput,
  type ValidInquiry,
} from "./validation";

export type InquiryResponseBody =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors?: FieldErrors };

export type InquiryPoster = (
  payload: GyeoteonPetInquiryPayload,
) => Promise<{ ok: boolean }>;

const sharedDedup = createDedupStore();

export function getSharedDedupStore(): DedupStore {
  return sharedDedup;
}

export async function handlePetInquiry(input: {
  body: unknown;
  now: number;
  dedup?: DedupStore;
  post: InquiryPoster;
  submittedAt?: string;
}): Promise<{ status: number; body: InquiryResponseBody }> {
  if (!isRecord(input.body)) {
    return { status: 400, body: { ok: false, message: FAILURE_MESSAGE } };
  }

  if (sanitizeSingleLine(readString(input.body.website)) !== "") {
    return { status: 400, body: { ok: false, message: FAILURE_MESSAGE } };
  }

  const inquiryInput: InquiryInput = {
    inquiryKind: readString(input.body.inquiryKind),
    petName: readString(input.body.petName),
    petAge: readString(input.body.petAge),
    careType: readString(input.body.careType),
    guardianName: readString(input.body.guardianName),
    phone: readString(input.body.phone),
    schedule: readString(input.body.schedule),
    memo: readString(input.body.memo),
    clinicName: readString(input.body.clinicName),
    directorName: readString(input.body.directorName),
    contact: readString(input.body.contact),
    message: readString(input.body.message),
  };

  const validated = validateInquiry(inquiryInput);
  if (!validated.ok) {
    return {
      status: 400,
      body: {
        ok: false,
        message: "입력 내용을 확인해 주세요.",
        fieldErrors: validated.fieldErrors,
      },
    };
  }

  const dedup = input.dedup ?? sharedDedup;
  const key = dedupKey(validated.data);
  if (!dedup.claim(key, input.now)) {
    return { status: 429, body: { ok: false, message: DUPLICATE_MESSAGE } };
  }

  const payload = buildGyeoteonInquiryPayload(
    validated.data,
    input.submittedAt ?? new Date(input.now).toISOString(),
  );

  try {
    const saved = await input.post(payload);
    if (!saved.ok) {
      dedup.release(key);
      return { status: 502, body: { ok: false, message: FAILURE_MESSAGE } };
    }
  } catch {
    dedup.release(key);
    return { status: 502, body: { ok: false, message: FAILURE_MESSAGE } };
  }

  return { status: 200, body: { ok: true, message: SUCCESS_MESSAGE } };
}

export function dedupKey(data: ValidInquiry): string {
  const phone = data.inquiryKind === "guardian" ? data.phone : data.contact;
  return `${data.inquiryKind}|${normalizeKoreanPhone(phone)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}
