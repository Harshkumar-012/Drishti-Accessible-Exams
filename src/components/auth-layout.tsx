import { Link } from "@tanstack/react-router";
import { Volume2 } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "./ui-bits";
import { VoiceDock } from "./voice-panel";
import { useVoice } from "./voice-provider";

export function AuthLayout({ title, subtitle, guide, children, footer }: { title: string; subtitle: string; guide: string; children: ReactNode; footer?: ReactNode }) {
  const { speak } = useVoice();
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden flex-col justify-between bg-hero p-10 text-navy-foreground lg:flex">
        <Link to="/" aria-label="स्वरlekh home" className="w-fit rounded-lg">
          <Logo onDark />
        </Link>
        <div>
          <p className="font-display text-4xl font-extrabold leading-tight">Every student deserves an equal opportunity.</p>
          <p className="mt-4 max-w-md text-lg text-navy-foreground/85">Listen to each question, answer by voice or keyboard, and submit your exam without sighted help.</p>
        </div>
        <p className="text-sm text-navy-foreground/75">Works with screen readers, braille displays and the keyboard alone.</p>
      </aside>
      <main id="main" className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" aria-label="स्वरlekh home" className="mb-8 inline-block rounded-lg lg:hidden">
            <Logo />
          </Link>
          <h1 className="text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <Button type="button" variant="secondary" className="mt-4" onClick={() => void speak(guide, { force: true })}>
            <Volume2 aria-hidden="true" />
            Read this page aloud
          </Button>
          <VoiceDock className="mt-5" />
          <div className="mt-6">{children}</div>
          {footer && <div className="mt-6 text-base text-muted-foreground">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
