// backend-vadacorp/src/utils/datetime.ts

/**
 * Takes a "local" Date to UTC without changing the chosen wall clock time.
 * (Subtracts the timezoneOffset before serializing/storing)
 */
export function toUTCKeepingWallClock(local: Date): Date {
  return new Date(local.getTime() - local.getTimezoneOffset() * 60000);
}

/** "2025-09-29" -> Date in UTC representing 29/09/2025 00:00 local */
export function parseDateYYYYMMDDToUTC(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const local = new Date(y, m - 1, d, 0, 0, 0, 0);
  return toUTCKeepingWallClock(local);
}

/** "14:30" -> Date in UTC representing 14:30 local anchored to 1970-01-01 */
export function parseTimeHHmmToUTC(timeStr: string): Date {
  const [hh, mm] = timeStr.split(":").map(Number);
  const local = new Date(1970, 0, 1, hh, mm, 0, 0);
  return toUTCKeepingWallClock(local);
}

/** Date (UTC stored) -> "YYYY-MM-DD" showing date as it was stored */
export function formatDateYYYYMMDD(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Date (UTC stored) -> "HH:mm" as it was stored */
export function formatTimeHHmm(d: Date): string {
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

/**
 * Normalizes time inputs (Date, ISO, "HH:mm", "11:00:00") to "HH:mm" format.
 * If normalization fails, returns the original value.
 */
export function ensureTimeHHmm(value: string | Date): string {
  if (value instanceof Date) {
    return formatTimeHHmm(value);
  }

  const raw = (value ?? "").toString().trim();
  if (!raw) return "";

  const directMatch = raw.match(/^(\d{1,2}):(\d{2})$/);
  if (directMatch) {
    const hh = directMatch[1].padStart(2, "0");
    const mm = directMatch[2];
    return `${hh}:${mm}`;
  }

  const genericMatch = raw.match(/(\d{1,2}):(\d{2})/);
  if (genericMatch) {
    const hh = genericMatch[1].padStart(2, "0");
    const mm = genericMatch[2];
    return `${hh}:${mm}`;
  }

  const asDate = new Date(raw);
  if (!Number.isNaN(asDate.getTime())) {
    const hh = String(asDate.getHours()).padStart(2, "0");
    const mm = String(asDate.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  return raw;
}
