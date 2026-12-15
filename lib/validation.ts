import {
  CARE_TYPES,
  INQUIRY_KINDS,
  MAX_AGE_LENGTH,
  MAX_FIELD_LENGTH,
  type CareType,
  type InquiryKind,
} from "./constants";
import { sanitizeMultiline, sanitizeSingleLine } from "./sanitize";

export type InquiryInput = {
  inquiryKind: string;
  petName: string;
  petAge: string;
  careType: string;
  guardianName: string;
  phone: string;
  schedule: string;
  memo: string;
  clinicName: string;
  directorName: string;
  contact: string;
  message: string;
};

export type GuardianInquiry = {
  inquiryKind: "guardian";
  petName: string;
  petAge: string;
  careType: CareType;
  guardianName: string;
  phone: string;
  schedule: string;
  memo: string;
};

export type ClinicInquiry = {
  inquiryKind: "clinic";
  clinicName: string;
  directorName: string;
  contact: string;
  message: string;
};

export type ValidInquiry = GuardianInquiry | ClinicInquiry;

export type InquiryField =
  | "inquiryKind"
  | "petName"
  | "petAge"
  | "careType"
  | "guardianName"
  | "phone"
  | "schedule"
  | "memo"
  | "clinicName"
  | "directorName"
  | "contact"
  | "message";

export type FieldErrors = Partial<Record<InquiryField, string>>;

export type ValidationResult =
  | { ok: true; data: ValidInquiry }
  | { ok: false; fieldErrors: FieldErrors };

const LENGTH_MESSAGE = `${MAX_FIELD_LENGTH}자 이내로 입력해 주세요.`;

export function isInquiryKind(value: string): value is InquiryKind {
  return (INQUIRY_KINDS as readonly string[]).includes(value);
}

export function isCareType(value: string): value is CareType {
  return (CARE_TYPES as readonly string[]).includes(value);
}

export function normalizeKoreanPhone(raw: string): string {
  const compact = raw.trim().replace(/[\s\-().]/g, "");

  if (compact.startsWith("+82")) {
    const rest = compact.slice(3).replace(/\D/g, "");
    return rest.startsWith("0") ? rest : `0${rest}`;
  }

  const digits = compact.replace(/\D/g, "");

  if (digits.startsWith("82") && digits.length >= 11 && digits.length <= 13) {
    const rest = digits.slice(2);
    return rest.startsWith("0") ? rest : `0${rest}`;
  }

  return digits;
}

export function isKoreanPhone(raw: string): boolean {
  const digits = normalizeKoreanPhone(raw);

  if (!/^\d+$/.test(digits)) {
    return false;
  }

  return (
    /^010\d{8}$/.test(digits) ||
    /^01[16789]\d{7,8}$/.test(digits) ||
    /^02\d{7,8}$/.test(digits) ||
    /^0(?:3[1-3]|4[1-4]|5[1-5]|6[1-4])\d{7,8}$/.test(digits) ||
    /^070\d{8}$/.test(digits) ||
    /^050\d{8,9}$/.test(digits) ||
    /^080\d{7,8}$/.test(digits) ||
    /^1[568]\d{6}$/.test(digits)
  );
}

function checkText(
  value: string,
  emptyMessage: string,
  max: number = MAX_FIELD_LENGTH,
): { ok: true; value: string } | { ok: false; message: string } {
  const trimmed = sanitizeSingleLine(value);

  if (trimmed.length === 0) {
    return { ok: false, message: emptyMessage };
  }

  if (trimmed.length > max) {
    return {
      ok: false,
      message: max === MAX_FIELD_LENGTH ? LENGTH_MESSAGE : `${max}자 이내로 입력해 주세요.`,
    };
  }

  return { ok: true, value: trimmed };
}

function checkPhone(
  value: string,
  emptyMessage: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const text = checkText(value, emptyMessage);
  if (!text.ok) {
    return text;
  }
  if (!isKoreanPhone(text.value)) {
    return {
      ok: false,
      message: "올바른 한국 전화번호 형식으로 입력해 주세요. (예: 010-1234-5678)",
    };
  }
  return text;
}

