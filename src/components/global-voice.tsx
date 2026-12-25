import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { MicButton } from "./voice-panel";
import { useVoice, useVoiceHandler } from "./voice-provider";

const PUBLIC_PATHS = ["/", "/auth", "/register", "/forgot-password", "/reset-password"];

/** Voice commands that work before sign-in, and the microphone button on the home page. */
export function GlobalVoiceCommands() {
  const navigate = useNavigate();
  const pathname = useLocation({ select: (l) => l.pathname });
  const { speak, pick, setKeepListening } = useVoice();
  const isPublic = PUBLIC_PATHS.includes(pathname);

  // Before sign-in the microphone stays on between commands, so signing in needs no key press.
  useEffect(() => {
    if (!isPublic) return;
    setKeepListening(true);
    return () => setKeepListening(false);
  }, [isPublic, setKeepListening]);

  useVoiceHandler((command) => {
    if (!isPublic) {
      if (command.type === "open_login" || command.type === "login" || command.type === "enter_email" || command.type === "enter_password") {
        void speak(pick("You are already signed in.", "आप पहले से साइन इन हैं।"));
        return true;
      }
      return false;
    }
    if (pathname === "/auth") return false;
    if (command.type === "open_login" || command.type === "login" || command.type === "start" || command.type === "enter_email" || command.type === "enter_password") {
      void speak(pick("Opening the sign in page.", "साइन इन पेज खुल रहा है।"));
      void navigate({ to: "/auth" });
      return true;
    }
    if (command.type === "help") {
      void speak(
        pick(
          "You are not signed in yet. Say open login to go to the sign in page. After signing in, say start exam. You can also say speak faster, speak slower, or switch to Hindi.",
          "आपने अभी साइन इन नहीं किया है। साइन इन पेज पर जाने के लिए लॉगिन खोलें बोलें। साइन इन के बाद परीक्षा शुरू करें बोलें। आप तेज़ बोलें, धीरे बोलें, या अंग्रेज़ी में बोलें भी कह सकते हैं।",
        ),
      );
      return true;
    }
    return false;
  });

  if (pathname !== "/") return null;
  return (
    <div className="fixed bottom-4 right-4 z-40">
      <MicButton size="lg" className="bg-background shadow-elegant data-[state=on]:bg-primary" />
    </div>
  );
}
