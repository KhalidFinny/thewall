const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;

export function formatRelativeTime(
	iso: string,
	now: number = Date.now(),
): string {
	const timestamp = Date.parse(iso);
	if (Number.isNaN(timestamp)) return "";

	const diff = Math.max(0, now - timestamp);
	if (diff < MINUTE) return "now";
	if (diff < HOUR) return `${Math.floor(diff / MINUTE)}m`;
	if (diff < DAY) return `${Math.floor(diff / HOUR)}h`;
	if (diff < WEEK) return `${Math.floor(diff / DAY)}d`;

	return new Intl.DateTimeFormat("en-US", {
		month: "short",
		day: "numeric",
	}).format(timestamp);
}
