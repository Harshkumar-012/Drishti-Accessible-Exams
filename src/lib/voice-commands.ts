export type NavTarget =
  | "dashboard"
  | "exams"
  | "results"
  | "history"
  | "profile"
  | "accessibility"
  | "voice"
  | "support";

type SimpleCommand =
  | "start"
  | "read"
  | "next"
  | "previous"
  | "save"
  | "time"
  | "submit"
  | "help"
  | "bookmark"
  | "dictate"
  | "stop_dictation"
  | "confirm"
  | "cancel"
  | "clear"
  | "status"
  | "pause"
  | "resume"
  | "explain"
  | "read_options"
  | "stop_speaking"
  | "logout"
  | "read_page"
  | "stop_listening"
  | "open_login"
  | "enter_email"
  | "enter_password"
  | "login"
  | "read_instructions"
  | "change_answer"
  | "faster"
  | "slower"
  | "support_category"
  | "support_subject"
  | "support_message"
  | "support_read"
  | "support_send";

export type SupportCategory =
  | "accessibility"
  | "technical"
  | "complaint"
  | "feedback";

export type VoiceCommand =
  | { type: SimpleCommand }
  | { type: "support_select"; category: SupportCategory }
  | { type: "select"; option: string }
  | { type: "goto"; number: number }
  | { type: "navigate"; target: NavTarget }
  | { type: "language"; language: "hi" | "en" }
  | { type: "answer"; text: string }
  | { type: "unknown"; text: string };

// ==========================================
// NUMBER RECOGNITION
// ==========================================

const NUMBER_WORDS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  to: 2,
  too: 2,
  three: 3,
  four: 4,
  for: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  ate: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
};

export function wordsToNumber(text: string): number | null {
  const digits = /\d+/.exec(text);

  if (digits) {
    return Number(digits[0]);
  }

  const words = text
    .toLowerCase()
    .replace(/-/g, " ")
    .split(/\s+/);

  let total = 0;
  let found = false;

  for (const w of words) {
    const n = NUMBER_WORDS[w];

    if (n === undefined) {
      if (found) break;
      continue;
    }

    total += n;
    found = true;
  }

  return found ? total : null;
}

// ==========================================
// OPTION RECOGNITION
// ==========================================

const OPTION_ALIASES: Record<string, string> = {
  a: "A",
  ay: "A",
  hey: "A",
  eh: "A",
  "1": "A",
  one: "A",
  first: "A",

  b: "B",
  be: "B",
  bee: "B",
  "2": "B",
  two: "B",
  second: "B",

  c: "C",
  see: "C",
  sea: "C",
  si: "C",
  "3": "C",
  three: "C",
  third: "C",

  d: "D",
  dee: "D",
  the: "D",
  "4": "D",
  four: "D",
  fourth: "D",

  e: "E",
  "5": "E",
  five: "E",
  fifth: "E",

  true: "true",
  yes: "true",
  correct: "true",
  false: "false",
  no: "false",
  incorrect: "false",
};

// ==========================================
// NAVIGATION
// ==========================================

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

// ==========================================
// HINDI NORMALIZATION
// ==========================================

const norm = (s: string): string =>
  s.normalize("NFC")
    .replace(/\u093c/g, "")
    .replace(/\u0901/g, "\u0902");

const VERB_FORMS: [string, string[]][] = [
  [
    "करो",
    ["करें", "करे", "करिए", "करिये", "कीजिए", "कीजिये", "करना"],
  ],
  [
    "पढ़ो",
    ["पढ़ें", "पढ़े", "पढ़िए", "पढ़िये", "सुनाएं", "सुनाओ", "सुनाइए", "सुनाए"],
  ],
  [
    "चुनो",
    ["चुनें", "चुने", "चुनिए", "चुनिये"],
  ],
  [
    "दोहराओ",
    ["दोहराएं", "दोहराए", "दोहराइए", "दोहराइये"],
  ],
  [
    "खोलो",
    ["खोलें", "खोले", "खोलिए", "खोलिये"],
  ],
  [
    "बदलो",
    ["बदलें", "बदले", "बदलिए", "बदलिये"],
  ],
  [
    "दिखाओ",
    ["दिखाएं", "दिखाए", "दिखाइए", "बताएं", "बताए", "बताइए", "बताओ"],
  ],
  [
    "जाओ",
    ["जाएं", "जाए", "जाइए", "जाइये", "चलें", "चलो", "चलिए"],
  ],
  [
    "लिखो",
    ["लिखें", "लिखे", "लिखिए"],
  ],
  [
    "हटाओ",
    ["हटाएं", "हटाए", "हटाइए", "मिटाएं", "मिटाओ", "मिटाइए"],
  ],
  [
    "बोलो",
    ["बोलें", "बोले", "बोलिए"],
  ],
  ["है", ["हैं"]],
];

