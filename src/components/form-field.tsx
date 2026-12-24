import { useId, type ComponentProps, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { FieldError } from "./ui-bits";
import { useVoice } from "./voice-provider";

interface BaseProps {
  label: string;
  error?: string | undefined;
  hint?: string;
  /** Says the label aloud when the field takes focus, for people relying on the built-in voice. */
  spoken?: boolean;
}

export function TextField({ label, error, hint, spoken, id: givenId, ...props }: BaseProps & ComponentProps<typeof Input>) {
  const auto = useId();
  const id = givenId ?? auto;
  const { speak } = useVoice();
  const describedBy = [error ? `${id}-error` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ");
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-base font-semibold">
        {label}
        {props.required && <span className="text-destructive" aria-hidden="true"> *</span>}
      </Label>
      <Input
        id={id}
        aria-invalid={error ? true : undefined}
        {...(describedBy ? { "aria-describedby": describedBy } : {})}
        {...props}
        onFocus={(e) => {
          if (spoken) void speak(`${label}${hint ? `. ${hint}` : ""}`);
          props.onFocus?.(e);
        }}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function TextAreaField({ label, error, hint, id: givenId, ...props }: BaseProps & ComponentProps<typeof Textarea>) {
  const auto = useId();
  const id = givenId ?? auto;
  const describedBy = [error ? `${id}-error` : "", hint ? `${id}-hint` : ""].filter(Boolean).join(" ");
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-base font-semibold">
        {label}
        {props.required && <span className="text-destructive" aria-hidden="true"> *</span>}
      </Label>
      <Textarea id={id} aria-invalid={error ? true : undefined} {...(describedBy ? { "aria-describedby": describedBy } : {})} {...props} />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <Label htmlFor={htmlFor} className="mb-1.5 block text-base font-semibold">
        {label}
      </Label>
      {children}
      {hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Collects the first message per field from a failed zod parse. */
export function fieldErrors(issues: readonly { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border p-4">
      <div>
        <Label htmlFor={id} className="text-base font-semibold">
          {label}
        </Label>
        <p id={`${id}-d`} className="text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} aria-describedby={`${id}-d`} className="scale-125" />
    </div>
  );
}

