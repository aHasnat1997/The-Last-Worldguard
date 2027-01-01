const LOCALE = "en";
const SECOND = 1000;
const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** From here on, numbers are shortened in narrow places. */
const LONG = 10_000;

const full = new Intl.NumberFormat(LOCALE);
const compact = new Intl.NumberFormat(LOCALE, { notation: "compact", maximumFractionDigits: 1 });
const date = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium" });
const dateTime = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" });
const time = new Intl.DateTimeFormat(LOCALE, { timeStyle: "short" });
const shortDay = new Intl.DateTimeFormat(LOCALE, { month: "short", day: "numeric", timeZone: "UTC" });
const relative = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });
const countries = new Intl.DisplayNames([LOCALE], { type: "region", fallback: "code" });

/**
 * Writes a number with all digits.
 *
 * @param value - The number.
 * @returns For example "12,450".
 */
export const formatNumber = (value: number): string => full.format(value);

/**
 * Writes a number that has to fit into a small place.
 *
 * @param value - The number.
 * @returns For example "9,870" or "12.5K".
 */
export const formatShort = (value: number): string =>
  Math.abs(value) < LONG ? full.format(value) : compact.format(value);

/**
 * Writes a date.
 *
 * @param iso - The moment.
 * @returns For example "Jan 1, 2027".
 */
export const formatDate = (iso: string): string => date.format(new Date(iso));

/**
 * Writes a date with its time.
 *
 * @param iso - The moment.
 * @returns For example "Jan 1, 2027, 3:40 PM".
 */
export const formatDateTime = (iso: string): string => dateTime.format(new Date(iso));

/**
 * Writes the time of a day.
 *
 * @param iso - The moment.
 * @returns For example "3:40 PM".
 */
export const formatTime = (iso: string): string => time.format(new Date(iso));

/**
 * Writes a day of a chart. The server counts days in UTC.
 *
 * @param day - Such as "2027-01-31".
 * @returns For example "Jan 31".
 */
export const formatDay = (day: string): string => shortDay.format(new Date(`${day}T00:00:00Z`));

/**
 * Tells how long ago something was.
 *
 * @param iso - The moment.
 * @param now - The current time in milliseconds.
 * @returns For example "5 minutes ago".
 */
export function formatAgo(iso: string, now: number = Date.now()): string {
  const seconds = Math.round((new Date(iso).getTime() - now) / SECOND);
  const size = Math.abs(seconds);
  if (size < MINUTE) return "just now";
  if (size < HOUR) return relative.format(Math.trunc(seconds / MINUTE), "minute");
  if (size < DAY) return relative.format(Math.trunc(seconds / HOUR), "hour");
  return relative.format(Math.trunc(seconds / DAY), "day");
}

/**
 * Writes how long something takes.
 *
 * @param seconds - The duration.
 * @returns The two largest units, for example "2h 5m".
 */
export function formatDuration(seconds: number): string {
  const units: readonly (readonly [string, number])[] = [
    ["d", Math.floor(seconds / DAY)],
    ["h", Math.floor((seconds % DAY) / HOUR)],
    ["m", Math.floor((seconds % HOUR) / MINUTE)],
    ["s", Math.floor(seconds % MINUTE)],
  ];
  const first = units.findIndex(([, amount]) => amount > 0);
  if (first < 0) return "0s";
  return units
    .slice(first, first + 2)
    .filter(([, amount]) => amount > 0)
    .map(([unit, amount]) => `${String(amount)}${unit}`)
    .join(" ");
}

/**
 * Names a country.
 *
 * @param code - Two letters, such as "BD".
 * @returns The name in English.
 */
export function formatCountry(code: string): string {
  return /^[A-Z]{2}$/.test(code) ? (countries.of(code) ?? code) : "Unknown";
}

/**
 * Writes an id of the game as a name.
 *
 * @param id - Such as "orun".
 * @returns For example "Orun".
 */
export const formatId = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1).replaceAll("_", " ");
