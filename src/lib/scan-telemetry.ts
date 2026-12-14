import type { ScanDeviceType } from "@/db/schema";

export function detectDeviceType(userAgent: string | null): ScanDeviceType {
  const ua = userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/Macintosh|Windows NT|X11|Linux x86_64|CrOS/i.test(ua)) return "desktop";
  return "other";
}
