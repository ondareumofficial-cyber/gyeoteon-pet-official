import { INQUIRY_KIND_LABEL } from "./constants";
import type { ValidInquiry } from "./validation";

/**
 * Sheet columns the ondareum Apps Script already reads
 * (ondareum-agency `lib/inquiry-payload.ts`, `lib/sample-lead.ts`):
 * storeName, ownerName, phone, category, meetDate, note, summary.
 * `inquiryKind` distinguishes a guardian application from a clinic partnership.
 */
export type GyeoteonPetInquiryPayload = {
  type: "gyeoteon_pet_inquiry";
  inquiryKind: "guardian" | "clinic";
  inquiryLabel: string;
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
  storeName: string;
  ownerName: string;
  category: string;
  meetDate: string;
  note: string;
  summary: string;
  submittedAt: string;
};

export function buildGyeoteonInquiryPayload(
  data: ValidInquiry,
  submittedAt: string,
): GyeoteonPetInquiryPayload {
  if (data.inquiryKind === "guardian") {
    const summary = `${INQUIRY_KIND_LABEL.guardian} · ${data.petName} · ${data.petAge} · ${data.careType}`;
    return {
      type: "gyeoteon_pet_inquiry",
      inquiryKind: "guardian",
      inquiryLabel: INQUIRY_KIND_LABEL.guardian,
      petName: data.petName,
      petAge: data.petAge,
      careType: data.careType,
      guardianName: data.guardianName,
      phone: data.phone,
      schedule: data.schedule,
      memo: data.memo,
      clinicName: "",
      directorName: "",
      contact: data.phone,
      message: data.memo,
      storeName: data.petName,
      ownerName: data.guardianName,
      category: data.careType,
      meetDate: data.schedule,
      note: data.memo || summary,
      summary,
      submittedAt,
    };
  }

  const summary = `${INQUIRY_KIND_LABEL.clinic} · ${data.clinicName} · ${data.directorName}`;
  return {
    type: "gyeoteon_pet_inquiry",
    inquiryKind: "clinic",
    inquiryLabel: INQUIRY_KIND_LABEL.clinic,
    petName: "",
    petAge: "",
    careType: "",
    guardianName: "",
    phone: data.contact,
    schedule: "",
    memo: data.message,
    clinicName: data.clinicName,
    directorName: data.directorName,
    contact: data.contact,
    message: data.message,
    storeName: data.clinicName,
    ownerName: data.directorName,
    category: INQUIRY_KIND_LABEL.clinic,
    meetDate: "-",
    note: data.message,
    summary,
    submittedAt,
  };
}
