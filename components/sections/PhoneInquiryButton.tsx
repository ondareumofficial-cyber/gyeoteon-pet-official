"use client";

import { useState } from "react";

function contactDigits(): string {
  const codes = [0x30, 0x31, 0x30, 0x34, 0x39, 0x33, 0x34, 0x33, 0x38, 0x32, 0x38];
  return codes.map((code) => String.fromCharCode(code)).join("");
}

function formatContact(digits: string): string {
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

function openDialer(digits: string) {
  const link = document.createElement("a");
  link.href = `tel:${digits}`;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function isDesktopPointer(): boolean {
  return !window.matchMedia("(pointer: coarse)").matches;
}

export function PhoneInquiryButton() {
  const [revealed, setRevealed] = useState<string | null>(null);

  return (
    <div className="mt-1 flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/40 px-4 py-2 font-bold text-white hover:border-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        onClick={() => {
          const digits = contactDigits();
          openDialer(digits);
          if (isDesktopPointer()) {
            setRevealed(formatContact(digits));
          }
        }}
      >
        전화 문의
      </button>
      {revealed ? (
        <span className="font-bold tracking-wide text-white" aria-live="polite">
          {revealed}
        </span>
      ) : null}
    </div>
  );
}
