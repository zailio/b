import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: unknown[]): string {
  return twMerge(clsx(inputs as ClassValue[]));
}

// "HH:MM" -> minutes since midnight; hours 1-7 are treated as PM.
const parseToMinutes = (str: string) => {
  if (!str) return 0;
  const [time] = str.split(" ");
  let [h, m] = time.split(":").map(Number);
  if (h >= 1 && h < 8) h += 12;
  return h * 60 + m;
};

// True if the current time falls within a "HH:MM - HH:MM" range.
export function isNowWithin(timeRange: string): boolean {
  if (!timeRange) return false;
  const [startStr, endStr] = timeRange.split(" - ");
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  return (
    currentMinutes >= parseToMinutes(startStr) &&
    currentMinutes <= parseToMinutes(endStr)
  );
}
