import { afterEach, describe, expect, it } from "vitest";
import { DUPLICATE_MESSAGE, FAILURE_MESSAGE, SUCCESS_MESSAGE } from "./constants";
import { handlePetInquiry } from "./inquiry-handler";
import { buildGyeoteonInquiryPayload } from "./payload";
import { sanitizeMultiline, sanitizeSingleLine, stripUnsafe } from "./sanitize";
import { SHEET_WEBAPP_URL_DEFAULT, sheetRequestInit, sheetWebappUrl } from "./sheet";
import { submitInquiry } from "./submit-inquiry";
import { createDedupStore, createMemoryStorage } from "./throttle";
import { emptyInquiryInput, validateInquiry, type ValidInquiry } from "./validation";

const ORIGINAL_URL = process.env.NEXT_PUBLIC_SHEET_WEBAPP_URL;

afterEach(() => {
  if (ORIGINAL_URL === undefined) {
    delete process.env.NEXT_PUBLIC_SHEET_WEBAPP_URL;
  } else {
    process.env.NEXT_PUBLIC_SHEET_WEBAPP_URL = ORIGINAL_URL;
  }
});

function guardianInput(overrides: Partial<ReturnType<typeof emptyInquiryInput>> = {}) {
  return {
    ...emptyInquiryInput("guardian"),
    petName: "콩이",
    petAge: "14세",
    careType: "퇴원 직후 집중 회복 케어",
    guardianName: "김보호",
    phone: "010-1234-5678",
    schedule: "퇴원 다음 날 오후",
    memo: "봉합 부위 확인을 부탁드립니다.",
    ...overrides,
  };
}

function clinicInput(overrides: Partial<ReturnType<typeof emptyInquiryInput>> = {}) {
  return {
    ...emptyInquiryInput("clinic"),
    clinicName: "온곁동물병원",
    directorName: "박원장",
    contact: "02-123-4567",
    message: "퇴원 환자 방문 돌봄 제휴를 문의합니다.",
    ...overrides,
  };
}

function asGuardian(data: ValidInquiry) {
  if (data.inquiryKind !== "guardian") {
    throw new Error("expected guardian");
  }
  return data;
}

describe("sanitize", () => {
  it("strips tags, brackets, and control characters", () => {
    expect(stripUnsafe("<script>alert(1)</script>콩이")).toBe("alert(1)콩이");
    expect(stripUnsafe("<img src=x onerror=alert(1)>")).toBe("");
    expect(stripUnsafe("콩이<b>!</b>")).toBe("콩이!");
    expect(stripUnsafe("줄\u0000바꿈\n유지")).toBe("줄바꿈\n유지");
    expect(sanitizeSingleLine("  콩이 \n <i>말티즈</i>  ")).toBe("콩이 말티즈");
    expect(sanitizeMultiline("첫째 줄\r\n<script>x</script>둘째")).toBe("첫째 줄\nx둘째");
  });
});

describe("validateInquiry", () => {
  it("accepts a guardian application and ignores clinic garbage", () => {
    const result = validateInquiry(
      guardianInput({
        phone: "+82 10-1234-5678",
        clinicName: "<script>",
      }),
    );
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.data).toMatchObject({
      inquiryKind: "guardian",
      petName: "콩이",
      phone: "+82 10-1234-5678",
      memo: "봉합 부위 확인을 부탁드립니다.",
    });
  });

  it("rejects empty fields, a bad phone, an unknown care type, and an age without a digit", () => {
    const result = validateInquiry(
      guardianInput({
        petName: "   ",
        petAge: "노령",
        careType: "기타",
        guardianName: "",
        phone: "1234",
        schedule: "",
      }),
    );
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.fieldErrors.petName).toBeTruthy();
    expect(result.fieldErrors.petAge).toContain("숫자");
    expect(result.fieldErrors.careType).toBeTruthy();
    expect(result.fieldErrors.guardianName).toBeTruthy();
    expect(result.fieldErrors.phone).toContain("전화번호");
    expect(result.fieldErrors.schedule).toBeTruthy();
  });

  it("rejects free text over 300 characters and stores sanitized values", () => {
    const long = "가".repeat(301);
    const tooLong = validateInquiry(guardianInput({ memo: long, petName: `<b>${"나".repeat(20)}</b>` }));
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) {
      expect(tooLong.fieldErrors.memo).toBe("300자 이내로 입력해 주세요.");
    }

    const tagged = validateInquiry(
      guardianInput({ petName: "<script>alert(1)</script>콩이", memo: "메모<script>" }),
    );
    expect(tagged.ok).toBe(true);
    if (tagged.ok) {
      const data = asGuardian(tagged.data);
      expect(data.petName).toBe("alert(1)콩이");
      expect(data.petName.includes("<")).toBe(false);
      expect(data.memo).toBe("메모");
    }
  });

  it("rejects a pet name that is only markup", () => {
    const result = validateInquiry(guardianInput({ petName: "<img src=x onerror=alert(1)>" }));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.fieldErrors.petName).toBe("반려동물 이름을 입력해 주세요.");
    }
  });

  it("accepts a clinic partnership and requires its fields", () => {
    const ok = validateInquiry(clinicInput());
    expect(ok.ok).toBe(true);

    const missing = validateInquiry(clinicInput({ clinicName: "", directorName: " ", contact: "010", message: "" }));
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.fieldErrors.clinicName).toBeTruthy();
      expect(missing.fieldErrors.directorName).toBeTruthy();
      expect(missing.fieldErrors.contact).toBeTruthy();
      expect(missing.fieldErrors.message).toBeTruthy();
    }
  });
});

