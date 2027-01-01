import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  Accessibility,
  AudioLines,
  Bell,
  ClipboardList,
  FilePlus2,
  GraduationCap,
  History,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Menu,
  MessageSquareWarning,
  ScrollText,
  Settings,
  Trophy,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useMe, useSavePrefs } from "@/hooks/use-me";
import { supabase } from "@/integrations/supabase/client";
import {
  askAssistant,
  listNotifications,
  markNotificationsRead,
  setMyLanguage,
} from "@/lib/account.functions";
import {
  PORTAL_HELP,
  PORTAL_HELP_HI,
  type NavTarget,
} from "@/lib/voice-commands";
import { cn } from "@/lib/utils";

import { usePrefs } from "./prefs-provider";
import { formatDate, Logo } from "./ui-bits";
import { MicButton, VoicePanel } from "./voice-panel";
import { useVoice, useVoiceHandler } from "./voice-provider";

type NavPath =
  | "/dashboard"
  | "/exams"
  | "/results"
  | "/history"
  | "/profile"
  | "/settings/accessibility"
  | "/settings/voice"
  | "/support"
  | "/teacher/exams"
  | "/teacher/exams/new"
  | "/teacher/students"
  | "/admin/users"
  | "/admin/exams"
  | "/admin/activity"
  | "/admin/feedback"
  | "/admin/settings";

interface NavItem {
  to: NavPath;
  label: string;
  icon: LucideIcon;
}

// Common sidebar items for all roles.
// Voice Assistant is available only to students.
const COMMON: NavItem[] = [
  { to: "/profile", label: "Profile", icon: User },
  {
    to: "/settings/accessibility",
    label: "Accessibility",
    icon: Accessibility,
  },
  { to: "/support", label: "Feedback and support", icon: LifeBuoy },
];

const NAV: Record<"student" | "teacher" | "admin", NavItem[]> = {
  student: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/exams", label: "Exams", icon: ClipboardList },
    { to: "/results", label: "Results", icon: Trophy },
    { to: "/history", label: "Exam history", icon: History },
    { to: "/profile", label: "Profile", icon: User },
    {
      to: "/settings/accessibility",
      label: "Accessibility",
      icon: Accessibility,
    },
    {
      to: "/settings/voice",
      label: "Voice assistant",
      icon: AudioLines,
    },
    { to: "/support", label: "Feedback and support", icon: LifeBuoy },
  ],

  teacher: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/teacher/exams", label: "My exams", icon: ClipboardList },
    { to: "/teacher/exams/new", label: "Create exam", icon: FilePlus2 },
    {
      to: "/teacher/students",
      label: "Student performance",
      icon: GraduationCap,
    },
    ...COMMON,
  ],

  admin: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/users", label: "Users", icon: Users },
    { to: "/admin/exams", label: "Examinations", icon: ClipboardList },
    { to: "/admin/activity", label: "Activity log", icon: ScrollText },
    {
      to: "/admin/feedback",
      label: "Complaints and feedback",
      icon: MessageSquareWarning,
    },
    {
      to: "/admin/settings",
      label: "Platform settings",
      icon: Settings,
    },
    ...COMMON.filter((item) => item.to !== "/support"),
  ],
};

// Voice navigation is available only to students.
const VOICE_TARGETS: Partial<Record<NavTarget, NavPath>> = {
  dashboard: "/dashboard",
  exams: "/exams",
  results: "/results",
  history: "/history",
  profile: "/profile",
  accessibility: "/settings/accessibility",
  voice: "/settings/voice",
  support: "/support",
};

