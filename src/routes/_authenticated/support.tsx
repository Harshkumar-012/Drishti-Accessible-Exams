import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  queryOptions,
} from "@tanstack/react-query";

import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import {
  Loader2,
  MessageSquare,
  Send,
  Mic,
  Square,
} from "lucide-react";

import {
  useState,
  useRef,
  useEffect,
  type FormEvent,
} from "react";

import { toast } from "sonner";
import { z } from "zod";

import {
  Field,
  fieldErrors,
  TextAreaField,
  TextField,
} from "@/components/form-field";

import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  EmptyState,
  errorMessage,
  formatDate,
  PageHeader,
  StatusBadge,
} from "@/components/ui-bits";

import {
  useVoice,
  useVoiceHandler,
} from "@/components/voice-provider";

import { guard, useMe } from "@/hooks/use-me";

import {
  listMyFeedback,
  submitFeedback,
} from "@/lib/account.functions";

import type {
  SupportCategory,
} from "@/lib/voice-commands";

// ==========================================
// QUERY
// ==========================================

const myFeedbackQuery = queryOptions({
  queryKey: ["feedback", "mine"],
  queryFn: () => listMyFeedback(),
});

// ==========================================
// ROUTE
// ==========================================

export const Route = createFileRoute(
  "/_authenticated/support",
)({
  head: () => ({
    meta: [
      {
        title: "Feedback and support – स्वरlekh",
      },
      {
        name: "description",
        content:
          "Send feedback, report a problem or request an accommodation.",
      },
    ],
  }),

  beforeLoad: ({ context }) =>
    guard(context.queryClient),

  loader: ({ context }) =>
    context.queryClient.ensureQueryData(
      myFeedbackQuery,
    ),

  component: SupportPage,
});

// ==========================================
// VALIDATION SCHEMA
// ==========================================

const schema = z.object({
  category: z.enum([
    "feedback",
    "complaint",
    "accessibility",
    "technical",
  ]),

  subject: z
    .string()
    .trim()
    .min(3, "Add a short subject")
    .max(120, "Keep the subject under 120 characters"),

  message: z
    .string()
    .trim()
    .min(10, "Describe the issue in at least 10 characters")
    .max(2000, "Keep the message under 2,000 characters"),
});

type FeedbackForm = z.infer<typeof schema>;

type VoiceStep =
  | "idle"
  | "category"
  | "subject"
  | "message"
  | "confirm";

// ==========================================
// CATEGORIES
// ==========================================

const CATEGORIES: Record<SupportCategory, string> = {
  accessibility: "Accessibility or accommodation request",
  technical: "Technical problem",
  complaint: "Complaint",
  feedback: "General feedback",
};

const INITIAL_FORM: FeedbackForm = {
  category: "accessibility",
  subject: "",
  message: "",
};

// ==========================================
// NORMALIZE SPOKEN TEXT
// ==========================================

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?।]/g, "")
    .trim();
}

// ==========================================
// CATEGORY RECOGNITION
// ==========================================

function getCategory(
  text: string,
): SupportCategory | null {
  const value = normalize(text);

  if (
    value.includes("accessibility") ||
    value.includes("accessible") ||
    value.includes("accommodation") ||
    value.includes("एक्सेसिबिलिटी") ||
    value.includes("सुलभता")
  ) {
    return "accessibility";
  }

  if (
    value.includes("technical") ||
    value.includes("tech") ||
    value.includes("टेक्निकल") ||
    value.includes("तकनीकी")
  ) {
    return "technical";
  }

  if (
    value.includes("complaint") ||
    value.includes("शिकायत")
  ) {
    return "complaint";
  }

  if (
    value.includes("feedback") ||
    value.includes("general") ||
    value.includes("फीडबैक") ||
    value.includes("सुझाव")
  ) {
    return "feedback";
  }

  return null;
}

// ==========================================
// YES / NO RECOGNITION
// ==========================================

