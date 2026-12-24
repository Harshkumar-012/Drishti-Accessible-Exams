import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * A chart with a text alternative: the picture is hidden from assistive technology and the same
 * numbers are offered as a real table, which screen readers and braille displays can read.
 */
export function ChartFigure({ title, summary, columns, rows, children }: { title: string; summary: string; columns: string[]; rows: (string | number)[][]; children: ReactNode }) {
  return (
    <Card className="shadow-soft">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{summary}</p>
      </CardHeader>
      <CardContent>
        <div aria-hidden="true" className="h-64 w-full">
          {children}
        </div>
        <details className="mt-3 rounded-lg border border-border">
          <summary className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold text-primary">Show {title.toLowerCase()} as a table</summary>
          <div className="overflow-x-auto px-3 pb-3">
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{title}</caption>
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c} scope="col" className="border-b border-border py-2 pr-4 font-semibold">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {r.map((cell, j) =>
                      j === 0 ? (
                        <th key={j} scope="row" className="border-b border-border py-2 pr-4 font-medium">
                          {cell}
                        </th>
                      ) : (
                        <td key={j} className="border-b border-border py-2 pr-4">
                          {cell}
                        </td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </CardContent>
    </Card>
  );
}

export const chartAxis = { stroke: "var(--muted-foreground)", fontSize: 13, tickLine: false } as const;
export const chartTooltip = { contentStyle: { background: "var(--card)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" }, cursor: { fill: "var(--accent)", opacity: 0.4 } } as const;
