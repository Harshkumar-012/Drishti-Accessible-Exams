import {
  useQuery,
  useSuspenseQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";

import {
  Download,
  GraduationCap,
  UserPlus,
  Loader2,
} from "lucide-react";

import { useState, type FormEvent } from "react";
import { z } from "zod";
import { toast } from "sonner";

import { PerformanceCharts } from "@/components/performance-charts";
import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  EmptyState,
  formatDate,
  LoadingBlock,
  PageHeader,
} from "@/components/ui-bits";

import {
  TextField,
  fieldErrors,
} from "@/components/form-field";

import { guard } from "@/hooks/use-me";
import { downloadText, toCsv } from "@/lib/download";
import { studentsQuery } from "@/lib/teacher-queries";
import { getStudentDetail } from "@/lib/teacher.functions";
import { createUser } from "@/lib/admin.functions";

// ==========================================
// ROUTE CONFIGURATION
// ==========================================

export const Route = createFileRoute(
  "/_authenticated/teacher/students"
)({
  head: () => ({
    meta: [
      {
        title: "Student Management – स्वरlekh",
      },
      {
        name: "description",
        content:
          "Create student accounts and manage student performance.",
      },
    ],
  }),

  beforeLoad: ({ context }) =>
    guard(context.queryClient, ["teacher", "admin"]),

  loader: ({ context }) =>
    context.queryClient.ensureQueryData(studentsQuery),

  component: StudentsPage,
});

// ==========================================
// STUDENT ACCOUNT VALIDATION
// ==========================================

const studentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter student name")
    .max(100),

  email: z
    .string()
    .trim()
    .min(1, "Enter roll number")
    .max(200)
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Use only letters, numbers, hyphens or underscores"
    ),

  password: z
    .string()
    .min(8, "Password must contain at least 8 characters")
    .max(72),

  institution: z
    .string()
    .trim()
    .max(150),

  role: z.literal("student"),
});

// ==========================================
// INITIAL FORM DATA
// ==========================================

const initialForm = {
  fullName: "",
  email: "",
  password: "",
  institution: "",
  role: "student" as const,
};

// ==========================================
// MAIN STUDENT PAGE
// ==========================================

