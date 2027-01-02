import { createFileRoute, Link } from "@tanstack/react-router";
import {
  GraduationCap,
  Presentation,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: Landing,
});

const roles = [
  { role: "student", label: "Student", icon: GraduationCap },
  { role: "teacher", label: "Teacher", icon: Presentation },
  { role: "admin", label: "Administrator", icon: ShieldCheck },
] as const;

const demoRoles = [
  { role: "student", label: "Student" },
  { role: "teacher", label: "Teacher" },
] as const;

function Landing() {
  const [continued, setContinued] = useState(false);

  return (
    <main
      className="min-h-screen text-white"
      style={{
        background:
          "linear-gradient(110deg,rgba(5,26,35,.88),rgba(8,37,48,.55)), url('/exam-background.svg') center/cover fixed",
      }}
    >
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-12 sm:px-12">
        <div className="max-w-2xl">

          {/* Svarlekh Logo */}
          <img
            src="/svarlekh.webp"
            alt="स्वरlekh Logo"
            className="mb-5 h-28 w-auto rounded-xl object-contain sm:h-36"
          />
          

          <h1 className="font-display text-4xl font-extrabold sm:text-6xl">
            Accessible Exam Portal
          </h1>

          <p className="mt-4 text-lg text-white/90">
            Every student deserves an equal opportunity.
          </p>

          {!continued ? (
            <button
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 font-bold text-slate-900 focus-visible:outline-4 focus-visible:outline-cyan-300"
              onClick={() => setContinued(true)}
            >
              Continue <ArrowRight aria-hidden="true" />
            </button>
          ) : (
            <section
              aria-label="Choose your role"
              className="mt-8 rounded-2xl bg-slate-950/85 p-6"
            >
              <h2 className="text-2xl font-bold">
                Select your role
              </h2>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {roles.map(({ role, label, icon: Icon }) => (
                  <Link
                    key={role}
                    to="/auth"
                    search={{ role }}
                    className="flex items-center gap-3 rounded-xl border border-white/40 bg-white/10 p-4 font-semibold hover:bg-white/20 focus-visible:outline-4 focus-visible:outline-cyan-300"
                  >
                    <Icon aria-hidden="true" />
                    {label}
                  </Link>
                ))}
              </div>

              {/* Demo Accounts */}
              <h3 className="mt-6 font-semibold">
                Demo accounts
              </h3>

              <p className="mt-1 text-sm text-white/80">
                Use the demo credentials to explore the portal.
              </p>

              <div className="mt-3 flex flex-wrap gap-3">
                {demoRoles.map(({ role, label }) => (
                  <Link
                    key={role}
                    to="/auth"
                    search={{ role, demo: true }}
                    className="rounded-full border border-white/50 px-4 py-2 hover:bg-white/20"
                  >
                    Demo {label}
                  </Link>
                ))}
              </div>

              <div className="mt-4 text-sm text-white/80">
                <p>Demo Roll No / Teacher ID: 12345</p>
                <p>Demo Password: 12345678</p>
              </div>

              <button
                className="mt-5 underline"
                onClick={() => setContinued(false)}
              >
                Back
              </button>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}