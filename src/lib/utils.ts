/**
 * Format token amount from wei to human-readable string.
 * @param wei - Amount in wei (BigInt)
 * @param dp - Decimal places to show
 */
export function fmtTokens(wei: bigint, dp = 4): string {
  if (wei === 0n) return "0.0000";
  const divisor = 10n ** 18n;
  const whole = wei / divisor;
  const remainder = wei % divisor;
  const decStr = remainder.toString().padStart(18, "0").slice(0, dp);
  return `${whole.toString()}.${decStr}`;
}

/**
 * Format token amount with more decimals for the live ticking counter.
 */
export function fmtTokensLive(wei: bigint): string {
  if (wei === 0n) return "0.000000";
  const divisor = 10n ** 18n;
  const whole = wei / divisor;
  const remainder = wei % divisor;
  const decStr = remainder.toString().padStart(18, "0").slice(0, 6);
  return `${whole.toString()}.${decStr}`;
}

/**
 * Format a duration in seconds to "2d 4h 30m" format.
 */
export function fmtDuration(seconds: number): string {
  if (seconds <= 0) return "0s";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts: string[] = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  if (s > 0 && d === 0) parts.push(`${s}s`);
  return parts.join(" ") || "0s";
}

/**
 * Format time remaining until stopTime as a countdown string.
 */
export function fmtTimeLeft(stopTime: number): string {
  const now = Math.floor(Date.now() / 1000);
  const remaining = stopTime - now;
  if (remaining <= 0) return "Completed";
  return fmtDuration(remaining);
}

/**
 * Compute stream progress as a percentage (0–100).
 */
export function streamProgress(startTime: number, stopTime: number): number {
  const now = Math.floor(Date.now() / 1000);
  if (now <= startTime) return 0;
  if (now >= stopTime) return 100;
  const elapsed = now - startTime;
  const duration = stopTime - startTime;
  return Math.min(100, Math.floor((elapsed / duration) * 100));
}

/**
 * Pure client-side calculation of streamed amount at current time.
 * Mirrors the contract's streamedAmount logic.
 */
export function calcStreamedNow(
  ratePerSecond: bigint,
  startTime: number,
  stopTime: number
): bigint {
  const now = Math.floor(Date.now() / 1000);
  if (now <= startTime) return 0n;
  const effectiveTime = Math.min(now, stopTime);
  const elapsed = BigInt(effectiveTime - startTime);
  return ratePerSecond * elapsed;
}

/**
 * Shorten an Ethereum address to "0x1234...abcd" format.
 */
export function shortAddr(addr: string): string {
  if (!addr || addr.length < 10) return addr;
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

/**
 * Format a Unix timestamp to "Jun 12, 14:30" format.
 */
export function fmtDate(ts: number): string {
  const d = new Date(ts * 1000);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