function StudentsPage() {
  const { data } = useSuspenseQuery(studentsQuery);

  const queryClient = useQueryClient();

  const [open, setOpen] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);

  const [form, setForm] = useState(initialForm);

  const [errors, setErrors] = useState<
    Record<string, string>
  >({});

  const detail = useServerFn(getStudentDetail);

  const createFn = useServerFn(createUser);

  // ========================================
  // STUDENT PERFORMANCE DETAILS
  // ========================================

  const {
    data: one,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["teacher", "student", open],

    queryFn: () =>
      detail({
        data: {
          id: open ?? "",
        },
      }),

    enabled: !!open,
  });

  // ========================================
  // CREATE STUDENT ACCOUNT
  // ========================================

  const createStudent = useMutation({
    mutationFn: (data: z.infer<typeof studentSchema>) =>
      createFn({ data }),

    onSuccess: async () => {
      setCreateOpen(false);

      setForm({ ...initialForm });

      setErrors({});

      toast.success(
        "Student account created successfully!"
      );

      await queryClient.invalidateQueries({
        queryKey: ["teacher"],
      });
    },

    onError: (error: unknown) => {
      const message =
        error instanceof Error
          ? error.message
          : "Could not create student account.";

      toast.error(message);
    },
  });

  // ========================================
  // FORM SUBMISSION
  // ========================================

  const submitStudent = (e: FormEvent) => {
    e.preventDefault();

    if (createStudent.isPending) return;

    const parsed = studentSchema.safeParse(form);

    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error.issues));
      return;
    }

    setErrors({});

    createStudent.mutate(parsed.data);
  };

  // ========================================
  // CLOSE CREATE STUDENT DIALOG
  // ========================================

  const closeCreateDialog = () => {
    if (createStudent.isPending) return;

    setCreateOpen(false);
    setForm({ ...initialForm });
    setErrors({});
  };

  // ========================================
  // DOWNLOAD PERFORMANCE REPORT
  // ========================================

  const report = () =>
    downloadText(
      "स्वरlekh-student-performance.csv",

      toCsv([
        [
          "Student",
          "Email",
          "Class",
          "Extra time %",
          "Exams",
          "Average %",
          "Best %",
          "Last exam",
        ],

        ...data.students.map((s) => [
          s.name,
          s.email,
          s.grade,
          s.extraTimePercent,
          s.attempts,
          s.average,
          s.best,
          formatDate(s.lastAt),
        ]),
      ]),

      "text/csv;charset=utf-8"
    );

  // ========================================
  // FRONTEND
  // ========================================

  return (
    <>
      <PageHeader
        title="Student Management"
        description="Create student accounts and track exam performance."
        actions={
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={() => {
                setForm({ ...initialForm });
                setErrors({});
                setCreateOpen(true);
              }}
            >
              <UserPlus aria-hidden="true" />
              Create Student
            </Button>

            <Button
              type="button"
              variant="outline"
              disabled={!data.students.length}
              onClick={report}
            >
              <Download aria-hidden="true" />
              Download report
            </Button>
          </div>
        }
      />

      {/* ==================================
          STUDENT PERFORMANCE TABLE
      ================================== */}

      {!data.students.length ? (
        <EmptyState
          icon={GraduationCap}
          title="No results yet"
          description="Students appear here after they submit one of your exams."
        />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
          <Table>
            <TableCaption className="sr-only">
              Student performance
            </TableCaption>

            <TableHeader>
              <TableRow>
                <TableHead scope="col">
                  Student
                </TableHead>

                <TableHead scope="col">
                  Exams
                </TableHead>

                <TableHead scope="col">
                  Average
                </TableHead>

                <TableHead scope="col">
                  Best
                </TableHead>

                <TableHead scope="col">
                  Last exam
                </TableHead>

                <TableHead scope="col">
                  <span className="sr-only">
                    Actions
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {data.students.map((s) => (
                <TableRow
                  key={s.id}
                  className="text-base"
                >
                  <TableHead
                    scope="row"
                    className="text-foreground"
                  >
                    <span className="block font-semibold">
                      {s.name}
                    </span>

                    <span className="block text-sm font-normal text-muted-foreground">
                      {s.grade || s.email}

                      {s.extraTimePercent
                        ? ` · ${s.extraTimePercent}% extra time`
                        : ""}
                    </span>
                  </TableHead>

                  <TableCell>
                    {s.attempts}
                  </TableCell>

                  <TableCell className="font-display text-lg font-extrabold text-primary">
                    {s.average}%
                  </TableCell>

                  <TableCell>
                    {s.best}%
                  </TableCell>

                  <TableCell>
                    {formatDate(s.lastAt)}
                  </TableCell>

                  <TableCell>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setOpen(s.id)}
                      aria-label={`Performance details for ${s.name}`}
                    >
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {/* ==================================
          CREATE STUDENT ACCOUNT DIALOG
      ================================== */}

      <Dialog
        open={createOpen}
        onOpenChange={(value) => {
          if (!value) closeCreateDialog();
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Create Student Account
            </DialogTitle>

            <DialogDescription>
              Assign a roll number and password to a student.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={submitStudent}
            className="space-y-4"
            noValidate
          >
            {/* Student Full Name */}

            <TextField
              label="Student Full Name"
              required
              placeholder="Enter student name"
              value={form.fullName}
              onChange={(e) =>
                setForm({
                  ...form,
                  fullName: e.target.value,
                })
              }
              error={errors.fullName}
            />

            {/* Student Roll Number */}

            <TextField
              label="Roll Number"
              type="text"
              required
              placeholder="Enter roll number"
              autoComplete="off"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
              error={errors.email}
            />

            {/* Student Password */}

            <TextField
              label="Password"
              type="password"
              required
              autoComplete="new-password"
              placeholder="Enter password"
              value={form.password}
              onChange={(e) =>
                setForm({
                  ...form,
                  password: e.target.value,
                })
              }
              error={errors.password}
              hint="Minimum 8 characters"
            />

            {/* Institution */}

            <TextField
              label="School or Institution"
              placeholder="Enter institution name"
              value={form.institution}
              onChange={(e) =>
                setForm({
                  ...form,
                  institution: e.target.value,
                })
              }
              error={errors.institution}
            />

            {/* Form Buttons */}

            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={createStudent.isPending}
                onClick={closeCreateDialog}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={createStudent.isPending}
              >
                {createStudent.isPending ? (
                  <Loader2
                    aria-hidden="true"
                    className="animate-spin"
                  />
                ) : (
                  <UserPlus aria-hidden="true" />
                )}

                {createStudent.isPending
                  ? "Creating..."
                  : "Create Student"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ==================================
          STUDENT PERFORMANCE DETAILS
      ================================== */}

      <Dialog
        open={!!open}
        onOpenChange={(value) => {
          if (!value) setOpen(null);
        }}
      >
        <DialogContent className="max-h-[92vh] max-w-4xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              {one?.name ?? "Student"}
            </DialogTitle>

            <DialogDescription>
              Performance across your exams, including weak
              topics.
            </DialogDescription>
          </DialogHeader>

          {isError ? (
            <p
              role="alert"
              className="text-destructive"
            >
              Could not load student performance.
            </p>
          ) : isLoading || !one ? (
            <LoadingBlock label="Loading performance" />
          ) : one.analytics.completed ? (
            <>
              {one.analytics.weakTopics.length > 0 && (
                <p className="rounded-xl bg-muted p-3">
                  <span className="font-bold">
                    Weak topics:{" "}
                  </span>

                  {one.analytics.weakTopics
                    .map(
                      (t) =>
                        `${t.topic} (${t.accuracy}%)`
                    )
                    .join(", ")}
                </p>
              )}

              <PerformanceCharts
                analytics={one.analytics}
              />
            </>
          ) : (
            <p className="text-muted-foreground">
              No marked attempts yet.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}