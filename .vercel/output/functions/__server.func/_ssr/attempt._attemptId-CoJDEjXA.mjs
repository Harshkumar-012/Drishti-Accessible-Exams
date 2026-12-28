import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { Ct as ChevronLeft, Dt as Bookmark, F as Mic, J as Lightbulb, K as LoaderCircle, O as Play, Ot as BookmarkCheck, S as Save, St as ChevronRight, bt as CircleCheck, ct as Eraser, ft as CloudOff, j as Pause, n as Volume2, pt as Clock, v as Send } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, g as cn, l as Logo, t as Button } from "./ui-bits-DzUZPA8w.mjs";
import { i as usePrefs, r as QUESTION_TYPE_LABEL } from "./prefs-provider-WcR2B4zf.mjs";
import { m as useVoiceHandler, n as EXAM_HELP_HI, p as useVoice, t as EXAM_HELP, u as parseCommand } from "./voice-provider-JiRZD6_l.mjs";
import { r as useSuspenseQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Input } from "./label-CAwhmD-q.mjs";
import { r as VoicePanel } from "./voice-panel-CHggHvg8.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as Textarea } from "./textarea-SHfV00Hn.mjs";
import { a as formatClock, n as dueAnnouncement, o as spokenRemaining } from "./timer-v__NwtNy.mjs";
import { a as AlertDialogDescription, c as AlertDialogTitle, i as AlertDialogContent, n as AlertDialogAction, o as AlertDialogFooter, r as AlertDialogCancel, s as AlertDialogHeader, t as AlertDialog } from "./alert-dialog-CAg8VM1Z.mjs";
import { c as setAttemptPaused, d as submitAttempt, f as syncAttempt, r as explainQuestion, s as saveAnswer, t as attemptQuery } from "./queries-C338C8g7.mjs";
import { t as Route } from "./attempt._attemptId-B-UZi72i.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/attempt._attemptId-CoJDEjXA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AttemptPage() {
	const { attemptId } = Route.useParams();
	const { data } = useSuspenseQuery(attemptQuery(attemptId));
	const navigate = useNavigate();
	(0, import_react.useEffect)(() => {
		if (!data.open) navigate({
			to: "/submitted/$attemptId",
			params: { attemptId },
			replace: true
		});
	}, [
		data.open,
		attemptId,
		navigate
	]);
	if (!data.open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamRunner, { session: data }, attemptId);
}
function ExamRunner({ session }) {
	const { attemptId, exam, questions } = session;
	const navigate = useNavigate();
	const { prefs } = usePrefs();
	const { speak, announce, stopSpeaking, startListening, listening, setKeepListening, sttSupported, pick } = useVoice();
	const timeLeft = (0, import_react.useCallback)((seconds) => spokenRemaining(seconds, pick("en", "hi") === "hi"), [pick]);
	const [index, setIndex] = (0, import_react.useState)(() => Math.min(session.currentPosition, Math.max(0, questions.length - 1)));
	const [answers, setAnswers] = (0, import_react.useState)(() => Object.fromEntries(session.answers.map((a) => [a.questionId, {
		text: a.text,
		bookmarked: a.bookmarked
	}])));
	const [saveState, setSaveState] = (0, import_react.useState)("saved");
	const [deadlineMs, setDeadlineMs] = (0, import_react.useState)(session.deadlineMs);
	const [paused, setPaused] = (0, import_react.useState)(session.paused);
	const [remaining, setRemaining] = (0, import_react.useState)(() => Math.max(0, Math.round((session.deadlineMs - session.serverNowMs) / 1e3)));
	const [confirmOpen, setConfirmOpen] = (0, import_react.useState)(false);
	const [dictating, setDictating] = (0, import_react.useState)(false);
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [explanation, setExplanation] = (0, import_react.useState)("");
	const [explaining, setExplaining] = (0, import_react.useState)(false);
	const offset = (0, import_react.useRef)(session.serverNowMs - Date.now());
	const answersRef = (0, import_react.useRef)(answers);
	answersRef.current = answers;
	const indexRef = (0, import_react.useRef)(index);
	indexRef.current = index;
	const dirty = (0, import_react.useRef)(/* @__PURE__ */ new Set());
	const saveTimer = (0, import_react.useRef)(null);
	const finished = (0, import_react.useRef)(false);
	const prevRemaining = (0, import_react.useRef)(remaining);
	const headingRef = (0, import_react.useRef)(null);
	const pausedRef = (0, import_react.useRef)(paused);
	pausedRef.current = paused;
	const dictatingRef = (0, import_react.useRef)(false);
	dictatingRef.current = dictating;
	const question = questions[index];
	const current = question && answers[question.id] || {
		text: "",
		bookmarked: false
	};
	const answeredCount = (0, import_react.useMemo)(() => questions.filter((q) => answers[q.id]?.text.trim()).length, [questions, answers]);
	const isPractice = exam.mode === "practice";
	const flush = (0, import_react.useCallback)(async () => {
		if (saveTimer.current) {
			window.clearTimeout(saveTimer.current);
			saveTimer.current = null;
		}
		const ids = [...dirty.current];
		if (!ids.length) return true;
		setSaveState("saving");
		let ok = true;
		for (const id of ids) {
			const a = answersRef.current[id] ?? {
				text: "",
				bookmarked: false
			};
			try {
				const res = await saveAnswer({ data: {
					attemptId,
					questionId: id,
					text: a.text,
					bookmarked: a.bookmarked
				} });
				if (res.saved || res.reason !== "paused") dirty.current.delete(id);
				if (!res.saved && res.reason === "paused") ok = false;
			} catch {
				ok = false;
			}
		}
		setSaveState(ok ? "saved" : "error");
		return ok;
	}, [attemptId]);
	const update = (0, import_react.useCallback)((questionId, patch, immediate = false) => {
		setAnswers((prev) => {
			const next = {
				...prev,
				[questionId]: {
					...prev[questionId] ?? {
						text: "",
						bookmarked: false
					},
					...patch
				}
			};
			answersRef.current = next;
			return next;
		});
		dirty.current.add(questionId);
		setSaveState("unsaved");
		if (saveTimer.current) window.clearTimeout(saveTimer.current);
		if (immediate) flush();
		else saveTimer.current = window.setTimeout(() => void flush(), 800);
	}, [flush]);
	const describe = (0, import_react.useCallback)((i, withOptions = true) => {
		const q = questions[i];
		if (!q) return "";
		const a = answersRef.current[q.id];
		const parts = [pick(`Question ${i + 1} of ${questions.length}. ${QUESTION_TYPE_LABEL[q.type] ?? "Question"}, ${q.marks} ${q.marks === 1 ? "mark" : "marks"}.`, `प्रश्न ${i + 1}, कुल ${questions.length} में से। ${q.marks} अंक।`), q.text];
		if (withOptions && q.type === "mcq") parts.push(q.options.map((o) => pick(`Option ${o.key}: ${o.text}.`, `विकल्प ${o.key}: ${o.text}।`)).join(" "));
		if (q.type === "true_false") parts.push(pick("Say select true, or select false.", "सही चुनें, या गलत चुनें बोलें।"));
		if (q.type === "fill_blank") parts.push(pick("Say answer, followed by the missing word.", "उत्तर है बोलकर छूटा हुआ शब्द बताएं।"));
		if (q.type === "descriptive") parts.push(pick("Say start dictation to speak your answer.", "अपना उत्तर बोलने के लिए, डिक्टेशन शुरू करें बोलें।"));
		if (a?.text.trim()) {
			const chosen = q.type === "mcq" ? `${pick("option", "विकल्प")} ${a.text}, ${q.options.find((o) => o.key === a.text)?.text ?? ""}` : a.text;
			parts.push(pick(`This question is answered. Your saved answer is: ${chosen}.`, `इस प्रश्न का उत्तर दिया जा चुका है। आपका उत्तर है: ${chosen}।`));
		} else parts.push(pick("This question is not answered yet.", "इस प्रश्न का उत्तर अभी नहीं दिया गया है।"));
		if (a?.bookmarked) parts.push(pick("This question is bookmarked.", "यह प्रश्न बुकमार्क किया गया है।"));
		return parts.join(" ");
	}, [questions]);
	const goTo = (0, import_react.useCallback)((i, viaVoice = false) => {
		if (i < 0 || i >= questions.length) {
			const done = questions.filter((q) => answersRef.current[q.id]?.text.trim()).length;
			speak(i < 0 ? pick("This is the first question.", "यह पहला प्रश्न है।") : pick(`This is the last question. You have answered ${done} of ${questions.length}. Say submit exam when you are ready.`, `यह आखिरी प्रश्न है। आपने ${questions.length} में से ${done} के उत्तर दिए हैं। तैयार होने पर परीक्षा जमा करें बोलें।`));
			return;
		}
		flush();
		setIndex(i);
		indexRef.current = i;
		setExplanation("");
		if (viaVoice || prefs.auto_read) speak(describe(i));
		window.setTimeout(() => headingRef.current?.focus({ preventScroll: false }), 30);
	}, [
		questions,
		speak,
		flush,
		describe,
		prefs.auto_read
	]);
	const statusText = (0, import_react.useCallback)(() => {
		const unanswered = questions.map((q, i) => answersRef.current[q.id]?.text.trim() ? null : i + 1).filter((n) => n !== null);
		const marked = questions.map((q, i) => answersRef.current[q.id]?.bookmarked ? i + 1 : null).filter((n) => n !== null);
		const answered = questions.map((_, i) => i + 1).filter((n) => !unanswered.includes(n));
		return pick(`You are on question ${indexRef.current + 1} of ${questions.length}. ` + (answered.length ? `Answered: ${answered.length === 1 ? "question" : "questions"} ${answered.join(", ")}. ` : "No questions are answered yet. ") + (unanswered.length ? `Not answered: ${unanswered.length === 1 ? "question" : "questions"} ${unanswered.join(", ")}. ` : "All questions are answered. ") + (marked.length ? `Bookmarked: ${marked.join(", ")}. ` : ""), `आप प्रश्न ${indexRef.current + 1} पर हैं, कुल ${questions.length} में से। ` + (answered.length ? `उत्तर दिए गए प्रश्न: ${answered.join(", ")}। ` : "अभी किसी प्रश्न का उत्तर नहीं दिया गया है। ") + (unanswered.length ? `बिना उत्तर के प्रश्न: ${unanswered.join(", ")}। ` : "सभी प्रश्नों के उत्तर दिए जा चुके हैं। ") + (marked.length ? `बुकमार्क किए गए प्रश्न: ${marked.join(", ")}। ` : ""));
	}, [questions, pick]);
	const selectOption = (0, import_react.useCallback)((option) => {
		const q = questions[indexRef.current];
		if (!q) return;
		if (pausedRef.current) {
			speak(pick("The exam is paused. Say resume to continue.", "परीक्षा रुकी हुई है। जारी रखने के लिए रिज़्यूम बोलें।"));
			return;
		}
		if (q.type === "mcq") {
			const o = q.options.find((x) => x.key === option);
			if (!o) {
				speak(pick(`This question has options ${q.options.map((x) => x.key).join(", ")}.`, `इस प्रश्न में ये विकल्प हैं: ${q.options.map((x) => x.key).join(", ")}।`));
				return;
			}
			update(q.id, { text: o.key }, true);
			speak(pick(`Option ${o.key}, ${o.text}, selected and saved.`, `विकल्प ${o.key}, ${o.text}, चुना और सहेजा गया।`));
		} else if (q.type === "true_false") {
			const value = option === "true" || option === "A" ? "true" : option === "false" || option === "B" ? "false" : null;
			if (!value) {
				speak(pick("Say select true, or select false.", "सही चुनें, या गलत चुनें बोलें।"));
				return;
			}
			update(q.id, { text: value }, true);
			speak(pick(`${value === "true" ? "True" : "False"} selected and saved.`, `${value === "true" ? "सही" : "गलत"} चुना और सहेजा गया।`));
		} else speak(pick("This question needs a spoken or typed answer. Say start dictation, or say answer followed by your answer.", "इस प्रश्न के लिए बोला या लिखा हुआ उत्तर चाहिए। डिक्टेशन शुरू करें बोलें, या उत्तर है बोलकर अपना उत्तर बताएं।"));
	}, [
		questions,
		speak,
		update
	]);
	const stopDictation = (0, import_react.useCallback)(() => {
		setDictating(false);
		dictatingRef.current = false;
		flush();
		const q = questions[indexRef.current];
		const text = q ? answersRef.current[q.id]?.text ?? "" : "";
		speak(text.trim() ? `Dictation stopped and saved. Your answer is: ${text}` : "Dictation stopped. No answer was recorded.");
	}, [
		flush,
		questions,
		setKeepListening,
		speak
	]);
	const startDictation = (0, import_react.useCallback)(() => {
		const q = questions[indexRef.current];
		if (!q || q.type !== "descriptive" && q.type !== "fill_blank") {
			speak("Dictation is for written answers. For this question say select, followed by the option.");
			return;
		}
		if (!sttSupported) {
			speak("Speech recognition is not available in this browser. Type your answer in the answer box instead.");
			return;
		}
		setDictating(true);
		dictatingRef.current = true;
		setKeepListening(true);
		speak("Dictation started. Speak your answer in short sentences. Say stop dictation when you have finished.").then(() => startListening());
	}, [
		questions,
		speak,
		sttSupported,
		setKeepListening,
		startListening
	]);
	const submit = (0, import_react.useCallback)(async (auto) => {
		if (finished.current) return;
		finished.current = true;
		setSubmitting(true);
		setConfirmOpen(false);
		setKeepListening(false);
		await flush();
		try {
			await submitAttempt({ data: {
				attemptId,
				auto
			} });
			speak(auto ? pick("Time is up. Your exam was submitted automatically with all saved answers.", "समय समाप्त हो गया। आपकी परीक्षा सभी सहेजे गए उत्तरों के साथ अपने आप जमा हो गई है।") : pick("Your exam has been submitted.", "आपकी परीक्षा जमा हो गई है।"));
			navigate({
				to: "/submitted/$attemptId",
				params: { attemptId },
				replace: true
			});
		} catch (e) {
			finished.current = false;
			setSubmitting(false);
			const message = errorMessage(e, "The exam could not be submitted. Check your connection and try again.");
			toast.error(message);
			speak(message);
		}
	}, [
		attemptId,
		flush,
		navigate,
		setKeepListening,
		speak
	]);
	const askSubmit = (0, import_react.useCallback)(() => {
		setConfirmOpen(true);
		const left = questions.length - questions.filter((q) => answersRef.current[q.id]?.text.trim()).length;
		speak(pick(`${left ? `${left} ${left === 1 ? "question is" : "questions are"} not answered. ` : "All questions are answered. "}After submitting you cannot change your answers. Say confirm submission to submit, or cancel to go back.`, `${left ? `${left} प्रश्नों के उत्तर नहीं दिए गए हैं। ` : "सभी प्रश्नों के उत्तर दिए जा चुके हैं। "}जमा करने के बाद आप उत्तर नहीं बदल सकते। जमा करने के लिए पुष्टि करें बोलें, या वापस जाने के लिए रद्द करें बोलें।`));
	}, [questions, speak]);
	const togglePause = (0, import_react.useCallback)(async (want) => {
		if (!exam.allowPause) {
			speak("Pausing is not allowed in this exam.");
			return;
		}
		try {
			if (want) await flush();
			const res = await setAttemptPaused({ data: {
				attemptId,
				paused: want
			} });
			offset.current = res.serverNowMs - Date.now();
			setDeadlineMs(res.deadlineMs);
			setPaused(res.paused);
			speak(res.paused ? "Exam paused. The clock has stopped. Say resume when you are ready." : "Exam resumed. The clock is running.");
		} catch (e) {
			const message = errorMessage(e, "The exam could not be paused.");
			toast.error(message);
			speak(message);
		}
	}, [
		attemptId,
		exam.allowPause,
		flush,
		speak
	]);
	const explain = (0, import_react.useCallback)(async () => {
		const q = questions[indexRef.current];
		if (!q) return;
		if (!isPractice) {
			speak("Explanations are only available in practice sets. During an exam I cannot give hints or answers.");
			return;
		}
		setExplaining(true);
		speak("Preparing an explanation.");
		try {
			const res = await explainQuestion({ data: {
				attemptId,
				questionId: q.id,
				answer: answersRef.current[q.id]?.text ?? ""
			} });
			setExplanation(res.explanation);
			speak(res.explanation);
		} catch (e) {
			const message = errorMessage(e, "The explanation is not available right now.");
			toast.error(message);
			speak(message);
		} finally {
			setExplaining(false);
		}
	}, [
		attemptId,
		isPractice,
		questions,
		speak
	]);
	const handleCommand = (0, import_react.useCallback)((command, heard) => {
		const q = questions[indexRef.current];
		if (dictatingRef.current && q) {
			if (command.type === "stop_dictation" || command.type === "save" || command.type === "stop_listening") stopDictation();
			else if (command.type === "clear") {
				update(q.id, { text: "" });
				speak("Answer cleared. Keep speaking, or say stop dictation.");
			} else {
				const existing = answersRef.current[q.id]?.text ?? "";
				const sentence = heard.trim().charAt(0).toUpperCase() + heard.trim().slice(1);
				update(q.id, { text: q.type === "fill_blank" ? heard.trim() : `${existing}${existing ? " " : ""}${sentence}${/[.!?]$/.test(sentence) ? "" : "."}` });
			}
			return true;
		}
		if (confirmOpen) {
			if (command.type === "confirm") submit(false);
			else if (command.type === "cancel" || command.type === "previous") {
				setConfirmOpen(false);
				speak(pick("Cancelled. Nothing was submitted. You are back in the exam.", "रद्द किया गया। कुछ जमा नहीं हुआ। आप परीक्षा में वापस हैं।"));
			} else speak(pick("Nothing was submitted. Say confirm submission to submit, or cancel to go back.", "कुछ जमा नहीं हुआ। जमा करने के लिए पुष्टि करें बोलें, या वापस जाने के लिए रद्द करें बोलें।"));
			return true;
		}
		switch (command.type) {
			case "read":
			case "start":
				speak(describe(indexRef.current));
				return true;
			case "read_options":
				speak(q?.type === "mcq" ? q.options.map((o) => pick(`Option ${o.key}: ${o.text}.`, `विकल्प ${o.key}: ${o.text}।`)).join(" ") : pick("This question has no options.", "इस प्रश्न में कोई विकल्प नहीं है।"));
				return true;
			case "next":
				goTo(indexRef.current + 1, true);
				return true;
			case "previous":
				goTo(indexRef.current - 1, true);
				return true;
			case "goto":
				if (command.number > questions.length) speak(`This exam has ${questions.length} questions.`);
				else goTo(command.number - 1, true);
				return true;
			case "select":
				selectOption(command.option);
				return true;
			case "answer":
				if (!q) return true;
				if (q.type === "mcq" || q.type === "true_false") {
					const again = parseCommand(`select ${command.text}`);
					if (again.type === "select") selectOption(again.option);
					else speak("Say select, followed by the option.");
				} else if (pausedRef.current) speak(pick("The exam is paused. Say resume to continue.", "परीक्षा रुकी हुई है। जारी रखने के लिए रिज़्यूम बोलें।"));
				else {
					update(q.id, { text: command.text }, true);
					speak(`Answer saved: ${command.text}`);
				}
				return true;
			case "dictate":
				startDictation();
				return true;
			case "stop_dictation":
				speak("Dictation is not running.");
				return true;
			case "save":
				flush().then((ok) => speak(ok ? "Answer saved." : "The answer could not be saved yet. I will keep trying."));
				return true;
			case "clear":
				if (q) {
					update(q.id, { text: "" }, true);
					speak("Answer cleared.");
				}
				return true;
			case "bookmark":
				if (q) {
					const next = !(answersRef.current[q.id]?.bookmarked ?? false);
					update(q.id, { bookmarked: next }, true);
					speak(next ? `Question ${indexRef.current + 1} bookmarked.` : "Bookmark removed.");
				}
				return true;
			case "time":
				speak(`${pausedRef.current ? pick("The exam is paused. ", "परीक्षा रुकी हुई है। ") : ""}${timeLeft(prevRemaining.current)}.`);
				return true;
			case "status":
				speak(`${statusText()} ${timeLeft(prevRemaining.current)}.`);
				return true;
			case "submit":
				askSubmit();
				return true;
			case "confirm":
			case "cancel":
				speak(pick("There is nothing to confirm. Say submit exam when you want to finish.", "पुष्टि करने के लिए कुछ नहीं है। समाप्त करने के लिए परीक्षा जमा करें बोलें।"));
				return true;
			case "pause":
				togglePause(true);
				return true;
			case "resume":
				togglePause(false);
				return true;
			case "explain":
				explain();
				return true;
			case "help":
				speak(pick(EXAM_HELP + (isPractice ? " In practice sets you can also say explain." : ""), EXAM_HELP_HI));
				return true;
			case "navigate":
			case "logout":
				speak(pick("You are in an exam. Submit the exam before leaving this page.", "आप परीक्षा में हैं। इस पेज को छोड़ने से पहले परीक्षा जमा करें।"));
				return true;
			case "read_page":
				speak(`${exam.title}. ${statusText()} ${timeLeft(prevRemaining.current)}.`);
				return true;
			case "change_answer": {
				if (!q) return true;
				const has = answersRef.current[q.id]?.text.trim() ?? "";
				if (q.type === "mcq" || q.type === "true_false") speak(pick(`${has ? `Your current answer is ${has}. ` : "You have not answered this question yet. "}Say select, followed by the new option. ${q.type === "mcq" ? q.options.map((o) => `Option ${o.key}: ${o.text}.`).join(" ") : "The options are true and false."}`, `${has ? `आपका अभी का उत्तर ${has} है। ` : "आपने अभी इस प्रश्न का उत्तर नहीं दिया है। "}नया विकल्प चुनने के लिए विकल्प का नाम लेकर चुनें बोलें। ${q.type === "mcq" ? q.options.map((o) => `विकल्प ${o.key}: ${o.text}।`).join(" ") : "विकल्प हैं सही और गलत।"}`));
				else speak(pick("Say answer, followed by your new answer, or say start dictation.", "उत्तर है बोलकर नया उत्तर बताएं, या डिक्टेशन शुरू करें बोलें।"));
				return true;
			}
			case "read_instructions":
				speak(pick(`${exam.title}. This exam has ${questions.length} questions. ${timeLeft(prevRemaining.current)}. I read each question and its options. Say select option A, B, C or D to answer. Answers are saved automatically, and you can change them until you submit. Say next question or previous question to move. To finish, say submit exam, then confirm submission.`, `${exam.title}। इस परीक्षा में ${questions.length} प्रश्न हैं। ${timeLeft(prevRemaining.current)}। मैं हर प्रश्न और उसके विकल्प पढ़ूंगी। उत्तर देने के लिए विकल्प ए, बी, सी या डी चुनें बोलें। उत्तर अपने आप सहेजे जाते हैं, और जमा करने तक बदले जा सकते हैं। आगे या पीछे जाने के लिए अगला प्रश्न या पिछला प्रश्न बोलें। समाप्त करने के लिए परीक्षा जमा करें, फिर पुष्टि करें बोलें।`));
				return true;
			default: return false;
		}
	}, [
		askSubmit,
		confirmOpen,
		describe,
		exam.title,
		explain,
		flush,
		goTo,
		isPractice,
		questions,
		selectOption,
		speak,
		startDictation,
		statusText,
		stopDictation,
		submit,
		togglePause,
		update
	]);
	useVoiceHandler(handleCommand);
	(0, import_react.useEffect)(() => {
		const tick = () => {
			if (finished.current || pausedRef.current) return;
			const now = Date.now() + offset.current;
			const left = Math.max(0, Math.round((deadlineMs - now) / 1e3));
			const due = dueAnnouncement(prevRemaining.current, left, prefs.timer_announce_minutes);
			prevRemaining.current = left;
			setRemaining(left);
			if (due) {
				const message = pick(due.kind === "warning" ? `Warning. ${due.minutes} ${due.minutes === 1 ? "minute" : "minutes"} remaining.` : `${due.minutes} minutes remaining.`, due.kind === "warning" ? `चेतावनी। ${due.minutes} मिनट शेष हैं।` : `${due.minutes} मिनट शेष हैं।`);
				speak(message, { interrupt: false });
				announce(message, due.kind === "warning");
				if (due.kind === "warning") toast.warning(message);
			}
			if (left <= 0) submit(true);
		};
		const timer = window.setInterval(tick, 1e3);
		return () => window.clearInterval(timer);
	}, [
		deadlineMs,
		prefs.timer_announce_minutes,
		speak,
		announce,
		submit
	]);
	(0, import_react.useEffect)(() => {
		const timer = window.setInterval(() => {
			if (finished.current) return;
			if (dirty.current.size) flush();
			syncAttempt({ data: {
				attemptId,
				position: indexRef.current
			} }).then((res) => {
				if (!res.open) {
					if (!finished.current) {
						finished.current = true;
						speak("This exam has been submitted.");
						navigate({
							to: "/submitted/$attemptId",
							params: { attemptId },
							replace: true
						});
					}
					return;
				}
				offset.current = res.serverNowMs - Date.now();
				setDeadlineMs((prev) => {
					if (res.deadlineMs - prev > 3e4 && !res.paused && !pausedRef.current) {
						const minutes = Math.round((res.deadlineMs - prev) / 6e4);
						speak(`Your teacher has given you ${minutes} extra ${minutes === 1 ? "minute" : "minutes"}.`, { interrupt: false });
						toast.success(`${minutes} extra minutes granted`);
					}
					return res.deadlineMs;
				});
				setPaused(res.paused);
			}).catch(() => void 0);
		}, 15e3);
		return () => window.clearInterval(timer);
	}, [
		attemptId,
		flush,
		navigate,
		speak
	]);
	(0, import_react.useEffect)(() => {
		speak(pick(`${exam.title} has started. ${timeLeft(prevRemaining.current)}. ${describe(indexRef.current)} Say help at any time to hear the commands.`, `${exam.title} शुरू हो गई है। ${timeLeft(prevRemaining.current)}। ${describe(indexRef.current)} आदेश सुनने के लिए कभी भी मदद बोलें।`));
		setKeepListening(true);
		const beforeUnload = (e) => {
			if (!finished.current) e.preventDefault();
		};
		const onHide = () => {
			if (document.visibilityState === "hidden") flush();
		};
		window.addEventListener("beforeunload", beforeUnload);
		document.addEventListener("visibilitychange", onHide);
		return () => {
			window.removeEventListener("beforeunload", beforeUnload);
			document.removeEventListener("visibilitychange", onHide);
			setKeepListening(false);
			stopSpeaking();
		};
	}, []);
	(0, import_react.useEffect)(() => {
		const map = {
			KeyR: { type: "read" },
			KeyN: { type: "next" },
			KeyP: { type: "previous" },
			KeyT: { type: "time" },
			KeyS: { type: "save" },
			KeyB: { type: "bookmark" },
			KeyH: { type: "help" },
			KeyI: { type: "status" },
			Digit1: {
				type: "select",
				option: "A"
			},
			Digit2: {
				type: "select",
				option: "B"
			},
			Digit3: {
				type: "select",
				option: "C"
			},
			Digit4: {
				type: "select",
				option: "D"
			}
		};
		const onKey = (e) => {
			if (!e.altKey || e.ctrlKey || e.metaKey) return;
			if (e.code === "KeyW") {
				e.preventDefault();
				if (dictatingRef.current) stopDictation();
				else startDictation();
				return;
			}
			const command = map[e.code];
			if (!command) return;
			e.preventDefault();
			if (dictatingRef.current) return;
			handleCommand(command, "");
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [
		handleCommand,
		startDictation,
		stopDictation
	]);
	if (!question) return null;
	const low = remaining <= 300;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-screen flex-col bg-background",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "#question",
				className: "sr-only z-50 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3",
				children: "Skip to the question"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Logo, { className: "hidden text-base sm:inline-flex" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "truncate text-lg font-bold sm:text-xl",
								children: exam.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-sm text-muted-foreground",
								children: [
									isPractice ? "Practice set" : "Exam",
									" · ",
									answeredCount,
									" of ",
									questions.length,
									" answered"
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "timer",
							"aria-label": `Time remaining: ${spokenRemaining(remaining)}`,
							className: cn("flex items-center gap-2 rounded-xl px-4 py-2 font-display text-2xl font-extrabold tabular-nums", low ? "bg-destructive text-destructive-foreground" : "bg-navy text-navy-foreground"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, {
									"aria-hidden": "true",
									className: "size-5"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: formatClock(remaining)
								}),
								paused && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-sm font-semibold",
									children: "Paused"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							onClick: askSubmit,
							disabled: submitting,
							children: [submitting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
								"aria-hidden": "true",
								className: "animate-spin"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { "aria-hidden": "true" }), "Submit"]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-1.5 bg-muted",
					role: "progressbar",
					"aria-label": "Questions answered",
					"aria-valuemin": 0,
					"aria-valuemax": questions.length,
					"aria-valuenow": answeredCount,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full bg-primary transition-all",
						style: { width: `${answeredCount / questions.length * 100}%` }
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto grid w-full max-w-7xl flex-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					id: "question",
					"aria-labelledby": "question-heading",
					className: "min-w-0",
					children: [
						paused && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							role: "status",
							className: "mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-warning bg-card p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-semibold",
								children: "The exam is paused and the clock has stopped. Answers cannot be changed until you resume."
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								onClick: () => void togglePause(false),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { "aria-hidden": "true" }), " Resume"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl border border-border bg-card p-5 shadow-soft sm:p-8",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-center gap-2 text-sm font-semibold",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-accent px-3 py-1 text-accent-foreground",
											children: QUESTION_TYPE_LABEL[question.type] ?? "Question"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "rounded-full bg-muted px-3 py-1",
											children: [
												question.marks,
												" ",
												question.marks === 1 ? "mark" : "marks"
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "rounded-full bg-muted px-3 py-1",
											children: question.topic
										}),
										current.bookmarked && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-1 rounded-full bg-warning px-3 py-1 text-warning-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, {
												"aria-hidden": "true",
												className: "size-4"
											}), " Bookmarked"]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									id: "question-heading",
									ref: headingRef,
									tabIndex: -1,
									className: "mt-4 text-2xl font-bold leading-snug sm:text-3xl",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-base font-bold uppercase tracking-widest text-primary",
										children: [
											"Question ",
											index + 1,
											" of ",
											questions.length
										]
									}), question.text]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6",
									children: [
										(question.type === "mcq" || question.type === "true_false") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											role: "radiogroup",
											"aria-labelledby": "question-heading",
											className: "grid gap-3",
											children: (question.type === "mcq" ? question.options : [{
												key: "true",
												text: "True"
											}, {
												key: "false",
												text: "False"
											}]).map((o, n, list) => {
												const on = current.text === o.key;
												const letter = question.type === "mcq" ? o.key : n === 0 ? "T" : "F";
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
													type: "button",
													role: "radio",
													"aria-checked": on,
													tabIndex: on || !list.some((x) => x.key === current.text) && n === 0 ? 0 : -1,
													disabled: paused,
													onClick: () => selectOption(o.key),
													onKeyDown: (e) => {
														const delta = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
														if (!delta) return;
														e.preventDefault();
														const sibling = e.currentTarget.parentElement?.children[(n + delta + list.length) % list.length];
														if (sibling instanceof HTMLElement) sibling.focus();
													},
													className: cn("flex min-h-16 items-center gap-4 rounded-2xl border-2 px-4 py-3 text-left text-xl font-medium disabled:opacity-60", on ? "border-primary bg-accent text-accent-foreground" : "border-border bg-background hover:border-primary"),
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														"aria-hidden": "true",
														className: cn("grid size-11 shrink-0 place-items-center rounded-xl text-lg font-bold", on ? "bg-primary text-primary-foreground" : "bg-muted"),
														children: on ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-6" }) : letter
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [question.type === "mcq" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "sr-only",
														children: [
															"Option ",
															o.key,
															": "
														]
													}), o.text] })]
												}, o.key);
											})
										}),
										question.type === "fill_blank" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
											htmlFor: "answer-box",
											className: "mb-2 block text-lg font-semibold",
											children: "Your answer for the blank"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
											id: "answer-box",
											className: "h-14 text-xl",
											value: current.text,
											disabled: paused,
											autoComplete: "off",
											onChange: (e) => update(question.id, { text: e.target.value }),
											onBlur: () => void flush()
										})] }),
										question.type === "descriptive" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
												htmlFor: "answer-box",
												className: "mb-2 block text-lg font-semibold",
												children: "Your answer"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
												id: "answer-box",
												rows: 8,
												className: "text-xl leading-relaxed",
												value: current.text,
												disabled: paused,
												onChange: (e) => update(question.id, { text: e.target.value }),
												onBlur: () => void flush()
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "mt-1.5 text-muted-foreground",
												children: [current.text.trim() ? current.text.trim().split(/\s+/).length : 0, " words"]
											})
										] }),
										(question.type === "fill_blank" || question.type === "descriptive") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: dictating ? "default" : "outline",
											"aria-pressed": dictating,
											disabled: paused,
											className: cn("mt-3", dictating && "animate-mic"),
											onClick: () => dictating ? stopDictation() : startDictation(),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, { "aria-hidden": "true" }), dictating ? "Stop dictation" : "Dictate answer"]
										}),
										dictating && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											role: "status",
											className: "mt-2 font-semibold text-primary",
											children: [
												"Dictation is on",
												listening ? " and listening" : "",
												". Say “stop dictation” when you have finished."
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "outline",
											onClick: () => void speak(describe(index), { force: true }),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, { "aria-hidden": "true" }), " Repeat question"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "outline",
											"aria-pressed": current.bookmarked,
											onClick: () => update(question.id, { bookmarked: !current.bookmarked }, true),
											children: [current.bookmarked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookmarkCheck, { "aria-hidden": "true" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { "aria-hidden": "true" }), current.bookmarked ? "Remove bookmark" : "Bookmark"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "outline",
											disabled: !current.text || paused,
											onClick: () => update(question.id, { text: "" }, true),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eraser, { "aria-hidden": "true" }), " Clear answer"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "outline",
											onClick: () => void flush().then((ok) => speak(ok ? "Answer saved." : "The answer could not be saved yet. I will keep trying.")),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { "aria-hidden": "true" }), " Save answer"]
										}),
										isPractice && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "secondary",
											disabled: explaining,
											onClick: () => void explain(),
											children: [explaining ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
												"aria-hidden": "true",
												className: "animate-spin"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, { "aria-hidden": "true" }), "Explain"]
										}),
										exam.allowPause && !paused && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											type: "button",
											variant: "outline",
											onClick: () => void togglePause(true),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, { "aria-hidden": "true" }), " Pause"]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											role: "status",
											"aria-live": "polite",
											className: cn("ml-auto flex items-center gap-1.5 text-sm font-semibold", saveState === "error" ? "text-destructive" : "text-muted-foreground"),
											children: [
												saveState === "saved" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
													"aria-hidden": "true",
													className: "size-4 text-success"
												}), " All answers saved"] }),
												saveState === "saving" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
													"aria-hidden": "true",
													className: "size-4 animate-spin"
												}), " Saving…"] }),
												saveState === "unsaved" && "Saving shortly…",
												saveState === "error" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudOff, {
													"aria-hidden": "true",
													className: "size-4"
												}), " Not saved yet. Retrying automatically."] })
											]
										})
									]
								}),
								explanation && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									role: "status",
									className: "mt-5 rounded-2xl bg-secondary p-5 text-secondary-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "flex items-center gap-2 text-lg font-bold",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, {
											"aria-hidden": "true",
											className: "size-5"
										}), " Explanation"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-lg",
										children: explanation
									})]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "lg",
								variant: "outline",
								disabled: index === 0,
								onClick: () => goTo(index - 1),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { "aria-hidden": "true" }), " Previous"]
							}), index < questions.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "lg",
								onClick: () => goTo(index + 1),
								children: ["Next ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { "aria-hidden": "true" })]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								type: "button",
								size: "lg",
								onClick: askSubmit,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { "aria-hidden": "true" }), " Review and submit"]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": "Question navigator",
							className: "rounded-2xl border border-border bg-card p-4 shadow-soft",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-base font-bold",
									children: "Questions"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
									className: "mt-3 grid grid-cols-5 gap-2",
									children: questions.map((q, i) => {
										const a = answers[q.id];
										const answered = !!a?.text.trim();
										return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											onClick: () => goTo(i),
											"aria-current": i === index ? "true" : void 0,
											"aria-label": `Question ${i + 1}, ${answered ? "answered" : "not answered"}${a?.bookmarked ? ", bookmarked" : ""}`,
											className: cn("relative grid h-12 w-full place-items-center rounded-xl border-2 text-base font-bold", answered ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background", i === index && "ring-3 ring-ring ring-offset-2 ring-offset-card"),
											children: [i + 1, a?.bookmarked && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {
												"aria-hidden": "true",
												className: "absolute -right-1.5 -top-1.5 size-4 fill-warning text-warning"
											})]
										}) }, q.id);
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
									className: "mt-3 space-y-1 text-sm text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "mr-2 inline-block size-3 rounded-sm bg-primary align-middle"
									}), "Filled: answered"] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										"aria-hidden": "true",
										className: "mr-2 inline-block size-3 rounded-sm border-2 border-border align-middle"
									}), "Outlined: not answered"] })]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(VoicePanel, { placeholder: "For example: select option B" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-labelledby": "keys-heading",
							className: "rounded-2xl border border-border bg-card p-4 shadow-soft",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "keys-heading",
								className: "text-base font-bold",
								children: "Keyboard shortcuts"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
								className: "mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm",
								children: [
									["Alt + V", "Microphone on or off"],
									["Alt + R", "Read question"],
									["Alt + N / P", "Next or previous"],
									["Alt + 1–4", "Select option A–D"],
									["Alt + W", "Dictate answer"],
									["Alt + S", "Save answer"],
									["Alt + B", "Bookmark"],
									["Alt + T", "Time remaining"],
									["Alt + I", "Progress"],
									["Alt + H", "Help"],
									["Escape", "Stop speaking"]
								].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "contents",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "font-mono font-bold",
										children: k
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "text-muted-foreground",
										children: v
									})]
								}, k))
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialog, {
				open: confirmOpen,
				onOpenChange: setConfirmOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogTitle, { children: [
					"Submit ",
					isPractice ? "practice set" : "exam",
					"?"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogDescription, {
					className: "text-base",
					children: [
						"You answered ",
						answeredCount,
						" of ",
						questions.length,
						" questions",
						questions.length - answeredCount > 0 ? `, so ${questions.length - answeredCount} will be left blank` : "",
						". After submitting you cannot change your answers."
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AlertDialogFooter, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogCancel, { children: "Go back to the exam" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlertDialogAction, {
					onClick: (e) => {
						e.preventDefault();
						submit(false);
					},
					children: "Yes, submit"
				})] })] })
			})
		]
	});
}
//#endregion
export { AttemptPage as component };
