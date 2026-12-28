import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { P as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { E as Presentation, It as Activity, R as MessageSquareWarning, V as Medal, ht as ClipboardCheck, k as Percent, mt as ClipboardList, o as UserCheck, ot as FilePlusCorner, r as Users, rt as GraduationCap, s as Trophy, vt as CirclePlay } from "../_libs/lucide-react.mjs";
import { _ as errorMessage, m as StatusBadge, o as EmptyState, p as StatCard, t as Button, u as PageHeader, v as formatDate } from "./ui-bits-DzUZPA8w.mjs";
import { f as usePageSummary, m as useVoiceHandler, p as useVoice } from "./voice-provider-JiRZD6_l.mjs";
import { o as useQueryClient, r as useSuspenseQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { r as useMe } from "./use-me-CGYLwQp1.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as approveTeacher } from "./admin.functions-CCuwaSzE.mjs";
import { l as teacherDashboardQuery, t as adminDashboardQuery } from "./teacher-queries-DqLyjhgP.mjs";
import { u as studentHomeQuery } from "./queries-C338C8g7.mjs";
import { n as chartAxis, r as chartTooltip, t as ChartFigure } from "./chart-figure-S5A4JF2C.mjs";
import { t as ExamCard } from "./exam-card-Bj-dgvrR.mjs";
import { a as XAxis, c as Bar, d as ResponsiveContainer, f as Tooltip, i as YAxis, l as Pie, n as BarChart, o as Line, r as LineChart, s as CartesianGrid, t as PieChart, u as Cell } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-DXsGZd1-.js
var import_jsx_runtime = require_jsx_runtime();
var PIE = [
	"var(--chart-5)",
	"var(--chart-1)",
	"var(--chart-2)"
];
function AdminDashboard() {
	const { data } = useSuspenseQuery(adminDashboardQuery);
	const queryClient = useQueryClient();
	const approve = useServerFn(approveTeacher);
	const mutation = useMutation({
		mutationFn: (v) => approve({ data: {
			id: v.id,
			approve: true
		} }),
		onSuccess: async (_, v) => {
			await queryClient.invalidateQueries({ queryKey: ["admin"] });
			toast.success(`${v.name} can now create exams`);
		},
		onError: (e) => toast.error(errorMessage(e, "The teacher could not be approved."))
	});
	const t = data.totals;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Administrator dashboard",
			title: "Platform overview",
			description: "Accounts, examinations and activity across DRISHTI."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-label": "Totals",
			className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: GraduationCap,
					label: "Students",
					value: t.students,
					hint: t.suspended ? `${t.suspended} suspended accounts` : "All accounts active",
					tone: "primary"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Presentation,
					label: "Teachers",
					value: t.teachers,
					hint: `${t.pendingTeachers} awaiting approval`,
					tone: "navy"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: ClipboardList,
					label: "Examinations",
					value: t.exams,
					hint: `${t.published} published`,
					tone: "success"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Activity,
					label: "Exam attempts",
					value: t.attempts,
					hint: `${t.live} in progress now`,
					tone: "primary"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: MessageSquareWarning,
					label: "Open feedback",
					value: t.openFeedback,
					tone: "warning"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: UserCheck,
					label: "Teacher approvals waiting",
					value: t.pendingTeachers,
					tone: "warning"
				})
			]
		}),
		data.pending.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "pending-heading",
			className: "mt-8 rounded-2xl border-2 border-warning bg-card p-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				id: "pending-heading",
				className: "text-xl font-bold",
				children: "Teachers waiting for approval"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 divide-y divide-border",
				children: data.pending.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex flex-wrap items-center gap-3 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-lg font-semibold",
							children: p.full_name || p.email
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								p.email,
								p.institution ? ` · ${p.institution}` : "",
								p.subject ? ` · ${p.subject}` : "",
								" · registered ",
								formatDate(p.created_at)
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "button",
						disabled: mutation.isPending,
						onClick: () => mutation.mutate({
							id: p.id,
							name: p.full_name || p.email
						}),
						"aria-label": `Approve ${p.full_name || p.email}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserCheck, { "aria-hidden": "true" }), " Approve"]
					})]
				}, p.id))
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-8 grid gap-6 xl:grid-cols-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFigure, {
					title: "Exam attempts in the last 14 days",
					summary: "Number of exams started each day.",
					columns: ["Day", "Attempts"],
					rows: data.days.map((d) => [d.day, d.attempts]),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
							data: data.days,
							margin: {
								top: 10,
								right: 12,
								bottom: 0,
								left: -20
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									stroke: "var(--border)",
									strokeDasharray: "4 4",
									vertical: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "day",
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									allowDecimals: false,
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { ...chartTooltip }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
									type: "monotone",
									dataKey: "attempts",
									stroke: "var(--chart-1)",
									strokeWidth: 3,
									dot: {
										r: 4,
										fill: "var(--chart-1)"
									},
									isAnimationActive: false
								})
							]
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFigure, {
					title: "Average score by subject",
					summary: "Across every marked attempt on the platform.",
					columns: [
						"Subject",
						"Attempts",
						"Average"
					],
					rows: data.subjects.map((s) => [
						s.subject,
						s.attempts,
						`${s.average}%`
					]),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
							data: data.subjects,
							margin: {
								top: 10,
								right: 12,
								bottom: 0,
								left: -16
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									stroke: "var(--border)",
									strokeDasharray: "4 4",
									vertical: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "subject",
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									domain: [0, 100],
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									...chartTooltip,
									formatter: (v) => [`${v}%`, "Average"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "average",
									fill: "var(--chart-2)",
									radius: [
										8,
										8,
										0,
										0
									],
									isAnimationActive: false
								})
							]
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFigure, {
					title: "Examinations by status",
					summary: "Draft, published and closed examinations.",
					columns: ["Status", "Examinations"],
					rows: data.statusCounts.map((s) => [s.status, s.count]),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PieChart, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
							data: data.statusCounts,
							dataKey: "count",
							nameKey: "status",
							innerRadius: 55,
							outerRadius: 95,
							paddingAngle: 3,
							isAnimationActive: false,
							label: (p) => `${p.status}: ${p.count}`,
							children: data.statusCounts.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, {
								fill: PIE[i % PIE.length] ?? "var(--chart-1)",
								stroke: "var(--card)"
							}, s.status))
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { ...chartTooltip })] })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "activity-heading",
					className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "activity-heading",
							className: "text-lg font-bold",
							children: "Recent activity"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "link",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/admin/activity",
								children: "Full activity log"
							})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 divide-y divide-border",
						children: data.logs.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-semibold",
								children: [
									l.actor_label,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-mono text-sm font-normal text-primary",
										children: l.action
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: formatDate(l.created_at, true)
							})]
						}, l.id))
					})]
				})
			]
		})
	] });
}
function StudentDashboard() {
	const me = useMe();
	const { data } = useSuspenseQuery(studentHomeQuery);
	const navigate = useNavigate();
	const { speak } = useVoice();
	const open = data.exams.find((e) => e.state === "in_progress");
	const available = data.exams.filter((e) => e.state === "available");
	const first = me.profile.full_name.split(" ")[0] || "student";
	usePageSummary(`Dashboard. Welcome ${first}. ` + (open ? `You have an exam in progress: ${open.title}. Say start exam to continue it. ` : "") + (available.length ? `${available.length} ${available.length === 1 ? "exam is" : "exams are"} available: ${available.map((e) => e.title).join(", ")}. Say start exam to open the first one, or open exams to hear the full list. ` : "There are no exams available right now. ") + (data.analytics.completed ? `You have completed ${data.analytics.completed} ${data.analytics.completed === 1 ? "exam" : "exams"} with an average of ${data.analytics.average} percent. ` : "") + "Say help to hear all commands.");
	useVoiceHandler((command) => {
		if (command.type !== "start") return false;
		if (open?.openAttemptId) navigate({
			to: "/attempt/$attemptId",
			params: { attemptId: open.openAttemptId }
		});
		else if (available[0]) navigate({
			to: "/exams/$examId",
			params: { examId: available[0].id }
		});
		else speak("There are no exams available right now.");
		return true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Student dashboard",
			title: `Welcome, ${first}`,
			description: "Your exams, practice sets and progress. Press Alt and V to turn the microphone on, then say “help”."
		}),
		open?.openAttemptId && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "region",
			"aria-label": "Exam in progress",
			className: "mb-6 flex flex-col gap-3 rounded-2xl bg-hero p-5 text-navy-foreground sm:flex-row sm:items-center sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm font-bold uppercase tracking-widest",
					children: "Exam in progress"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xl font-bold",
					children: open.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-navy-foreground/85",
					children: "The clock is still running. Your saved answers are waiting."
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				size: "lg",
				variant: "onNavy",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/attempt/$attemptId",
					params: { attemptId: open.openAttemptId },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlay, { "aria-hidden": "true" }), " Continue exam"]
				})
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-label": "Your progress",
			className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: ClipboardList,
					label: "Available now",
					value: available.length,
					tone: "primary"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Trophy,
					label: "Completed",
					value: data.analytics.completed,
					tone: "navy"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Percent,
					label: "Average score",
					value: data.analytics.completed ? `${data.analytics.average}%` : "—",
					tone: "success"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Medal,
					label: "Best score",
					value: data.analytics.completed ? `${data.analytics.best}%` : "—",
					tone: "warning"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "available-heading",
			className: "mt-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "available-heading",
					className: "text-2xl font-bold",
					children: "Available exams and practice sets"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "link",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/exams",
						children: "View all exams"
					})
				})]
			}), available.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: available.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExamCard, {
					exam: e,
					number: i + 1
				}, e.id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: ClipboardList,
				title: "No exams available right now",
				description: "When a teacher publishes an exam or practice set for you, it appears here and you receive a notification."
			})]
		}),
		data.analytics.weakTopics.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-labelledby": "weak-heading",
			className: "mt-8 rounded-2xl border border-border bg-card p-5 shadow-soft",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "weak-heading",
					className: "text-xl font-bold",
					children: "Topics to practise"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 flex flex-wrap gap-2",
					children: data.analytics.weakTopics.slice(0, 6).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-full bg-accent px-4 py-1.5 font-semibold text-accent-foreground",
						children: [
							t.topic,
							" · ",
							t.accuracy,
							"% correct"
						]
					}, `${t.subject}-${t.topic}`))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "link",
					className: "mt-2 px-0",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/results",
						children: "Get personal study advice"
					})
				})
			]
		})
	] });
}
function TeacherDashboard() {
	const me = useMe();
	const { data } = useSuspenseQuery(teacherDashboardQuery);
	const t = data.totals;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageHeader, {
			eyebrow: "Teacher dashboard",
			title: `Welcome, ${me.profile.full_name.replace(/^Prof\.\s*/, "").split(" ")[0] || "teacher"}`,
			description: "Create exams, follow live progress and review answers.",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/teacher/exams/new",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilePlusCorner, { "aria-hidden": "true" }), " Create exam"]
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-label": "Summary",
			className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: ClipboardList,
					label: "Exams",
					value: t.exams,
					hint: `${t.published} published`,
					tone: "primary"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Activity,
					label: "Taking an exam now",
					value: t.live,
					tone: "navy"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: ClipboardCheck,
					label: "Waiting for review",
					value: t.pendingReview,
					tone: "warning"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
					icon: Percent,
					label: "Average score",
					value: t.attempts ? `${t.average}%` : "—",
					hint: `${t.attempts} attempts`,
					tone: "success"
				})
			]
		}),
		!data.exams.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				icon: ClipboardList,
				title: "Create your first exam",
				description: "Add questions yourself, generate them with AI, or upload a question paper.",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/teacher/exams/new",
						children: "Create exam"
					})
				})
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-8 grid gap-6 xl:grid-cols-[1.3fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "exams-heading",
				className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex items-center justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "exams-heading",
						className: "text-xl font-bold",
						children: "Your exams"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "link",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/teacher/exams",
							children: "Manage all"
						})
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "divide-y divide-border",
					children: data.exams.slice(0, 6).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center gap-3 py-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/teacher/exams/$examId",
									params: { examId: e.id },
									className: "text-lg font-bold underline-offset-4 hover:underline",
									children: e.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										e.subject,
										" · ",
										e.questions,
										" questions · ",
										e.attempts,
										" attempts",
										e.average !== null ? ` · average ${e.average}%` : ""
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: e.status }),
							e.live > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/teacher/exams/$examId/live",
									params: { examId: e.id },
									children: [e.live, " live"]
								})
							}),
							e.pendingReview > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "sm",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/teacher/exams/$examId/results",
									params: { examId: e.id },
									children: ["Review ", e.pendingReview]
								})
							})
						]
					}, e.id))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [data.bySubject.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartFigure, {
					title: "Average score by subject",
					summary: "Across all marked attempts on your exams.",
					columns: [
						"Subject",
						"Attempts",
						"Average"
					],
					rows: data.bySubject.map((s) => [
						s.subject,
						s.attempts,
						`${s.average}%`
					]),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
						width: "100%",
						height: "100%",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
							data: data.bySubject,
							margin: {
								top: 10,
								right: 12,
								bottom: 0,
								left: -16
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
									stroke: "var(--border)",
									strokeDasharray: "4 4",
									vertical: false
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
									dataKey: "subject",
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
									domain: [0, 100],
									...chartAxis
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
									...chartTooltip,
									formatter: (v) => [`${v}%`, "Average"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
									dataKey: "average",
									fill: "var(--chart-1)",
									radius: [
										8,
										8,
										0,
										0
									],
									isAnimationActive: false
								})
							]
						})
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "recent-heading",
					className: "rounded-2xl border border-border bg-card p-5 shadow-soft",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						id: "recent-heading",
						className: "flex items-center gap-2 text-xl font-bold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
							"aria-hidden": "true",
							className: "size-5"
						}), " Recent attempts"]
					}), !data.recent.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-muted-foreground",
						children: "No student has started one of your exams yet."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 divide-y divide-border",
						children: data.recent.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex flex-wrap items-center gap-2 py-2.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold",
									children: r.student
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm text-muted-foreground",
									children: [
										r.exam,
										" · ",
										formatDate(r.at, true)
									]
								})]
							}), r.status === "in_progress" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: "in_progress" }) : r.needsReview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatusBadge, { status: "submitted" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-display text-lg font-extrabold text-primary",
								children: [r.percentage, "%"]
							})]
						}, r.id))
					})]
				})]
			})]
		})
	] });
}
function DashboardPage() {
	const me = useMe();
	if (me.role === "admin") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminDashboard, {});
	if (me.role === "teacher") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeacherDashboard, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentDashboard, {});
}
//#endregion
export { DashboardPage as component };
