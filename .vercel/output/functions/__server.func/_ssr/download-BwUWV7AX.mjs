//#region node_modules/.nitro/vite/services/ssr/assets/download-BwUWV7AX.js
/** Saves text as a file on the person's device. */
function downloadText(filename, content, type = "text/plain;charset=utf-8") {
	const blob = new Blob([type.startsWith("text/csv") ? "﻿" + content : content], { type });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = filename;
	document.body.appendChild(link);
	link.click();
	link.remove();
	window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function toCsv(rows) {
	return rows.map((r) => r.map((cell) => {
		const s = cell === null ? "" : String(cell);
		const safe = /^[=+\-@]/.test(s) && typeof cell !== "number" ? `'${s}` : s;
		return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, "\"\"")}"` : safe;
	}).join(",")).join("\n");
}
//#endregion
export { toCsv as n, downloadText as t };
