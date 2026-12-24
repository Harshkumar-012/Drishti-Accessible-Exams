/** Saves text as a file on the person's device. */
export function downloadText(filename: string, content: string, type = "text/plain;charset=utf-8") {
  const blob = new Blob([type.startsWith("text/csv") ? "\uFEFF" + content : content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function toCsv(rows: (string | number | null)[][]): string {
  return rows.map((r) => r.map((cell) => {
    const s = cell === null ? "" : String(cell);
    // A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
    const safe = /^[=+\-@]/.test(s) && typeof cell !== "number" ? `'${s}` : s;
    return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  }).join(",")).join("\n");
}