function NavList({
  items,
  onNavigate,
}: {
  items: NavItem[];
  onNavigate?: () => void;
}) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item.to}>
          <Link
            to={item.to}
            {...(onNavigate ? { onClick: onNavigate } : {})}
            activeOptions={{ exact: item.to === "/teacher/exams" }}
            className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-base font-medium text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            activeProps={{
              className:
                "bg-sidebar-accent text-sidebar-accent-foreground font-bold",
              "aria-current": "page",
            }}
          >
            <item.icon aria-hidden="true" className="size-5 shrink-0" />
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { stopListening, stopSpeaking } = useVoice();

  return useCallback(async () => {
    stopSpeaking();
    stopListening();

    await queryClient.cancelQueries();
    queryClient.clear();

    await supabase.auth.signOut();

    void navigate({ to: "/auth", replace: true });
  }, [queryClient, navigate, stopListening, stopSpeaking]);
}

function Notifications({ unread }: { unread: number }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const list = useServerFn(listNotifications);
  const mark = useServerFn(markNotificationsRead);

  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => list(),
    enabled: open,
  });

  const markRead = useMutation({
    mutationFn: () => mark(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["me"] }),
  });

  return (
    <Popover
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o && unread) markRead.mutate();
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="relative"
          aria-label={
            unread ? `Notifications, ${unread} unread` : "Notifications"
          }
        >
          <Bell aria-hidden="true" />

          {unread > 0 && (
            <span
              aria-hidden="true"
              className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground"
            >
              {unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-88 max-w-[calc(100vw-2rem)] p-0"
      >
        <h2 className="border-b border-border px-4 py-3 text-base font-bold">
          Notifications
        </h2>

        <div className="max-h-96 overflow-y-auto">
          {isLoading && (
            <p className="px-4 py-6 text-sm text-muted-foreground">
              Loading notifications…
            </p>
          )}

          {data && data.length === 0 && (
            <p className="px-4 py-6 text-sm text-muted-foreground">
              You have no notifications yet.
            </p>
          )}

          <ul>
            {data?.map((n) => (
              <li
                key={n.id}
                className="border-b border-border px-4 py-3 last:border-0"
              >
                <p className="font-semibold">{n.title}</p>
                <p className="text-sm text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {formatDate(n.created_at, true)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const me = useMe();
  const location = useLocation();
  const navigate = useNavigate();

  const { setPrefs, setLanguage } = usePrefs();
  const { speak, pick, setPersist } = useVoice();

  const savePrefs = useSavePrefs();
  const saveLanguage = useServerFn(setMyLanguage);

  // Only active student accounts can use the voice assistant.
  const voiceEnabled = me.role === "student" && !me.suspended;

  useEffect(
    () =>
      setPersist({
        prefs: savePrefs,
        language: (code) => {
          saveLanguage({ data: { language: code } }).catch(() => undefined);
        },
      }),
    [setPersist, savePrefs, saveLanguage],
  );

  const signOut = useSignOut();
  const ask = useServerFn(askAssistant);
  const [mobileOpen, setMobileOpen] = useState(false);

  const role = me.role === "pending" ? "student" : me.role;
  const items = me.role === "pending" || me.suspended ? [] : NAV[role];
  const focusMode = location.pathname.startsWith("/attempt/");

  // Account preferences win over whatever this device remembered.
  const synced = useRef(false);

  useEffect(() => {
    if (synced.current) return;

    synced.current = true;

    if (me.prefs) setPrefs(me.prefs);
    setLanguage(me.profile.language);
  }, [me, setPrefs, setLanguage]);

  // Sign out after a long idle period, but never in the middle of an exam.
  useEffect(() => {
    if (focusMode) return;

    const limit = me.settings.sessionTimeoutMinutes * 60_000;
    let last = Date.now();

    const touch = () => {
      last = Date.now();
    };

    const events = ["keydown", "pointerdown", "scroll"] as const;

    events.forEach((e) =>
      window.addEventListener(e, touch, { passive: true }),
    );

    const timer = window.setInterval(() => {
      if (Date.now() - last > limit) {
        toast.info("You were signed out because the session was idle.");
        void signOut();
      }
    }, 30_000);

    return () => {
      events.forEach((e) => window.removeEventListener(e, touch));
      window.clearInterval(timer);
    };
  }, [focusMode, me.settings.sessionTimeoutMinutes, signOut]);

  // Ignore dashboard voice commands for teachers and administrators.
  useVoiceHandler((command, heard) => {
    if (!voiceEnabled || focusMode) return false;

    if (command.type === "navigate") {
      const to = VOICE_TARGETS[command.target];

      if (!to) {
        void speak("That page is not available for your account.");
        return true;
      }

      void navigate({ to });
      return true;
    }

    if (command.type === "logout") {
      void speak("Signing you out.");
      void signOut();
      return true;
    }

    if (command.type === "help") {
      void speak(pick(PORTAL_HELP, PORTAL_HELP_HI));
      return true;
    }

    if (
      command.type === "unknown" &&
      /^(how|what|where|when|why|can|could|do|does|is|tell|explain)\b/i.test(
        heard,
      )
    ) {
      void speak("Let me check.", { interrupt: true });

      ask({ data: { question: heard } })
        .then((r) => speak(r.answer))
        .catch(() =>
          speak(
            "The portal guide is not available right now. Say help to hear the commands.",
          ),
        );

      return true;
    }

    return false;
  });

  if (focusMode) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-background">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to main content
      </a>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col bg-sidebar p-4 text-sidebar-foreground lg:flex">
        <Link
          to="/dashboard"
          className="mb-6 rounded-lg px-2 py-2"
          aria-label="स्वरlekh dashboard"
        >
          <Logo onDark />
        </Link>

        <nav aria-label="Main" className="flex-1 overflow-y-auto">
          <NavList items={items} />
        </nav>

        <div className="mt-4 rounded-xl border border-sidebar-border p-3">
          <p className="truncate font-semibold">
            {me.profile.full_name || me.profile.email}
          </p>

          <p className="text-sm capitalize text-sidebar-foreground/75">
            {me.role === "admin"
              ? "Administrator"
              : me.role === "pending"
                ? "Awaiting approval"
                : me.role}
          </p>

          <button
            type="button"
            onClick={() => void signOut()}
            className="mt-3 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 font-semibold hover:bg-sidebar-accent"
          >
            <LogOut aria-hidden="true" className="size-5" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          {/* Mobile sidebar */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-label="Open menu"
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>

            <SheetContent
              side="left"
              className="w-80 border-sidebar-border bg-sidebar p-4 text-sidebar-foreground"
            >
              <SheetHeader className="mb-4 text-left">
                <SheetTitle asChild>
                  <div>
                    <Logo onDark />
                  </div>
                </SheetTitle>

                <SheetDescription className="text-sidebar-foreground/75">
                  {me.profile.full_name}
                </SheetDescription>
              </SheetHeader>

              <nav aria-label="Main">
                <NavList
                  items={items}
                  onNavigate={() => setMobileOpen(false)}
                />
              </nav>

              <button
                type="button"
                onClick={() => void signOut()}
                className="mt-4 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 font-semibold hover:bg-sidebar-accent"
              >
                <LogOut aria-hidden="true" className="size-5" />
                Sign out
              </button>
            </SheetContent>
          </Sheet>

          <div className="lg:hidden">
            <Logo />
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Voice controls are visible only to students. */}
            {voiceEnabled && (
              <>
                <MicButton className="hidden sm:inline-flex" />

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label="Voice assistant panel"
                    >
                      <AudioLines aria-hidden="true" />
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent
                    align="end"
                    className="w-96 max-w-[calc(100vw-2rem)]"
                  >
                    <h2 className="mb-3 text-base font-bold">
                      Voice assistant
                    </h2>

                    <VoicePanel compact />

                    <p className="mt-3 text-sm text-muted-foreground">
                      Shortcuts: Alt + V turns the microphone on or off.
                      Escape stops speech. Say “help” to hear all commands,
                      or ask a question such as “how do I start an exam”.
                    </p>
                  </PopoverContent>
                </Popover>
              </>
            )}

            <Notifications unread={me.unread} />
          </div>
        </header>

        <main
          id="main"
          tabIndex={-1}
          className={cn(
            "mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8",
          )}
        >
          {children}
        </main>
      </div>
    </div>
  );
}