function checkMemo(
  value: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const trimmed = sanitizeMultiline(value);
  if (trimmed.length > MAX_FIELD_LENGTH) {
    return { ok: false, message: LENGTH_MESSAGE };
  }
  return { ok: true, value: trimmed };
}

export function validateInquiry(input: InquiryInput): ValidationResult {
  const fieldErrors: FieldErrors = {};
  const kind = sanitizeSingleLine(input.inquiryKind);

  if (!isInquiryKind(kind)) {
    fieldErrors.inquiryKind = "신청 종류를 선택해 주세요.";
    return { ok: false, fieldErrors };
  }

  if (kind === "guardian") {
    const petName = checkText(input.petName, "반려동물 이름을 입력해 주세요.");
    if (!petName.ok) {
      fieldErrors.petName = petName.message;
    }

    const petAge = checkText(input.petAge, "나이를 입력해 주세요.", MAX_AGE_LENGTH);
    if (!petAge.ok) {
      fieldErrors.petAge = petAge.message;
    } else if (!/\d/.test(petAge.value)) {
      fieldErrors.petAge = "나이는 숫자로 입력해 주세요. (예: 14세)";
    }

    const careType = sanitizeSingleLine(input.careType);
    if (careType.length === 0) {
      fieldErrors.careType = "필요한 돌봄 유형을 선택해 주세요.";
    } else if (careType.length > MAX_FIELD_LENGTH) {
      fieldErrors.careType = LENGTH_MESSAGE;
    } else if (!isCareType(careType)) {
      fieldErrors.careType = "올바른 돌봄 유형을 선택해 주세요.";
    }

    const guardianName = checkText(input.guardianName, "보호자 성함을 입력해 주세요.");
    if (!guardianName.ok) {
      fieldErrors.guardianName = guardianName.message;
    }

    const phone = checkPhone(input.phone, "보호자 연락처를 입력해 주세요.");
    if (!phone.ok) {
      fieldErrors.phone = phone.message;
    }

    const schedule = checkText(input.schedule, "희망 일정을 입력해 주세요.");
    if (!schedule.ok) {
      fieldErrors.schedule = schedule.message;
    }

    const memo = checkMemo(input.memo);
    if (!memo.ok) {
      fieldErrors.memo = memo.message;
    }

    if (
      !petName.ok ||
      !petAge.ok ||
      fieldErrors.petAge ||
      !isCareType(careType) ||
      !guardianName.ok ||
      !phone.ok ||
      !schedule.ok ||
      !memo.ok
    ) {
      return { ok: false, fieldErrors };
    }

    return {
      ok: true,
      data: {
        inquiryKind: "guardian",
        petName: petName.value,
        petAge: petAge.value,
        careType,
        guardianName: guardianName.value,
        phone: phone.value,
        schedule: schedule.value,
        memo: memo.value,
      },
    };
  }

  const clinicName = checkText(input.clinicName, "병원명을 입력해 주세요.");
  if (!clinicName.ok) {
    fieldErrors.clinicName = clinicName.message;
  }

  const directorName = checkText(input.directorName, "원장님 성함을 입력해 주세요.");
  if (!directorName.ok) {
    fieldErrors.directorName = directorName.message;
  }

  const contact = checkPhone(input.contact, "병원 연락처를 입력해 주세요.");
  if (!contact.ok) {
    fieldErrors.contact = contact.message;
  }

  const message = checkText(input.message, "문의 내용을 입력해 주세요.");
  if (!message.ok) {
    fieldErrors.message = message.message;
  }

  if (!clinicName.ok || !directorName.ok || !contact.ok || !message.ok) {
    return { ok: false, fieldErrors };
  }

  return {
    ok: true,
    data: {
      inquiryKind: "clinic",
      clinicName: clinicName.value,
      directorName: directorName.value,
      contact: contact.value,
      message: message.value,
    },
  };
}

export function emptyInquiryInput(kind: string = "guardian"): InquiryInput {
  return {
    inquiryKind: kind,
    petName: "",
    petAge: "",
    careType: "",
    guardianName: "",
    phone: "",
    schedule: "",
    memo: "",
    clinicName: "",
    directorName: "",
    contact: "",
    message: "",
  };
}
