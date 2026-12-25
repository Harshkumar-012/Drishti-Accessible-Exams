export const WARNING_MINUTES = [15, 5, 1] as const;

/** Exam length in seconds including an authorised extra-time percentage. */
export function allowedSeconds(durationMinutes: number, extraTimePercent: number): number {
  const pct = Math.min(200, Math.max(0, extraTimePercent));
  return Math.round(durationMinutes * 60 * (1 + pct / 100));
}

/** Seconds of pause that count, capped by what is left of the pause allowance. */
export function effectivePauseSeconds(pausedAtMs: number | null, nowMs: number, maxPauseMinutes: number, pauseUsedSeconds: number): number {
  if (pausedAtMs === null) return 0;
  const budget = Math.max(0, maxPauseMinutes * 60 - pauseUsedSeconds);
  return Math.min(budget, Math.max(0, Math.floor((nowMs - pausedAtMs) / 1000)));
}

/** The deadline as it stands now: a running pause pushes it out until the allowance runs out. */
export function effectiveDeadlineMs(a: { deadlineMs: number; pausedAtMs: number | null; pauseUsedSeconds: number }, maxPauseMinutes: number, nowMs: number): number {
  return a.deadlineMs + effectivePauseSeconds(a.pausedAtMs, nowMs, maxPauseMinutes, a.pauseUsedSeconds) * 1000;
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function spokenRemaining(totalSeconds: number, hindi = false): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  if (s === 0) return hindi ? "समय समाप्त हो गया है" : "No time remaining";
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const parts: string[] = [];
  if (hindi) {
    if (h) parts.push(`${h} घंटे`);
    if (m) parts.push(`${m} मिनट`);
    if (!h && (m < 5 || !m) && sec) parts.push(`${sec} सेकंड`);
    return `${parts.join(" और ")} शेष हैं`;
  }
  if (h) parts.push(`${h} ${h === 1 ? "hour" : "hours"}`);
  if (m) parts.push(`${m} ${m === 1 ? "minute" : "minutes"}`);
  if (!h && (m < 5 || !m) && sec) parts.push(`${sec} ${sec === 1 ? "second" : "seconds"}`);
  return `${parts.join(" and ")} remaining`;
}

/**
 * Which announcement, if any, is due when the clock moves from prevSeconds to nowSeconds.
 * Fixed warnings (15, 5, 1 minutes) win over the regular interval announcement.
 */
export function dueAnnouncement(prevSeconds: number, nowSeconds: number, intervalMinutes: number): { kind: "warning" | "interval"; minutes: number } | null {
  for (const m of WARNING_MINUTES) {
    if (prevSeconds > m * 60 && nowSeconds <= m * 60) return { kind: "warning", minutes: m };
  }
  if (intervalMinutes > 0) {
    const step = intervalMinutes * 60;
    const prevBucket = Math.ceil(prevSeconds / step);
    const nowBucket = Math.ceil(nowSeconds / step);
    if (nowBucket < prevBucket && nowSeconds > 0) return { kind: "interval", minutes: nowBucket * intervalMinutes };
  }
  return null;
}
