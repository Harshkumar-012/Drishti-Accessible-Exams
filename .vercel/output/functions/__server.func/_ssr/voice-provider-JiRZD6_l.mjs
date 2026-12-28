import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { i as usePrefs } from "./prefs-provider-WcR2B4zf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/voice-provider-JiRZD6_l.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NUMBER_WORDS = {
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
	tenth: 10
};
function wordsToNumber(text) {
	const digits = /\d+/.exec(text);
	if (digits) return Number(digits[0]);
	const words = text.toLowerCase().replace(/-/g, " ").split(/\s+/);
	let total = 0;
	let found = false;
	for (const w of words) {
		const n = NUMBER_WORDS[w];
		if (n === void 0) {
			if (found) break;
			continue;
		}
		total += n;
		found = true;
	}
	return found ? total : null;
}
var OPTION_ALIASES = {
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
	incorrect: "false"
};
var NAV = [
	[/\b(dashboard|home)\b/, "dashboard"],
	[/\bexams?\b|\bpractice\b/, "exams"],
	[/\bresults?\b|\bscores?\b|\bmarks\b/, "results"],
	[/\bhistory\b/, "history"],
	[/\bprofile\b/, "profile"],
	[/\baccessibility\b/, "accessibility"],
	[/\bvoice\b/, "voice"],
	[/\b(support|feedback|complaint)\b/, "support"]
];
/** Removes spelling differences recognisers produce for the same Hindi word. */
var norm = (s) => s.normalize("NFC").replace(/\u093c/g, "").replace(/\u0901/g, "ं");
var VERB_FORMS = [
	["करो", [
		"करें",
		"करे",
		"करिए",
		"करिये",
		"कीजिए",
		"कीजिये",
		"करना"
	]],
	["पढ़ो", [
		"पढ़ें",
		"पढ़े",
		"पढ़िए",
		"पढ़िये",
		"सुनाएं",
		"सुनाओ",
		"सुनाइए",
		"सुनाए"
	]],
	["चुनो", [
		"चुनें",
		"चुने",
		"चुनिए",
		"चुनिये"
	]],
	["दोहराओ", [
		"दोहराएं",
		"दोहराए",
		"दोहराइए",
		"दोहराइये"
	]],
	["खोलो", [
		"खोलें",
		"खोले",
		"खोलिए",
		"खोलिये"
	]],
	["बदलो", [
		"बदलें",
		"बदले",
		"बदलिए",
		"बदलिये"
	]],
	["दिखाओ", [
		"दिखाएं",
		"दिखाए",
		"दिखाइए",
		"बताएं",
		"बताए",
		"बताइए",
		"बताओ"
	]],
	["जाओ", [
		"जाएं",
		"जाए",
		"जाइए",
		"जाइये",
		"चलें",
		"चलो",
		"चलिए"
	]],
	["लिखो", [
		"लिखें",
		"लिखे",
		"लिखिए"
	]],
	["हटाओ", [
		"हटाएं",
		"हटाए",
		"हटाइए",
		"मिटाएं",
		"मिटाओ",
		"मिटाइए"
	]],
	["बोलो", [
		"बोलें",
		"बोले",
		"बोलिए"
	]],
	["है", ["हैं"]]
];
var WORD_MAP = /* @__PURE__ */ new Map();
for (const [target, forms] of VERB_FORMS) for (const form of forms) WORD_MAP.set(norm(form), norm(target));
function normaliseWords(text) {
	return norm(text).replace(/(^| )कर (दो|दें|दे|दीजिए|दीजिये)(?= |$)/g, "$1करो").split(" ").map((w) => WORD_MAP.get(w) ?? w).join(" ");
}
var TABLE = [
	["confirm submission", [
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
		"pushti karen"
	]],
	["submit exam", [
		"परीक्षा जमा करें",
		"परीक्षा समाप्त करें",
		"एग्जाम सबमिट करें",
		"सबमिट एग्जाम",
		"जमा करें",
		"सबमिट करें",
		"सबमिट",
		"pariksha jama karo",
		"jama karo",
		"jama karen"
	]],
	["cancel", [
		"रद्द करें",
		"रद्द",
		"कैंसिल करें",
		"कैंसिल",
		"रहने दो",
		"radd karo",
		"radd"
	]],
	["start dictation", [
		"उत्तर बोलना शुरू करें",
		"डिक्टेशन शुरू करें",
		"बोलकर लिखें",
		"स्टार्ट डिक्टेशन"
	]],
	["stop dictation", [
		"डिक्टेशन बंद करें",
		"बोलना समाप्त",
		"स्टॉप डिक्टेशन"
	]],
	["start exam", [
		"परीक्षा शुरू करें",
		"एग्जाम शुरू करें",
		"टेस्ट शुरू करें",
		"स्टार्ट एग्जाम",
		"शुरू करें",
		"pariksha shuru karo",
		"exam shuru karo",
		"shuru karo"
	]],
	["read instructions", [
		"निर्देश पढ़ें",
		"निर्देश दोहराएं",
		"निर्देश",
		"रीड इंस्ट्रक्शंस",
		"रीड इंस्ट्रक्शन",
		"इंस्ट्रक्शन पढ़ें",
		"nirdesh padho",
		"nirdesh sunao"
	]],
	["read options", [
		"विकल्प पढ़ें",
		"सभी विकल्प पढ़ें",
		"ऑप्शन पढ़ें",
		"रीड ऑप्शंस",
		"रीड ऑप्शन",
		"रीड ऑप्शन्स",
		"vikalp padho",
		"vikalp sunao",
		"option padho"
	]],
	["repeat question", [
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
		"phir se"
	]],
	["next question", [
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
		"aage"
	]],
	["previous question", [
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
		"peeche"
	]],
	["change answer", [
		"उत्तर बदलें",
		"जवाब बदलें",
		"आंसर बदलें",
		"चेंज आंसर",
		"uttar badlo",
		"jawab badlo"
	]],
	["clear answer", [
		"उत्तर हटाएं",
		"जवाब हटाएं",
		"क्लियर आंसर",
		"uttar hatao"
	]],
	["save answer", [
		"उत्तर सेव करें",
		"उत्तर सहेजें",
		"सेव करें",
		"सेव आंसर",
		"सेव",
		"save karo"
	]],
	["show answered questions", [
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
		"kitne sawal baki hain"
	]],
	["time left", [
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
		"samay"
	]],
	["open login", [
		"लॉगिन खोलें",
		"लॉग इन खोलें",
		"लॉगिन पेज खोलें",
		"ओपन लॉगिन",
		"ओपन लॉग इन",
		"login kholo"
	]],
	["enter username", [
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
		"email darj karo"
	]],
	["enter password", [
		"पासवर्ड दर्ज करें",
		"पासवर्ड लिखें",
		"एंटर पासवर्ड",
		"पासवर्ड",
		"password likho",
		"password darj karo"
	]],
	["login", [
		"लॉगिन करें",
		"लॉग इन करें",
		"साइन इन करें",
		"लॉगिन",
		"लॉग इन",
		"साइन इन",
		"login karo"
	]],
	["logout", [
		"लॉगआउट करें",
		"लॉग आउट करें",
		"साइन आउट करें",
		"बाहर निकलें",
		"लॉगआउट",
		"लॉग आउट",
		"साइन आउट",
		"logout karo"
	]],
	["help", [
		"मदद करें",
		"मदद",
		"सहायता",
		"हेल्प",
		"madad",
		"sahayata"
	]],
	["stop speaking", [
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
		"bolna band karo"
	]],
	["stop listening", [
		"माइक बंद करें",
		"माइक्रोफोन बंद करें",
		"सुनना बंद करें",
		"स्टॉप लिसनिंग",
		"mic band karo"
	]],
	["speak faster", [
		"तेज बोलें",
		"और तेज",
		"तेज",
		"tez bolo",
		"tez"
	]],
	["speak slower", [
		"धीरे बोलें",
		"और धीरे",
		"धीरे",
		"धीमा",
		"dheere bolo",
		"dheere"
	]],
	["switch to hindi", [
		"हिंदी में बोलें",
		"हिंदी में",
		"हिंदी",
		"हिन्दी",
		"hindi mein bolo"
	]],
	["switch to english", [
		"अंग्रेजी में बोलें",
		"अंग्रेजी में",
		"अंग्रेजी",
		"इंग्लिश में",
		"इंग्लिश",
		"angrezi"
	]],
	["bookmark", [
		"बुकमार्क करें",
		"बुकमार्क",
		"निशान लगाएं"
	]],
	["go to", [
		"पर जाएं",
		"par jao",
		"par chalo"
	]],
	["select", [
		"चुनें",
		"चुन लो",
		"सेलेक्ट करें",
		"सिलेक्ट करें",
		"सेलेक्ट",
		"सिलेक्ट",
		"chuno",
		"chunen",
		"chuniye"
	]],
	["open", [
		"खोलें",
		"ओपन",
		"kholo"
	]],
	["option", [
		"विकल्प",
		"ऑप्शन",
		"आप्शन",
		"vikalp"
	]],
	["question", [
		"प्रश्न",
		"सवाल",
		"क्वेश्चन"
	]],
	["number", [
		"नंबर",
		"संख्या",
		"क्रमांक"
	]],
	["dashboard", ["डैशबोर्ड", "होम"]],
	["exam", [
		"परीक्षा",
		"परीक्षाएं",
		"एग्जाम"
	]],
	["results", [
		"परिणाम",
		"रिजल्ट",
		"नतीजे"
	]],
	["history", ["इतिहास", "हिस्ट्री"]],
	["profile", ["प्रोफाइल"]],
	["true", [
		"सही",
		"सत्य",
		"ट्रू",
		"sahi"
	]],
	["false", [
		"गलत",
		"असत्य",
		"फॉल्स",
		"galat"
	]],
	["yes", [
		"हां",
		"जी हां",
		"haan"
	]],
	["no", [
		"नहीं",
		"नही",
		"ना",
		"nahin",
		"nahi"
	]],
	["a", [
		"ए",
		"ऐ",
		"अ"
	]],
	["b", ["बी", "भी"]],
	["c", ["सी", "शी"]],
	["d", ["डी", "दी"]],
	["1", [
		"एक",
		"पहला",
		"पहले"
	]],
	["2", [
		"दो",
		"दूसरा",
		"दूसरे"
	]],
	["3", [
		"तीन",
		"तीसरा",
		"तीसरे"
	]],
	["4", [
		"चार",
		"चौथा",
		"चौथे"
	]],
	["5", [
		"पांच",
		"पांचवा",
		"पांचवें"
	]],
	["6", [
		"छह",
		"छः",
		"छे"
	]],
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
	["20", ["बीस"]]
].flatMap(([canonical, variants]) => variants.map((v) => [normaliseWords(v.toLowerCase()), canonical])).sort((a, b) => b[0].split(" ").length - a[0].split(" ").length || b[0].length - a[0].length);
var FILLERS = new Set([
	"को",
	"का",
	"की",
	"के",
	"है",
	"मुझे",
	"कृपया",
	"वाला",
	"please"
].map(norm));
function toEnglish(base) {
	let s = ` ${base} `;
	for (const [variant, replacement] of TABLE) {
		const needle = ` ${variant} `;
		if (s.includes(needle)) s = s.split(needle).join(` ${replacement} `);
	}
	let out = s.trim().split(/\s+/).filter((w) => !FILLERS.has(w)).join(" ");
	const tail = /^(.+) select$/.exec(out);
	if (tail?.[1]) out = `select ${tail[1]}`;
	return out;
}
function parseCommand(raw) {
	const base = normaliseWords(raw.toLowerCase().replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 2406)).replace(/[.,!?।]/g, " ").replace(/\s+/g, " ").trim());
	if (!base) return {
		type: "unknown",
		text: raw
	};
	const text = toEnglish(base);
	if (/^(open|go to|show|take me to)( the)? (login|log in|sign in)( page)?$/.test(text)) return { type: "open_login" };
	if (/^(enter|type|fill|fill in|write|say)( my| the)? (user ?name|e ?mail|e ?mail address|e ?mail id|user id)$|^(user ?name|e ?mail|e ?mail address)$/.test(text)) return { type: "enter_email" };
	if (/^(enter|type|fill|fill in|write|say)( my| the)? password$|^password$/.test(text)) return { type: "enter_password" };
	if (/^(log ?in|sign ?in)( now)?$|^(log|sign) me in$/.test(text)) return { type: "login" };
	const hindiAnswer = /^(?:मेरा उत्तर है|मेरा जवाब है|उत्तर है|जवाब है)\s+(.+)$/.exec(base);
	if (hindiAnswer?.[1]) return {
		type: "answer",
		text: hindiAnswer[1]
	};
	const answerMatch = /^(?:my answer is|answer is|answer|type|write)\s+(.+)$/.exec(base);
	if (answerMatch?.[1] && !/^(question|option)\b/.test(answerMatch[1])) return {
		type: "answer",
		text: raw.trim().split(/\s+/).slice(base.split(" ").length - answerMatch[1].split(" ").length).join(" ") || answerMatch[1]
	};
	if (/^(stop|pause) (speaking|talking|reading)$|^(be )?quiet$|^silence$|^stop$/.test(text)) return { type: "stop_speaking" };
	if (/^stop listening$|^(turn )?(the )?(microphone|mic) off$/.test(text)) return { type: "stop_listening" };
	if (/^(stop|end|finish) (dictation|dictating|writing)$/.test(text)) return { type: "stop_dictation" };
	if (/\b(start|begin) (dictation|dictating|writing|answer)\b|^dictate( answer)?$/.test(text)) return { type: "dictate" };
	if (/^(?:speak |talk |read |go )?(?:faster|quicker)$|^speed up$/.test(text)) return { type: "faster" };
	if (/^(?:speak |talk |read |go )?(?:slower|slowly|slow)$|^slow down$/.test(text)) return { type: "slower" };
	const language = /\b(?:switch to|speak in|speak|change to|change language to|language)\s+(hindi|english)\b|^(hindi|english)$/.exec(text);
	if (language) return {
		type: "language",
		language: (language[1] ?? language[2]) === "hindi" ? "hi" : "en"
	};
	if (/\b(read|repeat|hear)( me)?( the)? (instructions?|rules)\b/.test(text)) return { type: "read_instructions" };
	if (/\bchange( my| the)? (answer|option|selection)\b/.test(text)) return { type: "change_answer" };
	const select = /\b(?:select|choose|pick|mark|option|answer)\s+(?:option\s+)?([a-z0-9]+)$/.exec(text) ?? /^(?:option\s+)?([a-e]|true|false)$/.exec(text);
	if (select?.[1]) {
		const option = OPTION_ALIASES[select[1]];
		if (option) return {
			type: "select",
			option
		};
	}
	const goTo = /\b(?:go to|goto|jump to|open|move to)\s+(?:question\s+)?(?:number\s+)?(.+)$/.exec(text);
	if (goTo?.[1] && /question|number|\d/.test(text)) {
		const n = wordsToNumber(goTo[1]);
		if (n !== null && n > 0) return {
			type: "goto",
			number: n
		};
	}
	const bareQuestion = /^question\s+(?:number\s+)?(.+)$/.exec(text);
	if (bareQuestion?.[1]) {
		const n = wordsToNumber(bareQuestion[1]);
		if (n !== null && n > 0) return {
			type: "goto",
			number: n
		};
	}
	if (/\b(don't|dont|do not|not) submit\b/.test(text)) return { type: "cancel" };
	if (/\b(confirm|yes submit|i confirm)\b/.test(text)) return { type: "confirm" };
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
	if (/\b(status|progress|how many|answered|unanswered|attempted)\b/.test(text)) return { type: "status" };
	if (/^pause( exam| the exam)?$/.test(text)) return { type: "pause" };
	if (/^resume( exam| the exam)?$/.test(text)) return { type: "resume" };
	if (/\b(explain|explanation)\b/.test(text)) return { type: "explain" };
	if (/\b(log ?out|sign ?out)\b/.test(text)) return { type: "logout" };
	if (/\bhelp\b|\bwhat can i say\b|\bcommands\b/.test(text)) return { type: "help" };
	if (/\b(go to|open|show|take me to)\b/.test(text)) {
		for (const [re, target] of NAV) if (re.test(text)) return {
			type: "navigate",
			target
		};
	}
	return {
		type: "unknown",
		text: raw.trim()
	};
}
/** "student at drishti dot demo" becomes "student@drishti.demo". */
function normalizeSpokenEmail(heard) {
	return heard.toLowerCase().trim().replace(/\s+at the rate( of)?\s+|\s+at\s+|\s*एट द रेट\s*|\s+एट\s+/g, "@").replace(/\s+(dot|period|point|डॉट)\s+/g, ".").replace(/\s+underscore\s+/g, "_").replace(/\s+(dash|hyphen|minus)\s+/g, "-").replace(/\s+/g, "").replace(/[.,!?।]+$/, "");
}
var SECRET_WORDS = {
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
	nine: "9"
};
/** Joins a spoken password. "capital" makes the next letter upper case; symbol and digit names become characters. */
function normalizeSpokenSecret(heard) {
	let out = "";
	let upper = false;
	for (const word of heard.trim().replace(/[.,!?।]+$/, "").split(/\s+/)) {
		const lower = word.toLowerCase();
		if (lower === "capital" || lower === "uppercase" || lower === "upper") {
			upper = true;
			continue;
		}
		const symbol = SECRET_WORDS[lower];
		if (symbol !== void 0) out += symbol;
		else out += upper ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
		upper = false;
	}
	return out;
}
/** How an email address is read back, so the "@" and dots are heard. */
function spellOut(email) {
	return email.replace(/@/g, " at ").replace(/\./g, " dot ");
}
var EXAM_HELP = "You can say: repeat question, read options, next question, previous question, go to question number 5, select option A, select true or false, change answer, show answered questions, how much time is left, start dictation to speak a written answer, stop dictation, clear answer, bookmark, read instructions, speak faster, speak slower, switch to Hindi, and submit exam, followed by confirm submission. Say stop speaking to interrupt me at any time.";
var EXAM_HELP_HI = "आप बोल सकते हैं: प्रश्न दोहराएं, विकल्प पढ़ें, अगला प्रश्न, पिछला प्रश्न, प्रश्न 5 पर जाएं, विकल्प ए चुनें, सही चुनें या गलत चुनें, उत्तर बदलें, उत्तर दिए गए प्रश्न दिखाएं, कितना समय बचा है, निर्देश पढ़ें, तेज़ बोलें, धीरे बोलें, अंग्रेज़ी में बोलें, और परीक्षा जमा करें, फिर पुष्टि करें। मुझे रोकने के लिए कभी भी चुप बोलें।";
var PORTAL_HELP = "You can say: open dashboard, open exams, open results, open history, open profile, open accessibility settings, open voice settings, open support, read page, repeat, start exam, speak faster, speak slower, switch to Hindi, and log out. On the exam screen say help to hear the exam commands.";
var PORTAL_HELP_HI = "आप बोल सकते हैं: डैशबोर्ड खोलें, परीक्षा खोलें, परिणाम खोलें, इतिहास खोलें, प्रोफाइल खोलें, दोहराएं, परीक्षा शुरू करें, तेज़ बोलें, धीरे बोलें, अंग्रेज़ी में बोलें, और लॉग आउट। परीक्षा के दौरान परीक्षा के आदेश सुनने के लिए मदद बोलें।";
var LOGIN_HELP = "On this page you can say: enter username, then say your email address, for example student at drishti dot demo. Say enter password, then type or say your password. Say login to sign in. Say cancel to stop entering a field, and repeat to hear the last message again. I never repeat your password.";
var LOGIN_HELP_HI = "इस पेज पर आप बोल सकते हैं: यूज़रनेम दर्ज करें, फिर अपना ईमेल पता बोलें। पासवर्ड दर्ज करें, फिर पासवर्ड टाइप करें या बोलें। साइन इन करने के लिए लॉगिन करें बोलें। किसी फ़ील्ड को छोड़ने के लिए रद्द करें बोलें, और पिछला संदेश सुनने के लिए दोहराएं बोलें। मैं आपका पासवर्ड कभी नहीं दोहराती।";
/** Wait before each retry after a failed session. */
var RETRY_DELAYS_MS = [
	500,
	1e3,
	2e3,
	4e3,
	8e3
];
/** A session that ran at least this long and ended without an error is the browser's normal timeout. */
var NORMAL_SESSION_MS = 1500;
/** A session this long proves the connection works again, so the failure count starts over. */
var HEALTHY_SESSION_MS = 1e4;
var RecognitionEngine = class {
	options;
	rec = null;
	want = false;
	current = "off";
	failures = 0;
	timer = null;
	startedAt = 0;
	lastError = null;
	hidden = false;
	maxFailures;
	constructor(options) {
		this.options = options;
		this.maxFailures = options.maxFailures ?? RETRY_DELAYS_MS.length;
	}
	get state() {
		return this.current;
	}
	/** True while the person wants the microphone on, even between sessions. */
	get wanted() {
		return this.want;
	}
	start() {
		if (this.want) return;
		this.want = true;
		this.failures = 0;
		this.spawn();
	}
	stop() {
		this.want = false;
		this.clearTimer();
		this.drop();
		this.set("off");
	}
	/** Stops for a reason the person has to fix, such as a blocked or missing microphone. */
	fail(state) {
		this.want = false;
		this.clearTimer();
		this.drop();
		this.set(state);
	}
	/** Recognition is paused while the tab is in the background and resumes when it returns. */
	setHidden(hidden) {
		this.hidden = hidden;
		if (!this.want) return;
		if (hidden) {
			this.clearTimer();
			this.drop();
			this.set("paused");
		} else if (!this.rec && !this.timer) {
			this.failures = 0;
			this.spawn();
		}
	}
	/** Reopens the recogniser so a changed language takes effect. */
	refreshLanguage() {
		if (!this.want || this.hidden || !this.rec && !this.timer) return;
		this.clearTimer();
		this.drop();
		this.schedule(300);
	}
	set(next) {
		if (next === this.current) return;
		const previous = this.current;
		this.current = next;
		this.options.onState(next, previous);
	}
	clearTimer() {
		if (this.timer) clearTimeout(this.timer);
		this.timer = null;
	}
	schedule(ms) {
		this.clearTimer();
		this.timer = setTimeout(() => {
			this.timer = null;
			this.spawn();
		}, ms);
	}
	/** Detaches and aborts the running recogniser so its late events are ignored. */
	drop() {
		const r = this.rec;
		this.rec = null;
		if (!r) return;
		r.onstart = null;
		r.onresult = null;
		r.onerror = null;
		r.onend = null;
		try {
			r.abort();
		} catch {}
	}
	spawn() {
		if (!this.want || this.rec) return;
		if (this.hidden) {
			this.set("paused");
			return;
		}
		const r = this.options.create();
		if (!r) {
			this.want = false;
			this.set("unsupported");
			return;
		}
		this.rec = r;
		this.lastError = null;
		this.startedAt = 0;
		let fatal = null;
		r.lang = this.options.getLang();
		r.continuous = true;
		r.interimResults = false;
		r.onstart = () => {
			if (this.rec !== r) return;
			this.startedAt = Date.now();
			this.set("listening");
		};
		r.onresult = (e) => {
			if (this.rec !== r) return;
			for (let i = e.resultIndex; i < e.results.length; i++) {
				const result = e.results[i];
				const transcript = result?.[0]?.transcript.trim() ?? "";
				if (!result?.isFinal || !transcript) continue;
				this.failures = 0;
				this.options.onTranscript(transcript);
			}
		};
		r.onerror = (e) => {
			if (this.rec !== r) return;
			this.lastError = e.error;
			if (e.error === "not-allowed" || e.error === "service-not-allowed") fatal = "denied";
			else if (e.error === "audio-capture") fatal = "no-microphone";
		};
		r.onend = () => {
			if (this.rec !== r) return;
			this.rec = null;
			if (fatal) {
				this.want = false;
				this.set(fatal);
				return;
			}
			this.handleEnd();
		};
		if (this.current !== "listening" && this.current !== "reconnecting" && this.current !== "paused") this.set("starting");
		try {
			r.start();
		} catch {
			this.rec = null;
			this.retry();
		}
	}
	handleEnd() {
		if (!this.want) {
			this.set("off");
			return;
		}
		if (this.hidden) {
			this.set("paused");
			return;
		}
		const ran = this.startedAt ? Date.now() - this.startedAt : 0;
		if (ran >= HEALTHY_SESSION_MS) this.failures = 0;
		if ((this.lastError === null || this.lastError === "no-speech") && ran >= NORMAL_SESSION_MS) {
			this.schedule(250);
			return;
		}
		this.retry();
	}
	retry() {
		this.failures++;
		if (this.failures > this.maxFailures) {
			this.want = false;
			this.set("failed");
			return;
		}
		this.set("reconnecting");
		this.schedule(RETRY_DELAYS_MS[Math.min(this.failures, RETRY_DELAYS_MS.length) - 1] ?? 8e3);
	}
};
/** Reports a phrase as a duplicate when the same words arrive again within the window. */
function createDuplicateGuard(windowMs = 1500) {
	let last = "";
	let at = Number.NEGATIVE_INFINITY;
	return (text, now = Date.now()) => {
		const key = text.trim().toLowerCase();
		const duplicate = key === last && now - at < windowMs;
		last = key;
		at = now;
		return duplicate;
	};
}
function recognitionCtor() {
	if (typeof window === "undefined") return null;
	const w = window;
	return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
var VoiceContext = (0, import_react.createContext)(null);
var MIC_MESSAGES = {
	denied: ["Microphone access is blocked. Allow the microphone for this site in your browser, then press the restart voice recognition button. Keyboard shortcuts and typed commands still work.", "माइक्रोफ़ोन की अनुमति नहीं मिली। ब्राउज़र में इस साइट के लिए माइक्रोफ़ोन की अनुमति दें, फिर वॉइस रिकग्निशन दोबारा शुरू करने का बटन दबाएं। कीबोर्ड शॉर्टकट और लिखे हुए आदेश काम करते रहेंगे।"],
	"no-microphone": ["No microphone was found, or it was disconnected. Connect a microphone, then press the restart voice recognition button. Keyboard shortcuts and typed commands still work.", "कोई माइक्रोफ़ोन नहीं मिला, या वह हट गया है। माइक्रोफ़ोन जोड़ें, फिर वॉइस रिकग्निशन दोबारा शुरू करने का बटन दबाएं।"],
	failed: ["Voice recognition could not reconnect after several tries, so it has stopped. Check your internet connection, then press Alt and V, or the restart voice recognition button. Your answers are still saved.", "कई कोशिशों के बाद भी वॉइस रिकग्निशन नहीं जुड़ सका, इसलिए इसे रोक दिया गया है। इंटरनेट जांचें, फिर ऑल्ट और वी दबाएं। आपके उत्तर सुरक्षित हैं।"],
	unsupported: ["Voice commands are not available in this browser. Use the keyboard shortcuts or type a command instead. Voice input works in Chrome and Edge.", "इस ब्राउज़र में वॉइस कमांड उपलब्ध नहीं हैं। कीबोर्ड शॉर्टकट या लिखे हुए आदेश इस्तेमाल करें। वॉइस इनपुट क्रोम और एज में चलता है।"]
};
function chunkText(text) {
	const sentences = text.replace(/\s+/g, " ").match(/[^.!?।]+[.!?।]*\s*/g) ?? [text];
	const chunks = [];
	let current = "";
	for (const s of sentences) if ((current + s).length > 220 && current) {
		chunks.push(current.trim());
		current = s;
	} else current += s;
	if (current.trim()) chunks.push(current.trim());
	return chunks;
}
var plainWords = (text) => text.toLowerCase().replace(/[.,!?:;।“”"']/g, " ").replace(/\s+/g, " ").trim();
function VoiceProvider({ children }) {
	const { prefs, language, setPrefs, setLanguage } = usePrefs();
	const prefsRef = (0, import_react.useRef)(prefs);
	prefsRef.current = prefs;
	const langRef = (0, import_react.useRef)(language);
	langRef.current = language;
	const [ttsSupported, setTts] = (0, import_react.useState)(false);
	const [sttSupported, setStt] = (0, import_react.useState)(false);
	const [voices, setVoices] = (0, import_react.useState)([]);
	const [speaking, setSpeaking] = (0, import_react.useState)(false);
	const [micState, setMicState] = (0, import_react.useState)("off");
	const [micError, setMicError] = (0, import_react.useState)("");
	const [lastHeard, setLastHeard] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("");
	const [polite, setPolite] = (0, import_react.useState)("");
	const [assertive, setAssertive] = (0, import_react.useState)("");
	const handlers = (0, import_react.useRef)([]);
	const keepListening = (0, import_react.useRef)(false);
	const speakingRef = (0, import_react.useRef)(false);
	const quietUntil = (0, import_react.useRef)(0);
	const speakToken = (0, import_react.useRef)(0);
	const blockedText = (0, import_react.useRef)(null);
	const lastSpoken = (0, import_react.useRef)({
		text: "",
		at: 0
	});
	const statusRef = (0, import_react.useRef)("");
	const capture = (0, import_react.useRef)(null);
	const langOverride = (0, import_react.useRef)(null);
	const persist = (0, import_react.useRef)(null);
	const preflight = (0, import_react.useRef)(false);
	const announceStart = (0, import_react.useRef)(false);
	const announceStop = (0, import_react.useRef)(false);
	const duplicate = (0, import_react.useRef)(createDuplicateGuard());
	const onStateRef = (0, import_react.useRef)(() => void 0);
	const onTranscriptRef = (0, import_react.useRef)(() => void 0);
	const engineRef = (0, import_react.useRef)(null);
	if (!engineRef.current) engineRef.current = new RecognitionEngine({
		create: () => {
			const Ctor = recognitionCtor();
			return Ctor ? new Ctor() : null;
		},
		getLang: () => langOverride.current ?? langRef.current,
		onState: (state, previous) => onStateRef.current(state, previous),
		onTranscript: (text) => onTranscriptRef.current(text)
	});
	const engine = engineRef.current;
	const pick = (0, import_react.useCallback)((english, hindi) => langRef.current.startsWith("hi") ? hindi : english, []);
	const announce = (0, import_react.useCallback)((text, urgent = false) => {
		const set = urgent ? setAssertive : setPolite;
		set("");
		window.setTimeout(() => set(text), 40);
	}, []);
	(0, import_react.useEffect)(() => {
		setTts(typeof window !== "undefined" && "speechSynthesis" in window);
		setStt(recognitionCtor() !== null);
		if (!("speechSynthesis" in window)) return;
		const load = () => setVoices(window.speechSynthesis.getVoices());
		load();
		window.speechSynthesis.addEventListener("voiceschanged", load);
		return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
	}, []);
	const stopSpeaking = (0, import_react.useCallback)(() => {
		speakToken.current++;
		if ("speechSynthesis" in window) window.speechSynthesis.cancel();
		speakingRef.current = false;
		setSpeaking(false);
	}, []);
	const speak = (0, import_react.useCallback)((text, opts) => {
		const p = prefsRef.current;
		const clean = text.replace(/_{3,}/g, " blank ").trim();
		if (!clean) return Promise.resolve();
		statusRef.current = clean;
		setStatus(clean);
		if (!p.voice_enabled && !opts?.force || !("speechSynthesis" in window)) {
			announce(clean);
			return Promise.resolve();
		}
		const synth = window.speechSynthesis;
		if (opts?.interrupt !== false) synth.cancel();
		const token = ++speakToken.current;
		const all = synth.getVoices();
		const lang = langRef.current;
		const base = lang.split("-")[0] ?? "en";
		const chosen = all.find((v) => v.voiceURI === p.voice_uri);
		const voice = (chosen?.lang.startsWith(base) ? chosen : void 0) ?? all.find((v) => v.lang === lang) ?? all.find((v) => v.lang.startsWith(base)) ?? null;
		const chunks = chunkText(clean);
		speakingRef.current = true;
		lastSpoken.current = {
			text: plainWords(clean),
			at: Number.POSITIVE_INFINITY
		};
		setSpeaking(true);
		return new Promise((resolve) => {
			let remaining = chunks.length;
			const finish = () => {
				if (token !== speakToken.current) return resolve();
				speakingRef.current = false;
				quietUntil.current = Date.now() + 500;
				lastSpoken.current = {
					text: lastSpoken.current.text,
					at: Date.now()
				};
				setSpeaking(false);
				resolve();
			};
			for (const chunk of chunks) {
				const u = new SpeechSynthesisUtterance(chunk);
				u.rate = p.speech_rate;
				u.pitch = p.speech_pitch;
				u.volume = p.speech_volume;
				u.lang = voice?.lang ?? lang;
				if (voice) u.voice = voice;
				u.onend = () => {
					if (--remaining <= 0) finish();
				};
				u.onerror = (e) => {
					if (e.error === "not-allowed") {
						blockedText.current = clean;
						announce(clean);
					}
					remaining = 0;
					finish();
				};
				synth.speak(u);
			}
		});
	}, [announce]);
	(0, import_react.useEffect)(() => {
		const replay = () => {
			const text = blockedText.current;
			if (text) {
				blockedText.current = null;
				speak(text);
			}
		};
		window.addEventListener("keydown", replay);
		window.addEventListener("pointerdown", replay);
		return () => {
			window.removeEventListener("keydown", replay);
			window.removeEventListener("pointerdown", replay);
		};
	}, [speak]);
	onStateRef.current = (state, previous) => {
		setMicState(state);
		if (state === "listening") {
			setMicError("");
			if (previous === "reconnecting" || previous === "paused") speak(pick("Microphone reconnected. I am listening.", "माइक्रोफ़ोन फिर से जुड़ गया है। मैं सुन रही हूं।"), { interrupt: false });
			else if (announceStart.current) {
				announceStart.current = false;
				const stays = prefsRef.current.continuous_listening || keepListening.current;
				speak(stays ? pick("Microphone on. I am listening. Say help to hear the commands.", "माइक्रोफ़ोन चालू है। मैं सुन रही हूं। आदेश सुनने के लिए मदद बोलें।") : pick("Listening for one command.", "एक आदेश सुन रही हूं।"));
			}
		} else if (state === "reconnecting") speak(pick("Voice recognition disconnected. Reconnecting.", "वॉइस रिकग्निशन का संपर्क टूट गया। दोबारा जोड़ रही हूं।"), { interrupt: false });
		else if (state === "paused") announce(pick("Voice recognition is paused while this tab is in the background.", "यह टैब पीछे है, इसलिए वॉइस रिकग्निशन रुका हुआ है।"));
		else if (state === "denied" || state === "no-microphone" || state === "failed" || state === "unsupported") {
			const message = pick(...MIC_MESSAGES[state]);
			setMicError(message);
			speak(message);
		} else if (state === "off" && announceStop.current) {
			announceStop.current = false;
			speak(pick("Microphone off.", "माइक्रोफ़ोन बंद।"), { interrupt: false });
		}
	};
	const startListening = (0, import_react.useCallback)(() => {
		if (engine.wanted || preflight.current) return;
		if (!recognitionCtor()) {
			onStateRef.current("unsupported", "off");
			return;
		}
		setMicError("");
		announceStart.current = true;
		const begin = () => {
			preflight.current = false;
			engine.start();
		};
		const media = navigator.mediaDevices;
		if (!media?.getUserMedia) {
			begin();
			return;
		}
		preflight.current = true;
		setMicState("starting");
		media.getUserMedia({ audio: true }).then((stream) => {
			stream.getTracks().forEach((t) => t.stop());
			begin();
		}, (err) => {
			preflight.current = false;
			const name = err instanceof DOMException ? err.name : "";
			if (name === "NotAllowedError" || name === "SecurityError") engine.fail("denied");
			else if (name === "NotFoundError" || name === "OverconstrainedError" || name === "NotReadableError") engine.fail("no-microphone");
			else begin();
		});
	}, [engine]);
	const stopListening = (0, import_react.useCallback)(() => {
		if (!engine.wanted) {
			engine.stop();
			return;
		}
		announceStop.current = true;
		engine.stop();
	}, [engine]);
	const toggleListening = (0, import_react.useCallback)(() => {
		if (engine.wanted || preflight.current) stopListening();
		else startListening();
	}, [
		engine,
		startListening,
		stopListening
	]);
	const restartListening = (0, import_react.useCallback)(() => {
		announceStop.current = false;
		engine.stop();
		startListening();
	}, [engine, startListening]);
	const clearCapture = (0, import_react.useCallback)(() => {
		capture.current = null;
		if (langOverride.current) {
			langOverride.current = null;
			engine.refreshLanguage();
		}
	}, [engine]);
	const captureNext = (0, import_react.useCallback)((handler, options) => {
		capture.current = {
			handler,
			secret: options?.secret ?? false,
			onCancel: options?.onCancel ?? null
		};
		if (options?.lang && options.lang !== langRef.current) {
			langOverride.current = options.lang;
			engine.refreshLanguage();
		}
		return clearCapture;
	}, [engine, clearCapture]);
	const changeRate = (0, import_react.useCallback)((delta) => {
		const next = Math.min(2, Math.max(.5, Math.round((prefsRef.current.speech_rate + delta) * 10) / 10));
		prefsRef.current = {
			...prefsRef.current,
			speech_rate: next
		};
		(persist.current?.prefs ?? setPrefs)({ speech_rate: next });
		speak(pick(`Speech speed ${next}.`, `बोलने की गति ${next}।`));
	}, [
		pick,
		setPrefs,
		speak
	]);
	const changeLanguage = (0, import_react.useCallback)((target) => {
		const code = target === "hi" ? "hi-IN" : "en-IN";
		langRef.current = code;
		setLanguage(code);
		persist.current?.language?.(code);
		speak(target === "hi" ? "अब मैं हिंदी में बोलूंगी और हिंदी आदेश सुनूंगी।" : "I will now speak in English and listen for English commands.");
	}, [setLanguage, speak]);
	(0, import_react.useEffect)(() => {
		engine.refreshLanguage();
	}, [engine, language]);
	const dispatch = (0, import_react.useCallback)((heard) => {
		const text = heard.trim();
		if (!text) return;
		const pending = capture.current;
		if (pending) {
			const kind = parseCommand(text).type;
			clearCapture();
			if (kind === "cancel" || kind === "stop_listening") {
				setLastHeard(text);
				pending.onCancel?.();
			} else {
				setLastHeard(pending.secret ? "(hidden)" : text);
				pending.handler(text);
			}
			return;
		}
		setLastHeard(text);
		const command = parseCommand(text);
		if (command.type === "stop_speaking") {
			stopSpeaking();
			return;
		}
		for (let i = handlers.current.length - 1; i >= 0; i--) if (handlers.current[i]?.(command, text)) return;
		switch (command.type) {
			case "stop_listening":
				stopListening();
				break;
			case "help":
				speak(pick(PORTAL_HELP, PORTAL_HELP_HI));
				break;
			case "faster":
				changeRate(.2);
				break;
			case "slower":
				changeRate(-.2);
				break;
			case "language":
				changeLanguage(command.language);
				break;
			case "read":
				speak(statusRef.current || pick("There is nothing to repeat yet.", "दोहराने के लिए अभी कुछ नहीं है।"));
				break;
			default: speak(pick(`I heard: ${text}. I did not recognise that as a command. Please say it again, or say help.`, `मैंने सुना: ${text}। मैं यह आदेश नहीं समझी। कृपया दोबारा बोलें, या मदद बोलें।`));
		}
	}, [
		changeLanguage,
		changeRate,
		clearCapture,
		pick,
		speak,
		stopListening,
		stopSpeaking
	]);
	onTranscriptRef.current = (transcript) => {
		if (speakingRef.current || Date.now() < quietUntil.current) {
			if (parseCommand(transcript).type === "stop_speaking") stopSpeaking();
			return;
		}
		const words = plainWords(transcript);
		if (words.split(" ").length >= 6 && Date.now() - lastSpoken.current.at < 2500 && lastSpoken.current.text.includes(words)) return;
		if (duplicate.current(transcript)) return;
		dispatch(transcript);
		if (!prefsRef.current.continuous_listening && !keepListening.current && !capture.current) engine.stop();
	};
	const setKeepListening = (0, import_react.useCallback)((keep) => {
		keepListening.current = keep;
	}, []);
	const pushHandler = (0, import_react.useCallback)((handler) => {
		handlers.current.push(handler);
		return () => {
			handlers.current = handlers.current.filter((h) => h !== handler);
		};
	}, []);
	const setPersist = (0, import_react.useCallback)((next) => {
		persist.current = next;
		return () => {
			if (persist.current === next) persist.current = null;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		let permission = null;
		let cancelled = false;
		const onPermission = () => {
			if (permission?.state === "denied" && engine.wanted) engine.fail("denied");
		};
		try {
			navigator.permissions.query({ name: "microphone" }).then((p) => {
				if (cancelled) return;
				permission = p;
				p.addEventListener("change", onPermission);
			}).catch(() => void 0);
		} catch {}
		const media = navigator.mediaDevices;
		const onDevices = () => {
			if (!engine.wanted || !media) return;
			media.enumerateDevices().then((list) => {
				if (!list.some((d) => d.kind === "audioinput")) engine.fail("no-microphone");
			}).catch(() => void 0);
		};
		media?.addEventListener("devicechange", onDevices);
		const onVisibility = () => engine.setHidden(document.hidden);
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			cancelled = true;
			permission?.removeEventListener("change", onPermission);
			media?.removeEventListener("devicechange", onDevices);
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, [engine]);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if (e.key === "Escape" && speakingRef.current) stopSpeaking();
			if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyV") {
				e.preventDefault();
				toggleListening();
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [stopSpeaking, toggleListening]);
	(0, import_react.useEffect)(() => () => {
		engine.stop();
		if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
	}, [engine]);
	const listening = micState === "listening" || micState === "starting" || micState === "reconnecting" || micState === "paused";
	const value = (0, import_react.useMemo)(() => ({
		ttsSupported,
		sttSupported,
		speaking,
		listening,
		micState,
		micError,
		lastHeard,
		status,
		voices,
		speak,
		announce,
		stopSpeaking,
		startListening,
		stopListening,
		toggleListening,
		restartListening,
		runText: dispatch,
		setKeepListening,
		pushHandler,
		pick,
		captureNext,
		changeRate,
		changeLanguage,
		setPersist
	}), [
		ttsSupported,
		sttSupported,
		speaking,
		listening,
		micState,
		micError,
		lastHeard,
		status,
		voices,
		speak,
		announce,
		stopSpeaking,
		startListening,
		stopListening,
		toggleListening,
		restartListening,
		dispatch,
		setKeepListening,
		pushHandler,
		pick,
		captureNext,
		changeRate,
		changeLanguage,
		setPersist
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(VoiceContext.Provider, {
		value,
		children: [
			children,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sr-only",
				role: "status",
				"aria-live": "polite",
				"aria-atomic": "true",
				children: polite
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sr-only",
				role: "alert",
				"aria-live": "assertive",
				"aria-atomic": "true",
				children: assertive
			})
		]
	});
}
function useVoice() {
	const ctx = (0, import_react.useContext)(VoiceContext);
	if (!ctx) throw new Error("useVoice must be used inside VoiceProvider");
	return ctx;
}
/** Registers a command handler for as long as the calling component is mounted. */
function useVoiceHandler(handler) {
	const { pushHandler } = useVoice();
	const ref = (0, import_react.useRef)(handler);
	ref.current = handler;
	(0, import_react.useEffect)(() => pushHandler((c, h) => ref.current(c, h)), [pushHandler]);
}
/** Speaks a page summary once when the page opens, if the person wants pages read automatically. */
function usePageSummary(summary) {
	const { speak } = useVoice();
	const { prefs } = usePrefs();
	const spoken = (0, import_react.useRef)(false);
	const latest = (0, import_react.useRef)(summary);
	latest.current = summary;
	(0, import_react.useEffect)(() => {
		if (!summary || spoken.current || !prefs.auto_read) return;
		spoken.current = true;
		speak(summary);
	}, [
		summary,
		prefs.auto_read,
		speak
	]);
	useVoiceHandler((command) => {
		if (command.type !== "read_page" || !latest.current) return false;
		speak(latest.current);
		return true;
	});
}
//#endregion
export { PORTAL_HELP as a, normalizeSpokenEmail as c, spellOut as d, usePageSummary as f, wordsToNumber as h, LOGIN_HELP_HI as i, normalizeSpokenSecret as l, useVoiceHandler as m, EXAM_HELP_HI as n, PORTAL_HELP_HI as o, useVoice as p, LOGIN_HELP as r, VoiceProvider as s, EXAM_HELP as t, parseCommand as u };
