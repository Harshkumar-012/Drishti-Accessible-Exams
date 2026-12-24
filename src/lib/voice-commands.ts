export type NavTarget = "dashboard" | "exams" | "results" | "history" | "profile" | "accessibility" | "voice" | "support";

export type VoiceCommand =
  | { type: "start" | "read" | "next" | "previous" | "save" | "time" | "submit" | "help" | "bookmark" | "dictate" | "stop_dictation" | "confirm" | "cancel" | "clear" | "status" | "pause" | "resume" | "explain" | "read_options" | "stop_speaking" | "logout" | "read_page" | "stop_listening" }
  | { type: "select"; option: string }
  | { type: "goto"; number: number }
  | { type: "navigate"; target: NavTarget }
  | { type: "answer"; text: string }
  | { type: "unknown"; text: string };

const NUMBER_WORDS: Record<string, number> = {
  zero: 0, one: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, ate: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
};

export function wordsToNumber(text: string): number | null {
  const digits = /\d+/.exec(text);
  if (digits) return Number(digits[0]);
  const words = text.toLowerCase().replace(/-/g, " ").split(/\s+/);
  let total = 0;
  let found = false;
  for (const w of words) {
    const n = NUMBER_WORDS[w];
    if (n === undefined) {
      if (found) break;
      continue;
    }
    // "to"/"for"/"ate" only count as numbers once the phrase is clearly numeric or stands alone at the end
    total += n;
    found = true;
  }
  return found ? total : null;
}

// How speech recognisers commonly hear the option letters.
const OPTION_ALIASES: Record<string, string> = {
  a: "A", ay: "A", hey: "A", eh: "A", "1": "A", one: "A", first: "A",
  b: "B", be: "B", bee: "B", "2": "B", two: "B", second: "B",
  c: "C", see: "C", sea: "C", si: "C", "3": "C", three: "C", third: "C",
  d: "D", dee: "D", the: "D", "4": "D", four: "D", fourth: "D",
  e: "E", "5": "E", five: "E", fifth: "E",
  true: "true", yes: "true", correct: "true", false: "false", no: "false", incorrect: "false",
};

const NAV: [RegExp, NavTarget][] = [
  [/\b(dashboard|home)\b/, "dashboard"],
  [/\bexams?\b|\bpractice\b/, "exams"],
  [/\bresults?\b|\bscores?\b|\bmarks\b/, "results"],
  [/\bhistory\b/, "history"],
  [/\bprofile\b/, "profile"],
  [/\baccessibility\b/, "accessibility"],
  [/\bvoice\b/, "voice"],
  [/\b(support|feedback|complaint)\b/, "support"],
];

export function parseCommand(raw: string): VoiceCommand {
  const text = raw.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim();
  if (!text) return { type: "unknown", text: raw };

  const answerMatch = /^(?:my answer is|answer is|answer|type|write)\s+(.+)$/.exec(text);
  if (answerMatch?.[1] && !/^(question|option)\b/.test(answerMatch[1])) {
    const original = raw.trim().split(/\s+/).slice(text.split(" ").length - answerMatch[1].split(" ").length).join(" ");
    return { type: "answer", text: original || answerMatch[1] };
  }

  if (/^(stop|pause) (speaking|talking|reading)$|^(be )?quiet$|^silence$/.test(text)) return { type: "stop_speaking" };
  if (/^stop listening$|^(turn )?(the )?(microphone|mic) off$/.test(text)) return { type: "stop_listening" };
  if (/^(stop|end|finish) (dictation|dictating|writing)$/.test(text)) return { type: "stop_dictation" };
  if (/\b(start|begin) (dictation|dictating|writing|answer)\b|^dictate( answer)?$/.test(text)) return { type: "dictate" };

  const select = /\b(?:select|choose|pick|mark|option|answer)\s+(?:option\s+)?([a-z0-9]+)$/.exec(text) ?? /^(?:option\s+)?([a-e]|true|false)$/.exec(text);
  if (select?.[1]) {
    const option = OPTION_ALIASES[select[1]];
    if (option) return { type: "select", option };
  }

  const goTo = /\b(?:go to|goto|jump to|open|move to)\s+(?:question\s+)?(?:number\s+)?(.+)$/.exec(text);
  if (goTo?.[1] && /question|number|\d/.test(text)) {
    const n = wordsToNumber(goTo[1]);
    if (n !== null && n > 0) return { type: "goto", number: n };
  }
  const bareQuestion = /^question\s+(?:number\s+)?(.+)$/.exec(text);
  if (bareQuestion?.[1]) {
    const n = wordsToNumber(bareQuestion[1]);
    if (n !== null && n > 0) return { type: "goto", number: n };
  }

  if (/\b(confirm|yes submit|i confirm)\b|^yes$/.test(text)) return { type: "confirm" };
  if (/^(cancel|no|never mind|nevermind)$/.test(text)) return { type: "cancel" };
  if (/\bsubmit\b|\bfinish (the )?exam\b|\bend (the )?exam\b/.test(text)) return { type: "submit" };
  if (/\b(start|begin|resume|continue) (the |my )?(exam|test|practice)\b/.test(text)) return { type: "start" };
  if (/\b(read|repeat) (the )?options\b/.test(text)) return { type: "read_options" };
  if (/\b(read|repeat)( the| this)? (question|again)\b|^repeat$|^read$|^again$/.test(text)) return { type: "read" };
  if (/\bread (the |this )?(page|screen|summary)\b|\bwhere am i\b/.test(text)) return { type: "read_page" };
  if (/\bnext\b|\bskip\b/.test(text)) return { type: "next" };
  if (/\b(previous|back|last question|go back)\b/.test(text)) return { type: "previous" };
  if (/\bsave\b/.test(text)) return { type: "save" };
  if (/\btime\b|\bhow long\b|\bclock\b/.test(text)) return { type: "time" };
  if (/\b(bookmark|flag|mark for review)\b/.test(text)) return { type: "bookmark" };
  if (/\b(clear|erase|delete|remove)( my| the)? answer\b|^clear$/.test(text)) return { type: "clear" };
  if (/\b(status|progress|how many)\b/.test(text)) return { type: "status" };
  if (/^pause( exam| the exam)?$/.test(text)) return { type: "pause" };
  if (/^resume( exam| the exam)?$/.test(text)) return { type: "resume" };
  if (/\b(explain|explanation)\b/.test(text)) return { type: "explain" };
  if (/\b(log ?out|sign ?out)\b/.test(text)) return { type: "logout" };
  if (/\bhelp\b|\bwhat can i say\b|\bcommands\b/.test(text)) return { type: "help" };

  if (/\b(go to|open|show|take me to)\b/.test(text)) {
    for (const [re, target] of NAV) if (re.test(text)) return { type: "navigate", target };
  }
  return { type: "unknown", text: raw.trim() };
}

export const EXAM_HELP =
  "You can say: read question, read options, next question, previous question, go to question number 5, select option A, select true or false, " +
  "start dictation to speak a written answer, stop dictation, clear answer, save answer, bookmark, time remaining, status, and submit exam. " +
  "Say stop speaking to interrupt me at any time.";

export const PORTAL_HELP =
  "You can say: open dashboard, open exams, open results, open history, open profile, open accessibility settings, open voice settings, open support, " +
  "read page, start exam, and log out. On the exam screen say help to hear the exam commands.";
