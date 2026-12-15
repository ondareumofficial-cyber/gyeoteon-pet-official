import type { GyeoteonPetInquiryPayload } from "./payload";

/**
 * Same Apps Script web app ondareum.kr posts to.
 * Source: ondareum-agency `lib/inquiry-payload.ts` (`APPS_SCRIPT_URL_DEFAULT`).
 * Request shape matches `lib/apps-script-client.ts`: text/plain JSON body,
 * follow redirects, and treat `{ status: "saved" }` as success.
 */
export const SHEET_WEBAPP_URL_DEFAULT =
  "https://script.google.com/macros/s/AKfycbxU5lLimgT29TudXhRYYYtUvy0Mz01H2vdSpvssjMaOOLNlYQno2vCNv6AdRx5k0qB2/exec";

export function sheetWebappUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SHEET_WEBAPP_URL?.trim();
  if (configured && isGoogleAppsScriptUrl(configured)) {
    return configured;
  }
  return SHEET_WEBAPP_URL_DEFAULT;
}

export function isGoogleAppsScriptUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "script.google.com";
  } catch {
    return false;
  }
}

export function sheetRequestInit(payload: GyeoteonPetInquiryPayload): RequestInit {
  return {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
    redirect: "follow",
    cache: "no-store",
  };
}

export async function postSheetInquiry(
  payload: GyeoteonPetInquiryPayload,
): Promise<{ ok: boolean }> {
  try {
    const response = await fetch(sheetWebappUrl(), {
      ...sheetRequestInit(payload),
      signal: AbortSignal.timeout(15_000),
    });
    const text = await response.text();
    const parsed = JSON.parse(text) as { status?: unknown };
    return { ok: parsed.status === "saved" };
  } catch {
    return { ok: false };
  }
}
