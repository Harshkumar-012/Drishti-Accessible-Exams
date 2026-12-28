//#region node_modules/.nitro/vite/services/ssr/assets/timer-v__NwtNy.js
var WARNING_MINUTES = [
	15,
	5,
	1
];
/** Exam length in seconds including an authorised extra-time percentage. */
function allowedSeconds(durationMinutes, extraTimePercent) {
	const pct = Math.min(200, Math.max(0, extraTimePercent));
	return Math.round(durationMinutes * 60 * (1 + pct / 100));
}
/** Seconds of pause that count, capped by what is left of the pause allowance. */
function effectivePauseSeconds(pausedAtMs, nowMs, maxPauseMinutes, pauseUsedSeconds) {
	if (pausedAtMs === null) return 0;
	const budget = Math.max(0, maxPauseMinutes * 60 - pauseUsedSeconds);
	return Math.min(budget, Math.max(0, Math.floor((nowMs - pausedAtMs) / 1e3)));
}
/** The deadline as it stands now: a running pause pushes it out until the allowance runs out. */
function effectiveDeadlineMs(a, maxPauseMinutes, nowMs) {
	return a.deadlineMs + effectivePauseSeconds(a.pausedAtMs, nowMs, maxPauseMinutes, a.pauseUsedSeconds) * 1e3;
}
function formatClock(totalSeconds) {
	const s = Math.max(0, Math.floor(totalSeconds));
	const h = Math.floor(s / 3600);
	const m = Math.floor(s % 3600 / 60);
	const sec = s % 60;
	const mm = String(m).padStart(2, "0");
	const ss = String(sec).padStart(2, "0");
	return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
function spokenRemaining(totalSeconds, hindi = false) {
	const s = Math.max(0, Math.floor(totalSeconds));
	if (s === 0) return hindi ? "समय समाप्त हो गया है" : "No time remaining";
	const h = Math.floor(s / 3600);
	const m = Math.floor(s % 3600 / 60);
	const sec = s % 60;
	const parts = [];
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
function dueAnnouncement(prevSeconds, nowSeconds, intervalMinutes) {
	for (const m of WARNING_MINUTES) if (prevSeconds > m * 60 && nowSeconds <= m * 60) return {
		kind: "warning",
		minutes: m
	};
	if (intervalMinutes > 0) {
		const step = intervalMinutes * 60;
		const prevBucket = Math.ceil(prevSeconds / step);
		const nowBucket = Math.ceil(nowSeconds / step);
		if (nowBucket < prevBucket && nowSeconds > 0) return {
			kind: "interval",
			minutes: nowBucket * intervalMinutes
		};
	}
	return null;
}
//#endregion
export { formatClock as a, effectivePauseSeconds as i, dueAnnouncement as n, spokenRemaining as o, effectiveDeadlineMs as r, allowedSeconds as t };
