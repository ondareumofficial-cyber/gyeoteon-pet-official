"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import {
  CARE_TYPES,
  FAILURE_MESSAGE,
  INQUIRY_KIND_LABEL,
  MAX_AGE_LENGTH,
  MAX_FIELD_LENGTH,
  SECTION_IDS,
  type InquiryKind,
} from "@/lib/constants";
import { submitInquiry } from "@/lib/submit-inquiry";
import {
  emptyInquiryInput,
  type FieldErrors,
  type InquiryField,
  type InquiryInput,
  type ValidInquiry,
} from "@/lib/validation";

const GUARDIAN_FIELDS: InquiryField[] = [
  "petName",
  "petAge",
  "careType",
  "guardianName",
  "phone",
  "schedule",
  "memo",
];

const CLINIC_FIELDS: InquiryField[] = ["clinicName", "directorName", "contact", "message"];

const inputClass = (invalid: boolean) =>
  `mt-2 w-full rounded-2xl border bg-white px-4 py-3 text-base text-ink placeholder:text-muted/70 focus:border-forest focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
    invalid ? "border-danger" : "border-line"
  }`;

export function InquiryForm() {
  const [kind, setKind] = useState<InquiryKind>("guardian");
  const [values, setValues] = useState<InquiryInput>(emptyInquiryInput("guardian"));
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const focusStatus = useRef(false);

  useEffect(() => {
    if (!focusStatus.current || !status) {
      return;
    }
    focusStatus.current = false;
    document.getElementById("inquiry-status")?.focus();
  }, [status]);

  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (hash !== "#제휴" && hash !== "#보호자") {
        return;
      }
      const next: InquiryKind = hash === "#제휴" ? "clinic" : "guardian";
      setKind(next);
      setValues((current) => ({ ...current, inquiryKind: next }));
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  function update(field: keyof InquiryInput, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function selectKind(next: InquiryKind) {
    setKind(next);
    setValues((current) => ({ ...current, inquiryKind: next }));
    setErrors({});
    setStatus(null);
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    const order: InquiryKind[] = ["guardian", "clinic"];
    const index = order.indexOf(kind);
    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % order.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + order.length) % order.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else {
      nextIndex = order.length - 1;
    }
    const next = order[nextIndex];
    selectKind(next);
    document.getElementById(`tab-${next}`)?.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pendingRef.current) {
      return;
    }
    pendingRef.current = true;
    setPending(true);
    setStatus(null);

    const input: InquiryInput = { ...values, inquiryKind: kind };
    const result = await submitInquiry(input, {
      honeypot: website,
      now: Date.now(),
      storage: window.localStorage,
      send: postInquiry,
    });

    pendingRef.current = false;
    setPending(false);

    if (result.ok) {
      setValues(emptyInquiryInput(kind));
      setErrors({});
      focusStatus.current = true;
      setStatus({ ok: true, message: result.message });
      return;
    }

    const fieldErrors = result.fieldErrors ?? {};
    setErrors(fieldErrors);
    const order = kind === "guardian" ? GUARDIAN_FIELDS : CLINIC_FIELDS;
    const first = order.find((field) => fieldErrors[field]);
    if (first) {
      document.getElementById(first)?.focus();
    } else {
      focusStatus.current = true;
    }
    setStatus({
      ok: false,
      message: result.message || FAILURE_MESSAGE,
    });
  }

  return (
    <section id={SECTION_IDS.inquiry} className="bg-white py-20 sm:py-28" aria-labelledby="inquiry-title">
      <div id="보호자" className="scroll-mt-24" />
      <div id="제휴" className="scroll-mt-24" />
      <Container>
        <SectionHeading
          id="inquiry-title"
          eyebrow="신청"
          title="보호자 신청과 병원 제휴 문의"
          description="돌봄이 필요하신 보호자님과, 퇴원 환자 연계를 검토하시는 원장님 모두 남겨 주세요. 진료 기록 원본은 받지 않으며, 연락에 필요한 내용만 전달합니다."
        />

        <form
          className="mt-12 max-w-3xl rounded-[2rem] border border-line bg-slate p-5 sm:p-8"
          onSubmit={onSubmit}
          noValidate
        >
          <div
            role="tablist"
            aria-label="신청 종류"
            className="grid gap-2 rounded-3xl bg-white p-1 sm:grid-cols-2 sm:rounded-full"
            onKeyDown={onTabKeyDown}
          >
            <TabButton kind="guardian" selected={kind} onSelect={selectKind} />
            <TabButton kind="clinic" selected={kind} onSelect={selectKind} />
          </div>

          <div className="absolute left-[-9999px] h-px w-px overflow-hidden" aria-hidden="true">
            <label htmlFor="website">웹사이트</label>
            <input
              id="website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
            />
          </div>

          <div
            role="tabpanel"
            id="panel-guardian"
            aria-labelledby="tab-guardian"
            hidden={kind !== "guardian"}
            className="mt-6 grid gap-5"
          >
            <TextField
              id="petName"
              label="반려동물 이름"
              required
              value={values.petName}
              error={errors.petName}
              autoComplete="off"
              maxLength={MAX_FIELD_LENGTH}
              onChange={(value) => update("petName", value)}
            />
            <TextField
              id="petAge"
              label="나이"
              required
              value={values.petAge}
              error={errors.petAge}
              hint="예: 14세"
              placeholder="14세"
              autoComplete="off"
              maxLength={MAX_AGE_LENGTH}
              onChange={(value) => update("petAge", value)}
            />
            <div>
              <FieldLabel id="careType" required>
                필요한 돌봄 유형
              </FieldLabel>
              <select
                id="careType"
                name="careType"
                className={inputClass(Boolean(errors.careType))}
                value={values.careType}
                aria-invalid={errors.careType ? true : undefined}
                aria-describedby={errors.careType ? "careType-error" : undefined}
                onChange={(event) => update("careType", event.target.value)}
              >
                <option value="">돌봄 유형을 선택해 주세요</option>
                {CARE_TYPES.map((careType) => (
                  <option key={careType} value={careType}>
                    {careType}
                  </option>
                ))}
              </select>
              <FieldError id="careType" message={errors.careType} />
            </div>
            <TextField
              id="guardianName"
              label="보호자 성함"
              required
              value={values.guardianName}
              error={errors.guardianName}
              autoComplete="name"
              maxLength={MAX_FIELD_LENGTH}
              onChange={(value) => update("guardianName", value)}
            />
            <TextField
              id="phone"
              label="보호자 연락처"
              required
              type="tel"
              inputMode="tel"
              value={values.phone}
              error={errors.phone}
              hint="예: 010-1234-5678"
              placeholder="010-1234-5678"
              autoComplete="tel"
              maxLength={MAX_FIELD_LENGTH}
              onChange={(value) => update("phone", value)}
            />
            <TextField
              id="schedule"
              label="희망 일정"
              required
              value={values.schedule}
              error={errors.schedule}
              hint="퇴원일이나 방문이 가능한 시간을 적어 주세요."
              placeholder="퇴원 다음 날 오후"
              autoComplete="off"
              maxLength={MAX_FIELD_LENGTH}
              onChange={(value) => update("schedule", value)}
            />
            <MemoField
              id="memo"
              label="메모"
              value={values.memo}
              error={errors.memo}
              onChange={(value) => update("memo", value)}
            />
          </div>

          <div
            role="tabpanel"
            id="panel-clinic"
            aria-labelledby="tab-clinic"
            hidden={kind !== "clinic"}
            className="mt-6 grid gap-5"
          >
            <TextField
              id="clinicName"
              label="병원명"
              required
              value={values.clinicName}
              error={errors.clinicName}
              autoComplete="organization"
              maxLength={MAX_FIELD_LENGTH}
              onChange={(value) => update("clinicName", value)}
            />
            <TextField
              id="directorName"
              label="원장님 성함"
              required
              value={values.directorName}
              error={errors.directorName}
              autoComplete="name"
              maxLength={MAX_FIELD_LENGTH}
              onChange={(value) => update("directorName", value)}
            />
            <TextField
              id="contact"
              label="연락처"
              required
              type="tel"
              inputMode="tel"
              value={values.contact}
              error={errors.contact}
              hint="예: 010-1234-5678"
              placeholder="010-1234-5678"
              autoComplete="tel"
              maxLength={MAX_FIELD_LENGTH}
              onChange={(value) => update("contact", value)}
            />
            <MemoField
              id="message"
              label="문의 내용"
              required
              value={values.message}
              error={errors.message}
              onChange={(value) => update("message", value)}
            />
          </div>

          {status ? (
            <p
              id="inquiry-status"
              tabIndex={-1}
              role={status.ok ? "status" : "alert"}
              className={`mt-6 rounded-2xl px-4 py-3 font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ${
                status.ok ? "bg-white text-forest" : "bg-white text-danger"
              }`}
            >
              {status.message}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm leading-relaxed text-muted">
              같은 내용의 연속 전송은 10초 동안 제한됩니다.
            </p>
            <Button type="submit" disabled={pending} className="w-full sm:w-auto">
              {pending
                ? "보내는 중"
                : kind === "guardian"
                  ? "돌봄 신청 보내기"
                  : "제휴 문의 보내기"}
            </Button>
          </div>
        </form>
      </Container>
    </section>
  );
}

function TabButton({
  kind,
  selected,
  onSelect,
}: {
  kind: InquiryKind;
  selected: InquiryKind;
  onSelect: (kind: InquiryKind) => void;
}) {
  const active = selected === kind;
  return (
    <button
      type="button"
      role="tab"
      id={`tab-${kind}`}
      aria-selected={active}
      aria-controls={`panel-${kind}`}
      tabIndex={active ? 0 : -1}
      className={`min-h-11 rounded-full px-4 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest sm:text-base ${
        active ? "bg-forest text-white" : "text-ink hover:bg-slate"
      }`}
      onClick={() => onSelect(kind)}
    >
      {INQUIRY_KIND_LABEL[kind]}
    </button>
  );
}

function FieldLabel({
  id,
  required = false,
  children,
}: {
  id: string;
  required?: boolean;
  children: string;
}) {
  return (
    <label htmlFor={id} className="block text-sm font-bold text-ink">
      {children}
      {required ? <span className="ml-2 font-normal text-forest">필수</span> : null}
    </label>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }
  return (
    <p id={`${id}-error`} className="mt-2 text-sm font-bold text-danger">
      {message}
    </p>
  );
}

function TextField({
  id,
  label,
  value,
  error,
  onChange,
  required = false,
  type = "text",
  hint,
  placeholder,
  autoComplete,
  maxLength,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  required?: boolean;
  type?: "text" | "tel";
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  maxLength: number;
  inputMode?: "tel";
}) {
  const describedBy = [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div>
      <FieldLabel id={id} required={required}>
        {label}
      </FieldLabel>
      <input
        id={id}
        name={id}
        type={type}
        inputMode={inputMode}
        className={inputClass(Boolean(error))}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        maxLength={maxLength}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint ? (
        <p id={`${id}-hint`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <FieldError id={id} message={error} />
    </div>
  );
}

function MemoField({
  id,
  label,
  value,
  error,
  onChange,
  required = false,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  const describedBy = [`${id}-count`, error ? `${id}-error` : ""].filter(Boolean).join(" ");
  return (
    <div>
      <FieldLabel id={id} required={required}>
        {label}
      </FieldLabel>
      <textarea
        id={id}
        name={id}
        rows={4}
        className={inputClass(Boolean(error))}
        value={value}
        maxLength={MAX_FIELD_LENGTH}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={`${id}-count`} className="mt-2 text-right text-sm text-muted">
        {value.length}/{MAX_FIELD_LENGTH}
      </p>
      <FieldError id={id} message={error} />
    </div>
  );
}

async function postInquiry(data: ValidInquiry) {
  const response = await fetch("/api/inquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, website: "" }),
  });
  let body: { ok?: unknown; message?: unknown; fieldErrors?: FieldErrors } = {};
  try {
    body = (await response.json()) as typeof body;
  } catch {
    return { ok: false as const, message: FAILURE_MESSAGE };
  }
  if (!response.ok || body.ok !== true) {
    return {
      ok: false as const,
      message: typeof body.message === "string" ? body.message : FAILURE_MESSAGE,
      fieldErrors: body.fieldErrors,
    };
  }
  return { ok: true as const };
}