const WORD_MAP = new Map<string, string>();

for (const [target, forms] of VERB_FORMS) {
  for (const form of forms) {
    WORD_MAP.set(norm(form), norm(target));
  }
}

function normaliseWords(text: string): string {
  return norm(text)
    .replace(
      /(^| )कर (दो|दें|दे|दीजिए|दीजिये)(?= |$)/g,
      "$1करो",
    )
    .split(" ")
    .map((w) => WORD_MAP.get(w) ?? w)
    .join(" ");
}

// ==========================================
// HINDI AND ENGLISH PHRASES
// ==========================================

const PHRASES: [string, string[]][] = [
  [
    "confirm submission",
    [
      "जमा करने की पुष्टि करें",
      "सबमिशन की पुष्टि करें",
      "पुष्टि करें",
      "पुष्टि",
      "कन्फर्म सबमिशन",
      "कंफर्म सबमिशन",
      "कन्फर्म",
      "कंफर्म",
      "हां जमा करें",
      "pushti karo",
      "pushti karen",
    ],
  ],
  [
    "submit exam",
    [
      "परीक्षा जमा करें",
      "परीक्षा समाप्त करें",
      "एग्जाम सबमिट करें",
      "सबमिट एग्जाम",
      "जमा करें",
      "सबमिट करें",
      "सबमिट",
      "pariksha jama karo",
      "jama karo",
      "jama karen",
    ],
  ],
  [
    "cancel",
    [
      "रद्द करें",
      "रद्द",
      "कैंसिल करें",
      "कैंसिल",
      "रहने दो",
      "radd karo",
      "radd",
    ],
  ],
  [
    "start dictation",
    [
      "उत्तर बोलना शुरू करें",
      "डिक्टेशन शुरू करें",
      "बोलकर लिखें",
      "स्टार्ट डिक्टेशन",
    ],
  ],
  [
    "stop dictation",
    [
      "डिक्टेशन बंद करें",
      "बोलना समाप्त",
      "स्टॉप डिक्टेशन",
    ],
  ],
  [
    "start exam",
    [
      "परीक्षा शुरू करें",
      "एग्जाम शुरू करें",
      "टेस्ट शुरू करें",
      "स्टार्ट एग्जाम",
      "शुरू करें",
      "pariksha shuru karo",
      "exam shuru karo",
      "shuru karo",
    ],
  ],
  [
    "read instructions",
    [
      "निर्देश पढ़ें",
      "निर्देश दोहराएं",
      "निर्देश",
      "रीड इंस्ट्रक्शंस",
      "रीड इंस्ट्रक्शन",
      "इंस्ट्रक्शन पढ़ें",
      "nirdesh padho",
      "nirdesh sunao",
    ],
  ],
  [
    "read options",
    [
      "विकल्प पढ़ें",
      "सभी विकल्प पढ़ें",
      "ऑप्शन पढ़ें",
      "रीड ऑप्शंस",
      "रीड ऑप्शन",
      "रीड ऑप्शन्स",
      "vikalp padho",
      "vikalp sunao",
      "option padho",
    ],
  ],
  [
    "repeat question",
    [
      "प्रश्न दोहराएं",
      "सवाल दोहराएं",
      "प्रश्न पढ़ें",
      "सवाल पढ़ें",
      "फिर से पढ़ें",
      "दोबारा पढ़ें",
      "दोहराएं",
      "फिर से",
      "दोबारा",
      "रिपीट क्वेश्चन",
      "रीड क्वेश्चन",
      "रिपीट",
      "prashn dohrao",
      "sawal dohrao",
      "sawal padho",
      "prashn padho",
      "dohrao",
      "dobara",
      "phir se",
    ],
  ],
  [
    "next question",
    [
      "अगला प्रश्न",
      "अगला सवाल",
      "अगले प्रश्न पर जाएं",
      "अगला",
      "आगे",
      "नेक्स्ट क्वेश्चन",
      "नेक्स्ट",
      "agla prashn",
      "agla sawal",
      "agla",
      "aage",
    ],
  ],
  [
    "previous question",
    [
      "पिछला प्रश्न",
      "पिछला सवाल",
      "पिछले प्रश्न पर जाएं",
      "पिछला",
      "पीछे",
      "प्रीवियस क्वेश्चन",
      "प्रीवियस",
      "pichla prashn",
      "pichla sawal",
      "pichla",
      "peeche",
    ],
  ],
  [
    "change answer",
    [
      "उत्तर बदलें",
      "जवाब बदलें",
      "आंसर बदलें",
      "चेंज आंसर",
      "uttar badlo",
      "jawab badlo",
    ],
  ],
  [
    "clear answer",
    [
      "उत्तर हटाएं",
      "जवाब हटाएं",
      "क्लियर आंसर",
      "uttar hatao",
    ],
  ],
  [
    "save answer",
    [
      "उत्तर सेव करें",
      "उत्तर सहेजें",
      "सेव करें",
      "सेव आंसर",
      "सेव",
      "save karo",
    ],
  ],
  [
    "show answered questions",
    [
      "उत्तर दिए गए प्रश्न दिखाएं",
      "उत्तर दिए गए प्रश्न",
      "हल किए गए प्रश्न",
      "कितने प्रश्न हो गए",
      "कितने प्रश्न बाकी हैं",
      "शो आंसर्ड क्वेश्चंस",
      "शो आंसर्ड क्वेश्चन",
      "स्थिति",
      "स्टेटस",
      "kitne prashn baki hain",
      "kitne sawal baki hain",
    ],
  ],
  [
    "time left",
    [
      "कितना समय बचा है",
      "कितना समय बाकी है",
      "कितना टाइम बचा है",
      "कितना समय है",
      "समय बताएं",
      "समय कितना बचा है",
      "बचा हुआ समय",
      "हाउ मच टाइम इज लेफ्ट",
      "टाइम",
      "समय",
      "kitna samay bacha hai",
      "kitna time bacha hai",
      "samay batao",
      "samay",
    ],
  ],

  // ========================================
  // STUDENT LOGIN COMMANDS
  // ========================================

  [
    "open login",
    [
      "लॉगिन खोलें",
      "लॉग इन खोलें",
      "लॉगिन पेज खोलें",
      "लॉगिन पेज पर जाओ",
      "ओपन लॉगिन",
      "ओपन लॉग इन",
      "login kholo",
      "login page kholo",
    ],
  ],
  [
    "enter roll number",
    [
      "रोल नंबर दर्ज करें",
      "रोल नंबर लिखें",
      "रोल नंबर",
      "रोल नंबर डालें",
      "रोल नम्बर",
      "रोल नम्बर लिखें",
      "roll number likho",
      "roll number darj karo",
      "roll number dalo",
    ],
  ],
  [
    "enter username",
    [
      "यूजरनेम दर्ज करें",
      "यूजर नेम दर्ज करें",
      "यूजरनेम लिखें",
      "ईमेल दर्ज करें",
      "ईमेल लिखें",
      "एंटर यूजरनेम",
      "एंटर यूजर नेम",
      "एंटर ईमेल",
      "यूजरनेम",
      "ईमेल",
      "username likho",
      "email likho",
      "username darj karo",
      "email darj karo",
    ],
  ],
  [
    "enter password",
    [
      "पासवर्ड दर्ज करें",
      "पासवर्ड लिखें",
      "पासवर्ड डालें",
      "एंटर पासवर्ड",
      "पासवर्ड",
      "password likho",
      "password darj karo",
    ],
  ],
  [
    "login",
    [
      "लॉगिन करें",
      "लॉग इन करें",
      "साइन इन करें",
      "लॉगिन",
      "लॉग इन",
      "साइन इन",
      "login karo",
    ],
  ],
  [
    "logout",
    [
      "लॉगआउट करें",
      "लॉग आउट करें",
      "साइन आउट करें",
      "बाहर निकलें",
      "लॉगआउट",
      "लॉग आउट",
      "साइन आउट",
      "logout karo",
    ],
  ],
  [
    "help",
    [
      "मदद करें",
      "मदद",
      "सहायता",
      "हेल्प",
      "madad",
      "sahayata",
    ],
  ],
  [
    "stop speaking",
    [
      "बोलना बंद करें",
      "चुप हो जाओ",
      "चुप रहो",
      "चुप",
      "रुको",
      "रुकिए",
      "स्टॉप स्पीकिंग",
      "स्टॉप",
      "chup",
      "ruko",
      "bolna band karo",
    ],
  ],
  [
    "stop listening",
    [
      "माइक बंद करें",
      "माइक्रोफोन बंद करें",
      "सुनना बंद करें",
      "स्टॉप लिसनिंग",
      "mic band karo",
    ],
  ],
  [
    "speak faster",
    ["तेज बोलें", "और तेज", "तेज", "tez bolo", "tez"],
  ],
  [
    "speak slower",
    ["धीरे बोलें", "और धीरे", "धीरे", "धीमा", "dheere bolo", "dheere"],
  ],
  [
    "switch to hindi",
    ["हिंदी में बोलें", "हिंदी में", "हिंदी", "हिन्दी", "hindi mein bolo"],
  ],
  [
    "switch to english",
    [
      "अंग्रेजी में बोलें",
      "अंग्रेजी में",
      "अंग्रेजी",
      "इंग्लिश में",
      "इंग्लिश",
      "angrezi",
    ],
  ],
  [
    "bookmark",
    ["बुकमार्क करें", "बुकमार्क", "निशान लगाएं"],
  ],

  // ========================================
  // FEEDBACK AND SUPPORT HINDI COMMANDS
  // ========================================

  [
    "select category",
    [
      "कैटेगरी चुनें",
      "श्रेणी चुनें",
      "कैटेगरी बदलें",
      "category chuno",
      "category chunen",
      "category badlo",
    ],
  ],
  [
    "enter subject",
    [
      "विषय लिखें",
      "विषय दर्ज करें",
      "सब्जेक्ट लिखें",
      "सब्जेक्ट दर्ज करें",
      "subject likho",
      "subject darj karo",
    ],
  ],
  [
    "enter message",
    [
      "मैसेज लिखें",
      "मैसेज दर्ज करें",
      "संदेश लिखें",
      "संदेश दर्ज करें",
      "message likho",
      "message darj karo",
    ],
  ],
  [
    "read feedback",
    [
      "फीडबैक पढ़ें",
      "फीडबैक सुनाएं",
      "मेरा फीडबैक पढ़ें",
      "फीडबैक दोहराएं",
      "feedback padho",
      "feedback sunao",
    ],
  ],
  [
    "send feedback",
    [
      "फीडबैक भेजें",
      "फीडबैक जमा करें",
      "फीडबैक सबमिट करें",
      "feedback bhejo",
      "feedback submit karo",
    ],
  ],
  [
    "select accessibility",
    [
      "एक्सेसिबिलिटी चुनें",
      "एक्सेसिबिलिटी सेलेक्ट करें",
      "accessibility chuno",
    ],
  ],
  [
    "select technical",
    [
      "टेक्निकल चुनें",
      "टेक्निकल सेलेक्ट करें",
      "technical chuno",
    ],
  ],
  [
    "select complaint",
    [
      "शिकायत चुनें",
      "कंप्लेंट चुनें",
      "complaint chuno",
    ],
  ],
  [
    "select feedback",
    [
      "फीडबैक चुनें",
      "फीडबैक सेलेक्ट करें",
      "feedback chuno",
    ],
  ],

  ["go to", ["पर जाएं", "par jao", "par chalo"]],
  [
    "select",
    [
      "चुनें",
      "चुन लो",
      "सेलेक्ट करें",
      "सिलेक्ट करें",
      "सेलेक्ट",
      "सिलेक्ट",
      "chuno",
      "chunen",
      "chuniye",
    ],
  ],
  ["open", ["खोलें", "ओपन", "kholo"]],
  ["option", ["विकल्प", "ऑप्शन", "आप्शन", "vikalp"]],
  ["question", ["प्रश्न", "सवाल", "क्वेश्चन"]],
  ["number", ["नंबर", "संख्या", "क्रमांक"]],
  ["dashboard", ["डैशबोर्ड", "होम"]],
  ["exam", ["परीक्षा", "परीक्षाएं", "एग्जाम"]],
  ["results", ["परिणाम", "रिजल्ट", "नतीजे"]],
  ["history", ["इतिहास", "हिस्ट्री"]],
  ["profile", ["प्रोफाइल"]],
  ["support", ["सपोर्ट"]],
  ["feedback", ["फीडबैक"]],
  ["complaint", ["कंप्लेंट", "शिकायत"]],
  ["accessibility", ["एक्सेसिबिलिटी"]],
  ["technical", ["टेक्निकल"]],
  ["true", ["सही", "सत्य", "ट्रू", "sahi"]],
  ["false", ["गलत", "असत्य", "फॉल्स", "galat"]],
  ["yes", ["हां", "जी हां", "haan"]],
  ["no", ["नहीं", "नही", "ना", "nahin", "nahi"]],
  ["a", ["ए", "ऐ", "अ"]],
  ["b", ["बी", "भी"]],
  ["c", ["सी", "शी"]],
  ["d", ["डी", "दी"]],
  ["1", ["एक", "पहला", "पहले"]],
  ["2", ["दो", "दूसरा", "दूसरे"]],
  ["3", ["तीन", "तीसरा", "तीसरे"]],
  ["4", ["चार", "चौथा", "चौथे"]],
  ["5", ["पांच", "पांचवा", "पांचवें"]],
  ["6", ["छह", "छः", "छे"]],
  ["7", ["सात"]],
  ["8", ["आठ"]],
  ["9", ["नौ"]],
  ["10", ["दस"]],
  ["11", ["ग्यारह"]],
  ["12", ["बारह"]],
  ["13", ["तेरह"]],
  ["14", ["चौदह"]],
  ["15", ["पंद्रह"]],
  ["16", ["सोलह"]],
  ["17", ["सत्रह"]],
  ["18", ["अठारह"]],
  ["19", ["उन्नीस"]],
  ["20", ["बीस"]],
];