function isYes(text: string): boolean {
  const value = normalize(text);

  return [
    "yes",
    "yeah",
    "yep",
    "sure",
    "confirm",
    "confirm submission",
    "send",
    "send feedback",
    "yes send",
    "yes please",
    "हाँ",
    "हां",
    "जी हाँ",
    "जी हां",
    "भेज दो",
    "भेज दें",
  ].includes(value);
}

function isNo(text: string): boolean {
  const value = normalize(text);

  return [
    "no",
    "nope",
    "cancel",
    "cancel submission",
    "edit",
    "not now",
    "नहीं",
    "नही",
    "रद्द",
    "कैंसल",
  ].includes(value);
}

// ==========================================
// SUPPORT PAGE
// ==========================================

function SupportPage() {
  const me = useMe();

  const { data } = useSuspenseQuery(
    myFeedbackQuery,
  );

  const queryClient = useQueryClient();

  const {
    speak,
    captureNext,
    setKeepListening,
    startListening,
    pick,
    sttSupported,
  } = useVoice();

  const send = useServerFn(submitFeedback);

  // ========================================
  // STATE
  // ========================================

  const [form, setForm] =
    useState<FeedbackForm>(INITIAL_FORM);

  const [errors, setErrors] =
    useState<Record<string, string>>({});

  const [awaitingConfirmation, setAwaitingConfirmation] =
    useState(false);

  const [voiceActive, setVoiceActive] =
    useState(false);

  const [voiceStep, setVoiceStep] =
    useState<VoiceStep>("idle");

  // ========================================
  // REFS
  // ========================================

  const formRef = useRef<FeedbackForm>(
    INITIAL_FORM,
  );

  const activeRef = useRef(false);

  const mountedRef = useRef(false);

  const confirmationRef = useRef(false);

  const submittingRef = useRef(false);

  const sessionRef = useRef(0);

  const cancelCaptureRef =
    useRef<(() => void) | null>(null);

  // ========================================
  // UPDATE FORM
  // ========================================

  const updateForm = (
    updates: Partial<FeedbackForm>,
  ) => {
    const updated = {
      ...formRef.current,
      ...updates,
    };

    formRef.current = updated;

    setForm(updated);

    setErrors((previous) => {
      const next = { ...previous };

      Object.keys(updates).forEach((key) => {
        delete next[key];
      });

      return next;
    });
  };

  // ========================================
  // CLEAR VOICE CAPTURE
  // ========================================

  const clearVoiceCapture = () => {
    cancelCaptureRef.current?.();

    cancelCaptureRef.current = null;
  };

  // ========================================
  // RESET CONFIRMATION
  // ========================================

  const resetConfirmation = () => {
    confirmationRef.current = false;

    setAwaitingConfirmation(false);
  };

  // ========================================
  // STOP VOICE CONVERSATION
  // ========================================

  const stopConversation = (
    announceStop = true,
  ) => {
    sessionRef.current += 1;

    activeRef.current = false;

    clearVoiceCapture();

    setKeepListening(false);

    setVoiceActive(false);

    setVoiceStep("idle");

    resetConfirmation();

    if (announceStop) {
      void speak(
        pick(
          "Voice conversation stopped. You can edit the form manually.",
          "वॉइस बातचीत रोक दी गई है। आप फॉर्म में बदलाव कर सकते हैं।",
        ),
      );
    }
  };

  // ========================================
  // SUBMIT MUTATION
  // ========================================

  const mutation = useMutation({
    mutationFn: (input: FeedbackForm) =>
      send({ data: input }),

    onSuccess: async () => {
      stopConversation(false);

      submittingRef.current = false;

      formRef.current = INITIAL_FORM;

      setForm(INITIAL_FORM);

      setErrors({});

      await queryClient.invalidateQueries({
        queryKey: ["feedback"],
      });

      toast.success("Message sent");

      void speak(
        pick(
          "Your message was sent successfully. You will get a notification when the support team replies.",
          "आपका संदेश सफलतापूर्वक भेज दिया गया है। सहायता टीम के जवाब देने पर आपको सूचना मिलेगी।",
        ),
      );
    },

    onError: (e) => {
      submittingRef.current = false;

      stopConversation(false);

      const message = errorMessage(
        e,
        "Your message could not be sent.",
      );

      toast.error(message);

      void speak(message);
    },
  });

  // ========================================
  // VALIDATE FORM
  // ========================================

  const validateForm = () => {
    const parsed = schema.safeParse(
      formRef.current,
    );

    if (!parsed.success) {
      const errs = fieldErrors(
        parsed.error.issues,
      );

      setErrors(errs);

      return null;
    }

    setErrors({});

    return parsed.data;
  };

  // ========================================
  // CONFIRM AND SUBMIT
  // ========================================

  const confirmSubmission = () => {
    if (
      mutation.isPending ||
      submittingRef.current
    ) {
      return;
    }

    const parsed = validateForm();

    if (!parsed) {
      return;
    }

    submittingRef.current = true;

    stopConversation(false);

    mutation.mutate(parsed);
  };

  // ========================================
  // READ COMPLETE FEEDBACK
  // ========================================

  const readFeedback = async () => {
    const current = formRef.current;

    await speak(
      pick(
        `Your feedback details are as follows. ` +
          `Category: ${CATEGORIES[current.category]}. ` +
          `Subject: ${current.subject || "Not entered"}. ` +
          `Message: ${current.message || "Not entered"}.`,

        `आपके फीडबैक की जानकारी इस प्रकार है। ` +
          `श्रेणी: ${CATEGORIES[current.category]}। ` +
          `विषय: ${current.subject || "नहीं भरा गया"}। ` +
          `संदेश: ${current.message || "नहीं भरा गया"}।`,
      ),
    );
  };

  // ========================================
  // CANCEL SUBMISSION
  // ========================================

  const cancelSubmission = () => {
    stopConversation(false);

    void speak(
      pick(
        "Submission cancelled. Your message has not been sent. You can edit your feedback.",
        "संदेश भेजना रद्द कर दिया गया है। आप अपने फीडबैक में बदलाव कर सकते हैं।",
      ),
    );
  };

  // ========================================
  // LISTEN FOR STUDENT ANSWER
  // ========================================

  const listenForAnswer = (
    handler: (heard: string) => void,
  ) => {
    if (!activeRef.current) return;

    clearVoiceCapture();

    cancelCaptureRef.current = captureNext(
      (heard) => {
        cancelCaptureRef.current = null;

        if (!activeRef.current) return;

        handler(heard.trim());
      },
      {
        onCancel: () => {
          stopConversation(false);

          void speak(
            pick(
              "Voice conversation cancelled.",
              "वॉइस बातचीत रद्द कर दी गई है।",
            ),
          );
        },
      },
    );
  };

  // ========================================
  // ASK QUESTION AND THEN LISTEN
  // ========================================

  const askQuestion = async (
    step: VoiceStep,
    question: string,
    handler: (heard: string) => void,
  ) => {
    if (!activeRef.current) return;

    clearVoiceCapture();

    setVoiceStep(step);

    const session = sessionRef.current;

    await speak(question);

    if (
      !mountedRef.current ||
      !activeRef.current ||
      session !== sessionRef.current
    ) {
      return;
    }

    listenForAnswer(handler);
  };

  // ========================================
  // STEP 1: ASK CATEGORY
  // ========================================

  const askCategory = () => {
    void askQuestion(
      "category",

      pick(
        "What is this about? " +
          "Is it an accessibility request, " +
          "a technical problem, a complaint, " +
          "or general feedback?",

        "यह किस बारे में है? " +
          "क्या यह एक्सेसिबिलिटी अनुरोध, " +
          "तकनीकी समस्या, शिकायत " +
          "या सामान्य फीडबैक है?",
      ),

      (heard) => {
        const category = getCategory(heard);

        if (!category) {
          void speak(
            pick(
              "Sorry, I could not understand the category.",
              "माफ कीजिए, मैं श्रेणी समझ नहीं पाई।",
            ),
          ).then(() => {
            if (activeRef.current) {
              askCategory();
            }
          });

          return;
        }

        updateForm({ category });

        askSubject();
      },
    );
  };

  // ========================================
  // STEP 2: ASK SUBJECT
  // ========================================

  const askSubject = () => {
    void askQuestion(
      "subject",

      pick(
        "Please tell me the subject of your message.",
        "कृपया अपने संदेश का विषय बताइए।",
      ),

      (heard) => {
        if (heard.trim().length < 3) {
          void speak(
            pick(
              "Please provide a longer subject.",
              "कृपया थोड़ा बड़ा विषय बताइए।",
            ),
          ).then(() => {
            if (activeRef.current) {
              askSubject();
            }
          });

          return;
        }

        updateForm({
          subject: heard.slice(0, 120),
        });

        askMessage();
      },
    );
  };

  // ========================================
  // STEP 3: ASK MESSAGE
  // ========================================

  const askMessage = () => {
    void askQuestion(
      "message",

      pick(
        "Please describe your problem or feedback in detail.",
        "कृपया अपनी समस्या या फीडबैक विस्तार से बताइए।",
      ),

      (heard) => {
        if (heard.trim().length < 10) {
          void speak(
            pick(
              "Your message is too short. Please explain your problem in more detail.",
              "आपका संदेश बहुत छोटा है। कृपया अपनी समस्या विस्तार से बताइए।",
            ),
          ).then(() => {
            if (activeRef.current) {
              askMessage();
            }
          });

          return;
        }

        updateForm({
          message: heard.slice(0, 2000),
        });

        void requestConfirmation();
      },
    );
  };

  // ========================================
  // STEP 4: ASK CONFIRMATION
  // ========================================

  const requestConfirmation = async () => {
    if (
      mutation.isPending ||
      submittingRef.current
    ) {
      return;
    }

    const parsed = validateForm();

    if (!parsed) {
      if (activeRef.current) {
        if (formRef.current.subject.trim().length < 3) {
          askSubject();
        } else {
          askMessage();
        }
      } else {
        void speak(
          pick(
            "Please complete the subject and message before sending.",
            "भेजने से पहले विषय और संदेश भरें।",
          ),
        );
      }

      return;
    }

    confirmationRef.current = true;

    setAwaitingConfirmation(true);

    const question = pick(
      `Your category is ${CATEGORIES[parsed.category]}. ` +
        `Your subject is ${parsed.subject}. ` +
        `Your message is ${parsed.message}. ` +
        `Would you like to send this message? ` +
        `Please say yes or no.`,

      `आपकी श्रेणी ${CATEGORIES[parsed.category]} है। ` +
        `आपका विषय ${parsed.subject} है। ` +
        `आपका संदेश ${parsed.message} है। ` +
        `क्या आप यह संदेश भेजना चाहते हैं? ` +
        `हाँ या नहीं बोलिए।`,
    );

    // Start listening for confirmation even when
    // the student submits using the form button.

    if (!activeRef.current) {
      activeRef.current = true;

      sessionRef.current += 1;

      setVoiceActive(true);

      setKeepListening(true);

      startListening();
    }

    await askQuestion(
      "confirm",

      question,

      (heard) => {
        if (isYes(heard)) {
          confirmSubmission();
          return;
        }

        if (isNo(heard)) {
          cancelSubmission();
          return;
        }

        void speak(
          pick(
            "Please answer yes or no.",
            "कृपया हाँ या नहीं बोलिए।",
          ),
        ).then(() => {
          if (activeRef.current) {
            void requestConfirmation();
          }
        });
      },
    );
  };

  // ========================================
  // START AUTOMATIC CONVERSATION
  // ========================================

  const startConversation = () => {
    if (
      activeRef.current ||
      mutation.isPending ||
      submittingRef.current
    ) {
      return;
    }

    if (!sttSupported) {
      toast.error(
        "Voice recognition is not supported in this browser.",
      );

      return;
    }

    sessionRef.current += 1;

    activeRef.current = true;

    setVoiceActive(true);

    setKeepListening(true);

    resetConfirmation();

    startListening();

    askCategory();
  };

  // ========================================
  // AUTOMATIC START ON PAGE OPEN
  // ========================================

  useEffect(() => {
    mountedRef.current = true;

    const timer = window.setTimeout(() => {
      startConversation();
    }, 700);

    return () => {
      mountedRef.current = false;

      window.clearTimeout(timer);

      sessionRef.current += 1;

      activeRef.current = false;

      cancelCaptureRef.current?.();

      cancelCaptureRef.current = null;

      setKeepListening(false);
    };

    // Start once when the support page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ========================================
  // VOICE COMMAND HANDLER
  // ========================================

  useVoiceHandler((command) => {
    if (
      mutation.isPending ||
      submittingRef.current
    ) {
      return false;
    }

    // Handle confirmation first.

    if (confirmationRef.current) {
      if (command.type === "confirm") {
        confirmSubmission();
        return true;
      }

      if (command.type === "cancel") {
        cancelSubmission();
        return true;
      }
    }

    switch (command.type) {
      case "support_category": {
        if (!activeRef.current) {
          startConversation();
        } else {
          askCategory();
        }

        return true;
      }

      case "support_select": {
        clearVoiceCapture();

        updateForm({
          category: command.category,
        });

        if (activeRef.current) {
          askSubject();
        } else {
          void speak(
            `${CATEGORIES[command.category]} selected.`,
          );
        }

        return true;
      }

      case "support_subject": {
        if (!activeRef.current) {
          sessionRef.current += 1;

          activeRef.current = true;

          setVoiceActive(true);

          setKeepListening(true);

          startListening();
        }

        askSubject();

        return true;
      }

      case "support_message": {
        if (!activeRef.current) {
          sessionRef.current += 1;

          activeRef.current = true;

          setVoiceActive(true);

          setKeepListening(true);

          startListening();
        }

        askMessage();

        return true;
      }

      case "support_read": {
        void readFeedback();

        return true;
      }

      case "support_send": {
        void requestConfirmation();

        return true;
      }

      case "cancel": {
        if (activeRef.current) {
          cancelSubmission();
          return true;
        }

        return false;
      }

      default:
        return false;
    }
  });

  // ========================================
  // MANUAL FORM SUBMISSION
  // ========================================

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();

    clearVoiceCapture();

    void requestConfirmation();
  };

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <>
      <PageHeader
        title="Feedback and support"
        description={
          me.settings.supportMessage ||
          "Tell us what is working and what is not."
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">

        {/* FEEDBACK FORM */}

        <form
          onSubmit={onSubmit}
          noValidate
          className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-soft"
        >
          <h2 className="text-xl font-bold">
            Send a message
          </h2>

          {/* VOICE ASSISTANT */}

          <div className="space-y-3 rounded-xl border border-border bg-secondary p-4">

            <div className="flex items-center gap-2">
              <Mic
                aria-hidden="true"
                className="h-5 w-5"
              />

              <h3 className="font-semibold">
                Voice Assistant
              </h3>
            </div>

            {voiceActive ? (
              <>
                <p
                  role="status"
                  aria-live="polite"
                  className="text-sm"
                >
                  {voiceStep === "category" &&
                    "Waiting for category..."}

                  {voiceStep === "subject" &&
                    "Waiting for subject..."}

                  {voiceStep === "message" &&
                    "Waiting for message..."}

                  {voiceStep === "confirm" &&
                    "Waiting for confirmation..."}
                </p>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    stopConversation(true)
                  }
                >
                  <Square
                    aria-hidden="true"
                    className="h-4 w-4"
                  />

                  Stop voice assistant
                </Button>
              </>
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  Use the voice assistant to complete
                  your feedback step by step.
                </p>

                <Button
                  type="button"
                  variant="outline"
                  onClick={startConversation}
                  disabled={mutation.isPending}
                >
                  <Mic
                    aria-hidden="true"
                    className="h-4 w-4"
                  />

                  Start voice assistant
                </Button>
              </>
            )}

          </div>

          {/* CATEGORY */}

          <Field
            label="What is this about?"
            htmlFor="category"
          >
            <Select
              value={form.category}
              onValueChange={(v) => {
                if (activeRef.current) {
                  stopConversation(false);
                }

                updateForm({
                  category: v as SupportCategory,
                });
              }}
            >
              <SelectTrigger id="category">
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                {Object.entries(CATEGORIES).map(
                  ([k, v]) => (
                    <SelectItem
                      key={k}
                      value={k}
                    >
                      {v}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>
          </Field>

          {/* SUBJECT */}

          <TextField
            label="Subject"
            required
            maxLength={120}
            value={form.subject}
            onChange={(e) => {
              if (activeRef.current) {
                stopConversation(false);
              }

              updateForm({
                subject: e.target.value,
              });
            }}
            error={errors["subject"]}
          />

          {/* MESSAGE */}

          <TextAreaField
            label="Message"
            required
            rows={6}
            maxLength={2000}
            value={form.message}
            onChange={(e) => {
              if (activeRef.current) {
                stopConversation(false);
              }

              updateForm({
                message: e.target.value,
              });
            }}
            error={errors["message"]}
            hint="Include the exam name and what you were doing, if it helps."
          />

          {/* CONFIRMATION */}

          {awaitingConfirmation && (
            <div
              role="alert"
              className="space-y-4 rounded-xl border border-border bg-secondary p-4"
            >
              <p className="font-semibold">
                Confirm submission
              </p>

              <p>
                Are you sure you want to send
                this feedback?
              </p>

              <div className="flex flex-wrap gap-3">
                <Button
                  type="button"
                  onClick={confirmSubmission}
                  disabled={mutation.isPending}
                >
                  Confirm and send
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={cancelSubmission}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* SEND BUTTON */}

          <Button
            type="submit"
            disabled={mutation.isPending}
          >
            {mutation.isPending ? (
              <Loader2
                aria-hidden="true"
                className="animate-spin"
              />
            ) : (
              <Send aria-hidden="true" />
            )}

            {mutation.isPending
              ? "Sending…"
              : "Send message"}
          </Button>

        </form>

        {/* PREVIOUS MESSAGES */}

        <section aria-labelledby="mine-heading">
          <h2
            id="mine-heading"
            className="mb-4 text-xl font-bold"
          >
            Your messages
          </h2>

          {!data.length ? (
            <EmptyState
              icon={MessageSquare}
              title="No messages yet"
              description="Messages you send and the replies from the support team appear here."
            />
          ) : (
            <ul className="space-y-3">
              {data.map((f) => (
                <li
                  key={f.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-soft"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={f.status} />

                    <span className="text-sm text-muted-foreground">
                      {CATEGORIES[
                        f.category as SupportCategory
                      ] ?? f.category}
                      {" · "}
                      {formatDate(f.created_at)}
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-bold">
                    {f.subject}
                  </h3>

                  <p className="mt-1 whitespace-pre-line">
                    {f.message}
                  </p>

                  {f.admin_response && (
                    <div className="mt-3 rounded-xl bg-secondary p-4 text-secondary-foreground">
                      <p className="text-sm font-bold uppercase tracking-widest">
                        Reply from support
                      </p>

                      <p className="mt-1 whitespace-pre-line">
                        {f.admin_response}
                      </p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

      </div>
    </>
  );
}