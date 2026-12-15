/** Remove tags, angle brackets, and control characters. Keeps newlines and tabs. */
export function stripUnsafe(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

export function sanitizeSingleLine(value: string): string {
  return stripUnsafe(value).replace(/[\r\n]+/g, " ").replace(/[ \t]{2,}/g, " ").trim();
}

export function sanitizeMultiline(value: string): string {
  return stripUnsafe(value).replace(/\r\n/g, "\n").trim();
}
