import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as PageHeader } from "./ui-bits-DzUZPA8w.mjs";
import { n as ExamForm, t as EMPTY_EXAM } from "./exam-form-B_B3_-94.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/teacher.exams.new-BtcHxSSQ.js
var import_jsx_runtime = require_jsx_runtime();
function NewExam() {
	const navigate = useNavigate();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
		title: "Create exam",
		description: "Set the basics first. You add questions and choose students on the next page."
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamForm, {
		initial: EMPTY_EXAM,
		onSaved: (id) => void navigate({
			to: "/teacher/exams/$examId",
			params: { examId: id }
		})
	})] });
}
//#endregion
export { NewExam as component };