// ==========================================
// PHRASE CONVERSION
// ==========================================

const TABLE: [string, string][] = PHRASES.flatMap(
  ([canonical, variants]) =>
    variants.map(
      (v): [string, string] => [
        normaliseWords(v.toLowerCase()),
        canonical,
      ],
    ),
).sort(
  (a, b) =>
    b[0].split(" ").length - a[0].split(" ").length ||
    b[0].length - a[0].length,
);

const FILLERS = new Set(
  ["को", "का", "की", "के", "है", "मुझे", "कृपया", "वाला", "please"].map(norm),
);

function toEnglish(base: string): string {
  let s = ` ${base} `;

  for (const [variant, replacement] of TABLE) {
    const needle = ` ${variant} `;

    if (s.includes(needle)) {
      s = s.split(needle).join(` ${replacement} `);
    }
  }

  let out = s
    .trim()
    .split(/\s+/)
    .filter((w) => !FILLERS.has(w))
    .join(" ");

  const tail = /^(.+) select$/.exec(out);

  if (tail?.[1]) {
    out = `select ${tail[1]}`;
  }

  return out;
}

// ==========================================
// MAIN VOICE COMMAND PARSER
// ==========================================

export function parseCommand(raw: string): VoiceCommand {
  const base = normaliseWords(
    raw
      .toLowerCase()
      .replace(
        /[०-९]/g,
        (d) => String(d.charCodeAt(0) - 0x0966),
      )
      .replace(/[.,!?।]/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );

  if (!base) {
    return { type: "unknown", text: raw };
  }

  const text = toEnglish(base);

  // ========================================
  // FEEDBACK AND SUPPORT COMMANDS
  // ========================================

  // Select category
  if (
    /^(select|choose|change|set|open) (the |my )?category$/.test(text)
  ) {
    return { type: "support_category" };
  }

  // Enter or edit subject
  if (
    /^(enter|write|fill|change|edit|dictate|type) (my |the )?subject$/.test(text)
  ) {
    return { type: "support_subject" };
  }

  // Enter or edit message
  if (
    /^(enter|write|fill|change|edit|dictate|type) (my |the )?message$/.test(text)
  ) {
    return { type: "support_message" };
  }

  // Read feedback
  if (
    /^(read|repeat|speak) (my |the )?(feedback|message|support form|summary|subject)$/.test(text)
  ) {
    return { type: "support_read" };
  }

  // Send feedback
  if (
    /^(send|submit) (my |the )?(feedback|message|complaint|support request)$/.test(text)
  ) {
    return { type: "support_send" };
  }

  // Select category directly
  const supportCategory =
    /^(select|choose|pick|set|category) (the )?(category )?(accessibility|technical|complaint|feedback)$/.exec(
      text,
    );

  if (supportCategory?.[4]) {
    return {
      type: "support_select",
      category: supportCategory[4] as SupportCategory,
    };
  }

  // ========================================
  // STUDENT LOGIN COMMANDS
  // ========================================

  if (
    /^(open|go to|show|take me to)( the)? (login|log in|sign in)( page)?$/.test(text) ||
    /^(login|log in|sign in) page$/.test(text)
  ) {
    return { type: "open_login" };
  }

  if (
    /^(enter|type|fill|fill in|write|say)( my| the)? (user ?name|e ?mail|e ?mail address|e ?mail id|user id|roll number|roll no)$/.test(text) ||
    /^(user ?name|e ?mail|e ?mail address|roll number|roll no)$/.test(text)
  ) {
    return { type: "enter_email" };
  }

  if (
    /^(enter|type|fill|fill in|write|say)( my| the)? password$/.test(text) ||
    /^password$/.test(text)
  ) {
    return { type: "enter_password" };
  }

  if (
    /^(log ?in|sign ?in)( now)?$/.test(text) ||
    /^(log|sign) me in$/.test(text)
  ) {
    return { type: "login" };
  }

  // ========================================
  // ANSWER DICTATION
  // ========================================

  const hindiAnswer =
    /^(?:मेरा उत्तर है|मेरा जवाब है|उत्तर है|जवाब है)\s+(.+)$/.exec(base);

  if (hindiAnswer?.[1]) {
    return { type: "answer", text: hindiAnswer[1] };
  }

  const answerMatch =
    /^(?:my answer is|answer is|answer|type|write)\s+(.+)$/.exec(base);

  if (
    answerMatch?.[1] &&
    !/^(question|option)\b/.test(answerMatch[1])
  ) {
    const original = raw
      .trim()
      .split(/\s+/)
      .slice(
        base.split(" ").length -
          answerMatch[1].split(" ").length,
      )
      .join(" ");

    return {
      type: "answer",
      text: original || answerMatch[1],
    };
  }

  // ========================================
  // SPEECH AND MICROPHONE
  // ========================================

  if (
    /^(stop|pause) (speaking|talking|reading)$|^(be )?quiet$|^silence$|^stop$/.test(text)
  ) {
    return { type: "stop_speaking" };
  }

  if (
    /^stop listening$|^(turn )?(the )?(microphone|mic) off$/.test(text)
  ) {
    return { type: "stop_listening" };
  }

  if (
    /^(stop|end|finish) (dictation|dictating|writing)$/.test(text)
  ) {
    return { type: "stop_dictation" };
  }

  if (
    /\b(start|begin) (dictation|dictating|writing|answer)\b|^dictate( answer)?$/.test(text)
  ) {
    return { type: "dictate" };
  }

  if (
    /^(?:speak |talk |read |go )?(?:faster|quicker)$|^speed up$/.test(text)
  ) {
    return { type: "faster" };
  }

  if (
    /^(?:speak |talk |read |go )?(?:slower|slowly|slow)$|^slow down$/.test(text)
  ) {
    return { type: "slower" };
  }

  // ========================================
  // LANGUAGE
  // ========================================

  const language =
    /\b(?:switch to|speak in|speak|change to|change language to|language)\s+(hindi|english)\b|^(hindi|english)$/.exec(text);

  if (language) {
    return {
      type: "language",
      language:
        (language[1] ?? language[2]) === "hindi"
          ? "hi"
          : "en",
    };
  }

  // ========================================
  // EXAM INSTRUCTIONS
  // ========================================

  if (
    /\b(read|repeat|hear)( me)?( the)? (instructions?|rules)\b/.test(text)
  ) {
    return { type: "read_instructions" };
  }

  if (/\bchange( my| the)? (answer|option|selection)\b/.test(text)) {
    return { type: "change_answer" };
  }

  // ========================================
  // OPTION SELECTION
  // ========================================

  const select =
    /\b(?:select|choose|pick|mark|option|answer)\s+(?:option\s+)?([a-z0-9]+)$/.exec(text) ??
    /^(?:option\s+)?([a-e]|true|false)$/.exec(text);

  if (select?.[1]) {
    const option = OPTION_ALIASES[select[1]];

    if (option) {
      return { type: "select", option };
    }
  }

  // ========================================
  // GO TO QUESTION
  // ========================================

  const goTo =
    /\b(?:go to|goto|jump to|open|move to)\s+(?:question\s+)?(?:number\s+)?(.+)$/.exec(text);

  if (goTo?.[1] && /question|number|\d/.test(text)) {
    const n = wordsToNumber(goTo[1]);

    if (n !== null && n > 0) {
      return { type: "goto", number: n };
    }
  }

  const bareQuestion =
    /^question\s+(?:number\s+)?(.+)$/.exec(text);

  if (bareQuestion?.[1]) {
    const n = wordsToNumber(bareQuestion[1]);

    if (n !== null && n > 0) {
      return { type: "goto", number: n };
    }
  }

  // ========================================
  // EXAM SUBMISSION
  // ========================================

  if (/\b(don't|dont|do not|not) submit\b/.test(text)) {
    return { type: "cancel" };
  }

  if (/^(confirm|confirm submission|yes submit|i confirm)$/.test(text)) {
    return { type: "confirm" };
  }

  if (/^(cancel|no|never mind|nevermind)$/.test(text)) {
    return { type: "cancel" };
  }

  if (
    /\bsubmit\b|\bfinish (the )?exam\b|\bend (the )?exam\b/.test(text)
  ) {
    return { type: "submit" };
  }

  // ========================================
  // EXAM CONTROLS
  // ========================================

  if (
    /\b(start|begin|resume|continue) (the |my )?(exam|test|practice)\b/.test(text)
  ) {
    return { type: "start" };
  }

  if (/\b(read|repeat) (the )?options\b/.test(text)) {
    return { type: "read_options" };
  }

  if (
    /\b(read|repeat)( the| this)? (question|again)\b|^repeat$|^read$|^again$/.test(text)
  ) {
    return { type: "read" };
  }

  if (
    /\bread (the |this )?(page|screen|summary)\b|\bwhere am i\b/.test(text)
  ) {
    return { type: "read_page" };
  }

  if (/\bnext\b|\bskip\b/.test(text)) {
    return { type: "next" };
  }

  if (/\b(previous|back|last question|go back)\b/.test(text)) {
    return { type: "previous" };
  }

  if (/\bsave\b/.test(text)) {
    return { type: "save" };
  }

  if (/\btime\b|\bhow long\b|\bclock\b/.test(text)) {
    return { type: "time" };
  }

  if (/\b(bookmark|flag|mark for review)\b/.test(text)) {
    return { type: "bookmark" };
  }

  if (
    /\b(clear|erase|delete|remove)( my| the)? answer\b|^clear$/.test(text)
  ) {
    return { type: "clear" };
  }

  if (
    /\b(status|progress|how many|answered|unanswered|attempted)\b/.test(text)
  ) {
    return { type: "status" };
  }

  if (/^pause( exam| the exam)?$/.test(text)) {
    return { type: "pause" };
  }

  if (/^resume( exam| the exam)?$/.test(text)) {
    return { type: "resume" };
  }

  if (/\b(explain|explanation)\b/.test(text)) {
    return { type: "explain" };
  }

  if (/\b(log ?out|sign ?out)\b/.test(text)) {
    return { type: "logout" };
  }

  if (/\bhelp\b|\bwhat can i say\b|\bcommands\b/.test(text)) {
    return { type: "help" };
  }

  // ========================================
  // PAGE NAVIGATION
  // ========================================

  if (/\b(go to|open|show|take me to)\b/.test(text)) {
    for (const [re, target] of NAV) {
      if (re.test(text)) {
        return { type: "navigate", target };
      }
    }
  }

  return { type: "unknown", text: raw.trim() };
}

// ==========================================
// SPOKEN EMAIL NORMALIZATION
// ==========================================

export function normalizeSpokenEmail(heard: string): string {
  return heard
    .toLowerCase()
    .trim()
    .replace(
      /\s+at the rate( of)?\s+|\s+at\s+|\s*एट द रेट\s*|\s+एट\s+/g,
      "@",
    )
    .replace(/\s+(dot|period|point|डॉट)\s+/g, ".")
    .replace(/\s+underscore\s+/g, "_")
    .replace(/\s+(dash|hyphen|minus)\s+/g, "-")
    .replace(/\s+/g, "")
    .replace(/[.,!?।]+$/, "");
}

// ==========================================
// SPOKEN PASSWORD NORMALIZATION
// ==========================================

const SECRET_WORDS: Record<string, string> = {
  at: "@",
  dot: ".",
  period: ".",
  hash: "#",
  dollar: "$",
  underscore: "_",
  dash: "-",
  hyphen: "-",
  star: "*",
  asterisk: "*",
  exclamation: "!",
  percent: "%",
  ampersand: "&",
  plus: "+",
  space: " ",
  zero: "0",
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
};

export function normalizeSpokenSecret(heard: string): string {
  let out = "";
  let upper = false;

  for (const word of heard
    .trim()
    .replace(/[.,!?।]+$/, "")
    .split(/\s+/)) {
    const lower = word.toLowerCase();

    if (
      lower === "capital" ||
      lower === "uppercase" ||
      lower === "upper"
    ) {
      upper = true;
      continue;
    }

    const symbol = SECRET_WORDS[lower];

    if (symbol !== undefined) {
      out += symbol;
    } else {
      out += upper
        ? lower.charAt(0).toUpperCase() + lower.slice(1)
        : lower;
    }

    upper = false;
  }

  return out;
}

// ==========================================
// EMAIL SPEAKING
// ==========================================

export function spellOut(email: string): string {
  return email
    .replace(/@/g, " at ")
    .replace(/\./g, " dot ");
}

// ==========================================
// EXAM HELP
// ==========================================

export const EXAM_HELP =
  "You can say: repeat question, read options, next question, previous question, go to question number 5, select option A, select true or false, change answer, " +
  "show answered questions, how much time is left, start dictation to speak a written answer, stop dictation, clear answer, bookmark, read instructions, " +
  "speak faster, speak slower, switch to Hindi, and submit exam, followed by confirm submission. Say stop speaking to interrupt me at any time.";

export const EXAM_HELP_HI =
  "आप बोल सकते हैं: प्रश्न दोहराएं, विकल्प पढ़ें, अगला प्रश्न, पिछला प्रश्न, प्रश्न 5 पर जाएं, विकल्प ए चुनें, सही चुनें या गलत चुनें, उत्तर बदलें, " +
  "उत्तर दिए गए प्रश्न दिखाएं, कितना समय बचा है, निर्देश पढ़ें, तेज़ बोलें, धीरे बोलें, अंग्रेज़ी में बोलें, और परीक्षा जमा करें, फिर पुष्टि करें। मुझे रोकने के लिए कभी भी चुप बोलें।";

// ==========================================
// PORTAL HELP
// ==========================================

export const PORTAL_HELP =
  "You can say: open dashboard, open exams, open results, open history, open profile, open accessibility settings, open voice settings, open support, " +
  "read page, repeat, start exam, speak faster, speak slower, switch to Hindi, and log out. " +
  "On the support page, say select category, select accessibility, select technical, select complaint, or select feedback. " +
  "Say enter subject to dictate your subject, enter message to dictate your message, read feedback to hear your feedback, " +
  "and send feedback to submit after confirmation. " +
  "On the exam screen say help to hear the exam commands.";

export const PORTAL_HELP_HI =
  "आप बोल सकते हैं: डैशबोर्ड खोलें, परीक्षा खोलें, परिणाम खोलें, इतिहास खोलें, प्रोफाइल खोलें, सपोर्ट खोलें, " +
  "दोहराएं, परीक्षा शुरू करें, तेज़ बोलें, धीरे बोलें, अंग्रेज़ी में बोलें, और लॉग आउट। " +
  "सपोर्ट पेज पर कैटेगरी चुनें, विषय लिखें, संदेश लिखें, फीडबैक पढ़ें और फीडबैक भेजें बोल सकते हैं। " +
  "परीक्षा के दौरान परीक्षा के आदेश सुनने के लिए मदद बोलें।";

// ==========================================
// LOGIN HELP
// ==========================================

export const LOGIN_HELP =
  "You can say: enter roll number. Then speak your roll number. " +
  "Next, say enter password and enter your password. " +
  "Finally, say login to sign in. " +
  "Say cancel to stop entering a field. " +
  "I never repeat your password.";

export const LOGIN_HELP_HI =
  "इस पेज पर आप बोल सकते हैं: रोल नंबर दर्ज करें। फिर अपना रोल नंबर बोलें। " +
  "पासवर्ड दर्ज करें, पासवर्ड बोलें या टाइप करें। " +
  "साइन इन करने के लिए लॉगिन करें बोलें। " +
  "किसी फ़ील्ड को छोड़ने के लिए रद्द करें बोलें। " +
  "मैं आपका पासवर्ड कभी नहीं दोहराती।";