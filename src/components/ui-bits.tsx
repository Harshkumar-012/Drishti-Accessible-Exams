import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { AlertTriangle, Loader2, type LucideIcon } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// New Logo - Only Image
export function Logo({ className }: { className?: string }) {
  return (
    <img
      src="/svarlekh.webp"
      alt="स्वरlekh logo"
      className={cn(
        "h-16 w-50 rounded-xl",
        className
      )}
    />
  );
}

/** Page title. It takes focus when the page opens so screen readers announce where the person is. */
export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const active = document.activeElement;

    if (
      active instanceof HTMLInputElement ||
      active instanceof HTMLTextAreaElement
    )
      return;

    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1 text-sm font-bold uppercase tracking-widest text-primary">
            {eyebrow}
          </p>
        )}

        <h1
          ref={ref}
          tabIndex={-1}
          className="text-3xl font-extrabold text-foreground sm:text-4xl"
        >
          {title}
        </h1>

        {description && (
          <p className="mt-2 max-w-2xl text-base text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: "primary" | "navy" | "success" | "warning";
}) {
  const tones = {
    primary: "bg-accent text-accent-foreground",
    navy: "bg-navy text-navy-foreground",
    success: "bg-success text-success-foreground",
    warning: "bg-warning text-warning-foreground",
  };

  return (
    <Card className="shadow-soft">
      <CardContent className="flex items-center gap-4 p-5">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-12 shrink-0 place-items-center rounded-xl",
            tones[tone]
          )}
        >
          <Icon className="size-6" />
        </span>

        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">
            {label}
          </p>

          <p className="font-display text-2xl font-extrabold text-foreground">
            {value}
          </p>

          {hint && (
            <p className="text-sm text-muted-foreground">
              {hint}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-border bg-card px-6 py-12 text-center">
      <span
        aria-hidden="true"
        className="mb-4 grid size-14 place-items-center rounded-2xl bg-accent text-accent-foreground"
      >
        <Icon className="size-7" />
      </span>

      <h2 className="text-xl font-bold">
        {title}
      </h2>

      <p className="mt-2 max-w-md text-muted-foreground">
        {description}
      </p>

      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function LoadingBlock({
  label = "Loading",
}: {
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted-foreground"
    >
      <Loader2
        aria-hidden="true"
        className="size-8 animate-spin text-primary"
      />

      <p className="text-base font-medium">
        {label}…
      </p>
    </div>
  );
}

export function RouteError({
  error,
  reset,
}: ErrorComponentProps) {
  const router = useRouter();

  const message =
    error instanceof Error &&
    error.message &&
    error.message.length < 200
      ? error.message
      : "Something went wrong while loading this page.";

  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center"
    >
      <span
        aria-hidden="true"
        className="mb-4 grid size-14 place-items-center rounded-2xl bg-destructive text-destructive-foreground"
      >
        <AlertTriangle className="size-7" />
      </span>

      <h1 className="text-2xl font-bold">
        This page could not be loaded
      </h1>

      <p className="mt-2 text-muted-foreground">
        {message}
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          onClick={() => {
            void router.invalidate();
            reset();
          }}
        >
          Try again
        </Button>

        <Button asChild variant="outline">
          <Link to="/">Go to the home page</Link>
        </Button>
      </div>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <h1 className="text-2xl font-bold">
        Page not found
      </h1>

      <p className="mt-2 text-muted-foreground">
        The page you asked for does not exist or was removed.
      </p>

      <Button asChild className="mt-6">
        <Link to="/">Go to the home page</Link>
      </Button>
    </div>
  );
}

const STATUS_STYLE: Record<string, string> = {
  published: "bg-success text-success-foreground",
  available: "bg-success text-success-foreground",
  graded: "bg-success text-success-foreground",
  resolved: "bg-success text-success-foreground",
  active: "bg-success text-success-foreground",
  draft: "bg-muted text-foreground border border-border",
  closed: "bg-navy text-navy-foreground",
  completed: "bg-navy text-navy-foreground",
  in_progress: "bg-warning text-warning-foreground",
  submitted: "bg-warning text-warning-foreground",
  upcoming: "bg-accent text-accent-foreground",
  open: "bg-warning text-warning-foreground",
  pending: "bg-warning text-warning-foreground",
  suspended: "bg-destructive text-destructive-foreground",
  practice: "bg-accent text-accent-foreground",
  exam: "bg-secondary text-secondary-foreground",
};

const STATUS_LABEL: Record<string, string> = {
  in_progress: "In progress",
  submitted: "Awaiting review",
  graded: "Marked",
  pending: "Awaiting approval",
};

export function StatusBadge({
  status,
  label,
}: {
  status: string;
  label?: string;
}) {
  const text =
    label ??
    STATUS_LABEL[status] ??
    status.charAt(0).toUpperCase() +
      status.slice(1).replace(/_/g, " ");

  return (
    <Badge
      className={cn(
        "border-transparent px-2.5 py-1 text-sm font-semibold shadow-none hover:bg-none",
        STATUS_STYLE[status] ?? "bg-muted text-foreground"
      )}
    >
      {text}
    </Badge>
  );
}

export function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string | undefined;
}) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-destructive"
    >
      <AlertTriangle
        aria-hidden="true"
        className="size-4 shrink-0"
      />
      {message}
    </p>
  );
}

export function formatDate(
  value: string | null | undefined,
  withTime = false
): string {
  if (!value) return "—";

  const d = new Date(value);

  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime
      ? {
          hour: "2-digit",
          minute: "2-digit",
        }
      : {}),
  });
}

export function errorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (err instanceof Error && err.message) {
    // Validation errors arrive as a JSON list of issues;
    // show the first one in plain words.
    try {
      const parsed: unknown = JSON.parse(err.message);

      if (Array.isArray(parsed)) {
        const first: unknown = parsed[0];

        if (
          first &&
          typeof first === "object" &&
          "message" in first &&
          typeof first.message === "string"
        )
          return first.message;
      }
    } catch {
      /* not JSON */
    }

    if (
      err.message.length < 300 &&
      !err.message.startsWith("Unauthorized")
    )
      return err.message;
  }

  return fallback;
}