describe("payload", () => {
  it("builds a guardian payload the existing sheet script can store", () => {
    const validated = validateInquiry(guardianInput());
    expect(validated.ok).toBe(true);
    if (!validated.ok) {
      return;
    }
    const payload = buildGyeoteonInquiryPayload(validated.data, "2026-04-03T06:00:00.000Z");
    expect(payload.type).toBe("gyeoteon_pet_inquiry");
    expect(payload.inquiryKind).toBe("guardian");
    expect(payload.inquiryLabel).toBe("보호자 돌봄 신청");
    expect(payload.petName).toBe("콩이");
    expect(payload.petAge).toBe("14세");
    expect(payload.careType).toBe("퇴원 직후 집중 회복 케어");
    expect(payload.guardianName).toBe("김보호");
    expect(payload.phone).toBe("010-1234-5678");
    expect(payload.schedule).toBe("퇴원 다음 날 오후");
    expect(payload.storeName).toBe("콩이");
    expect(payload.ownerName).toBe("김보호");
    expect(payload.category).toBe("퇴원 직후 집중 회복 케어");
    expect(payload.meetDate).toBe("퇴원 다음 날 오후");
    expect(payload.submittedAt).toBe("2026-04-03T06:00:00.000Z");
    expect(JSON.stringify(payload).includes("<")).toBe(false);
  });

  it("builds a clinic payload with a different inquiry kind", () => {
    const validated = validateInquiry(clinicInput());
    expect(validated.ok).toBe(true);
    if (!validated.ok) {
      return;
    }
    const payload = buildGyeoteonInquiryPayload(validated.data, "2026-04-03T06:00:00.000Z");
    expect(payload.type).toBe("gyeoteon_pet_inquiry");
    expect(payload.inquiryKind).toBe("clinic");
    expect(payload.inquiryLabel).toBe("동물병원 제휴 문의");
    expect(payload.clinicName).toBe("온곁동물병원");
    expect(payload.directorName).toBe("박원장");
    expect(payload.contact).toBe("02-123-4567");
    expect(payload.storeName).toBe("온곁동물병원");
    expect(payload.ownerName).toBe("박원장");
    expect(payload.phone).toBe("02-123-4567");
    expect(payload.petName).toBe("");
    expect(payload.category).toBe("동물병원 제휴 문의");
  });
});

describe("sheet request", () => {
  it("uses the ondareum Apps Script URL and a text/plain body", () => {
    expect(sheetWebappUrl()).toBe(SHEET_WEBAPP_URL_DEFAULT);
    expect(SHEET_WEBAPP_URL_DEFAULT).toContain("script.google.com/macros/s/");

    process.env.NEXT_PUBLIC_SHEET_WEBAPP_URL =
      "https://script.google.com/macros/s/test-deployment/exec";
    expect(sheetWebappUrl()).toBe("https://script.google.com/macros/s/test-deployment/exec");

    process.env.NEXT_PUBLIC_SHEET_WEBAPP_URL = "https://evil.example/collect";
    expect(sheetWebappUrl()).toBe(SHEET_WEBAPP_URL_DEFAULT);

    const validated = validateInquiry(guardianInput());
    if (!validated.ok) {
      throw new Error("expected valid inquiry");
    }
    const payload = buildGyeoteonInquiryPayload(validated.data, "2026-04-03T06:00:00.000Z");
    const init = sheetRequestInit(payload);
    expect(init.method).toBe("POST");
    expect(init.redirect).toBe("follow");
    expect(init.cache).toBe("no-store");
    expect(init.headers).toMatchObject({ "Content-Type": "text/plain;charset=utf-8" });
    expect(typeof init.body).toBe("string");
    const parsed = JSON.parse(String(init.body)) as { type: string; inquiryKind: string };
    expect(parsed.type).toBe("gyeoteon_pet_inquiry");
    expect(parsed.inquiryKind).toBe("guardian");
  });
});

describe("duplicate guard", () => {
  it("blocks a second submit for 10 seconds and allows a later one", async () => {
    const storage = createMemoryStorage();
    const sent: ValidInquiry[] = [];
    const send = async (data: ValidInquiry) => {
      sent.push(data);
      return { ok: true as const };
    };

    const first = await submitInquiry(guardianInput(), { now: 1_000, storage, send });
    const second = await submitInquiry(guardianInput(), { now: 5_000, storage, send });
    const third = await submitInquiry(guardianInput(), { now: 11_000, storage, send });

    expect(first).toMatchObject({ ok: true, message: SUCCESS_MESSAGE });
    expect(second).toMatchObject({ ok: false, message: DUPLICATE_MESSAGE });
    expect(third.ok).toBe(true);
    expect(sent).toHaveLength(2);
  });

  it("does not keep the guard after a failed send", async () => {
    const storage = createMemoryStorage();
    const send = async () => ({ ok: false as const, message: FAILURE_MESSAGE });
    const first = await submitInquiry(guardianInput(), { now: 2_000, storage, send });
    const second = await submitInquiry(guardianInput(), { now: 3_000, storage, send });
    expect(first.ok).toBe(false);
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.message).not.toBe(DUPLICATE_MESSAGE);
    }
  });

  it("rejects a honeypot fill", async () => {
    const result = await submitInquiry(guardianInput(), {
      honeypot: "https://spam.example",
      send: async () => ({ ok: true as const }),
    });
    expect(result).toMatchObject({ ok: false, message: FAILURE_MESSAGE });
  });

  it("posts once and returns 429 for a duplicate server request", async () => {
    const dedup = createDedupStore();
    const bodies: unknown[] = [];
    const post = async (payload: { type: string; inquiryKind: string }) => {
      bodies.push(payload);
      return { ok: true };
    };
    const body = guardianInput({ phone: "01012345678" });

    const first = await handlePetInquiry({ body, now: 10_000, dedup, post, submittedAt: "t" });
    const second = await handlePetInquiry({
      body: guardianInput({ phone: "010-1234-5678" }),
      now: 12_000,
      dedup,
      post,
      submittedAt: "t",
    });

    expect(first.status).toBe(200);
    expect(second.status).toBe(429);
    expect(second.body.message).toBe(DUPLICATE_MESSAGE);
    expect(bodies).toHaveLength(1);
    expect(bodies[0]).toMatchObject({
      type: "gyeoteon_pet_inquiry",
      inquiryKind: "guardian",
      phone: "01012345678",
    });
  });

  it("does not post an invalid body and releases the guard when saving fails", async () => {
    const dedup = createDedupStore();
    let calls = 0;
    const post = async () => {
      calls += 1;
      return { ok: false };
    };

    const invalid = await handlePetInquiry({
      body: guardianInput({ phone: "nope" }),
      now: 1,
      dedup,
      post,
    });
    expect(invalid.status).toBe(400);
    expect(calls).toBe(0);

    const failed = await handlePetInquiry({
      body: clinicInput(),
      now: 1,
      dedup,
      post,
    });
    const retried = await handlePetInquiry({
      body: clinicInput(),
      now: 2,
      dedup,
      post,
    });
    expect(failed.status).toBe(502);
    expect(retried.status).toBe(502);
    expect(calls).toBe(2);
  });
});
