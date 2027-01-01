import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Search, UserPlus, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Field, fieldErrors, TextAreaField, TextField } from "@/components/form-field";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { EmptyState, errorMessage, formatDate, LoadingBlock, PageHeader, StatusBadge } from "@/components/ui-bits";
import { guard, useMe } from "@/hooks/use-me";
import { approveTeacher, createUser, deleteUser, listUsers, setAccommodation, setUserStatus } from "@/lib/admin.functions";

export const Route = createFileRoute("/_authenticated/admin/users")({
  head: () => ({ meta: [{ title: "User management – स्वरlekh" }, { name: "description", content: "Manage students, teachers and administrators." }] }),
  validateSearch: (s: Record<string, unknown>): { role?: string; q?: string; page?: number } => {
    const role = s["role"];
    const q = s["q"];
    const page = Number(s["page"]);
    return { ...(typeof role === "string" && role ? { role } : {}), ...(typeof q === "string" && q ? { q } : {}), ...(Number.isInteger(page) && page > 1 ? { page } : {}) };
  },
  beforeLoad: ({ context }) => guard(context.queryClient, ["admin"]),
  component: UsersPage,
});

const ROLES = ["all", "student", "teacher", "admin", "pending"] as const;
type RoleFilter = (typeof ROLES)[number];
type UserRow = Awaited<ReturnType<typeof listUsers>>["users"][number];

const createSchema = z.object({
  fullName: z.string().trim()
    .min(2, "Enter the person's name")
    .max(100),

  email: z.string().trim()
    .min(1, "Enter roll number or teacher ID")
    .max(200)
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Use only letters, numbers, hyphens or underscores"
    ),

  password: z.string()
    .min(8, "Password must have at least 8 characters")
    .max(72),

  institution: z.string().trim().max(150),

  role: z.enum(["student", "teacher"]),
});

function UsersPage() {
  const me = useMe();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const role: RoleFilter = ROLES.find((r) => r === search.role) ?? "all";
  const page = search.page ?? 1;
  const [term, setTerm] = useState(search.q ?? "");

  useEffect(() => {
    const t = window.setTimeout(() => {
      if (term !== (search.q ?? "")) void navigate({ to: ".", search: (prev) => ({ ...(prev.role ? { role: prev.role } : {}), ...(term ? { q: term } : {}) }), replace: true });
    }, 350);
    return () => window.clearTimeout(t);
  }, [term, search.q, navigate]);

  const list = useServerFn(listUsers);
  const { data, isLoading, isError } = useQuery({ queryKey: ["admin", "users", role, search.q ?? "", page], queryFn: () => list({ data: { role, search: search.q ?? "", page } }), placeholderData: keepPreviousData });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin"] });
  const onError = (fallback: string) => (e: unknown) => {
    toast.error(errorMessage(e, fallback));
  };
  const approveFn = useServerFn(approveTeacher);
  const statusFn = useServerFn(setUserStatus);
  const accFn = useServerFn(setAccommodation);
  const createFn = useServerFn(createUser);
  const deleteFn = useServerFn(deleteUser);

  const approve = useMutation({ mutationFn: (v: { id: string; approve: boolean }) => approveFn({ data: v }), onSuccess: async (_, v) => { await refresh(); toast.success(v.approve ? "Teacher approved" : "Teacher approval withdrawn"); }, onError: onError("The approval could not be changed.") });
  const status = useMutation({ mutationFn: (v: { id: string; status: "active" | "suspended" }) => statusFn({ data: v }), onSuccess: async (_, v) => { await refresh(); toast.success(v.status === "suspended" ? "Account suspended" : "Account reactivated"); }, onError: onError("The account status could not be changed.") });

  const [acc, setAcc] = useState<UserRow | null>(null);
  const [accPct, setAccPct] = useState("0");
  const [accNotes, setAccNotes] = useState("");
  const saveAcc = useMutation({
    mutationFn: () => accFn({ data: { id: acc?.id ?? "", extraTimePercent: Math.round(Number(accPct)), notes: accNotes } }),
    onSuccess: async () => { setAcc(null); await refresh(); toast.success("Accommodation saved. It applies to exams started from now on."); },
    onError: onError("The accommodation could not be saved."),
  });

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "", institution: "", role: "student" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const create = useMutation({
    mutationFn: (v: z.infer<typeof createSchema>) => createFn({ data: v }),
    onSuccess: async () => { setCreateOpen(false); setForm({ fullName: "", email: "", password: "", institution: "", role: "student" }); await refresh(); toast.success("Account created. The person can sign in straight away."); },
    onError: onError("The account could not be created."),
  });
  const submitCreate = (e: FormEvent) => {
    e.preventDefault();
    const parsed = createSchema.safeParse(form);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error.issues));
    setErrors({});
    create.mutate(parsed.data);
  };

  const [toDelete, setToDelete] = useState<UserRow | null>(null);
  const remove = useMutation({ mutationFn: () => deleteFn({ data: { id: toDelete?.id ?? "" } }), onSuccess: async () => { setToDelete(null); await refresh(); toast.success("Account deleted"); }, onError: onError("The account could not be deleted.") });

  return (
    <>
      <PageHeader
        title="User management"
        description="Approve teachers, set exam accommodations, and suspend or remove accounts."
        actions={
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <UserPlus aria-hidden="true" /> Add user
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap items-end gap-3">
        <div className="min-w-60 flex-1">
          <Label htmlFor="user-search" className="mb-1.5 block font-semibold">
            Search by name or email
          </Label>
          <div className="relative">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <Input id="user-search" className="pl-10" value={term} onChange={(e) => setTerm(e.target.value)} />
          </div>
        </div>
        <div className="w-56">
          <Label htmlFor="role-filter" className="mb-1.5 block font-semibold">
            Show
          </Label>
          <Select value={role} onValueChange={(v) => void navigate({ to: ".", search: (prev) => ({ ...(prev.q ? { q: prev.q } : {}), ...(v === "all" ? {} : { role: v }) }) })}>
            <SelectTrigger id="role-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Everyone</SelectItem>
              <SelectItem value="student">Students</SelectItem>
              <SelectItem value="teacher">Teachers</SelectItem>
              <SelectItem value="admin">Administrators</SelectItem>
              <SelectItem value="pending">Teachers awaiting approval</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <LoadingBlock label="Loading users" />
      ) : isError || !data ? (
        <p role="alert" className="rounded-xl border-2 border-destructive p-4 font-semibold text-destructive">Users could not be loaded. Please reload the page.</p>
      ) : !data.users.length ? (
        <EmptyState icon={Users} title="No users match" description="Try a different search or filter." />
      ) : (
        <>
          <p role="status" className="mb-2 text-muted-foreground">
            {data.total} {data.total === 1 ? "user" : "users"} · page {data.page} of {data.pages}
          </p>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-soft">
            <Table>
              <TableCaption className="sr-only">Users</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Name</TableHead>
                  <TableHead scope="col">Role</TableHead>
                  <TableHead scope="col">Status</TableHead>
                  <TableHead scope="col">Extra time</TableHead>
                  <TableHead scope="col">Joined</TableHead>
                  <TableHead scope="col">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.users.map((u) => (
                  <TableRow key={u.id} className="text-base">
                    <TableHead scope="row" className="text-foreground">
                      <span className="block font-semibold">{u.name || "No name"}</span>
                      <span className="block text-sm font-normal text-muted-foreground">
                        {u.email}
                        {u.institution ? ` · ${u.institution}` : ""}
                      </span>
                    </TableHead>
                    <TableCell>{u.role === "pending" ? <StatusBadge status="pending" label="Teacher, awaiting approval" /> : <span className="capitalize">{u.role === "admin" ? "Administrator" : u.role}</span>}</TableCell>
                    <TableCell>
                      <StatusBadge status={u.status} />
                    </TableCell>
                    <TableCell>{u.role === "student" ? (u.extraTimePercent ? `${u.extraTimePercent}%` : "None") : "—"}</TableCell>
                    <TableCell>{formatDate(u.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-2">
                        {u.role === "pending" && (
                          <Button type="button" size="sm" disabled={approve.isPending} onClick={() => approve.mutate({ id: u.id, approve: true })} aria-label={`Approve ${u.name || u.email}`}>
                            Approve
                          </Button>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button type="button" variant="outline" size="sm" aria-label={`Actions for ${u.name || u.email}`}>
                              Actions
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="min-w-56">
                            {u.role === "student" && (
                              <DropdownMenuItem
                                className="min-h-10 text-base"
                                onSelect={() => {
                                  setAcc(u);
                                  setAccPct(String(u.extraTimePercent));
                                  setAccNotes(u.accommodationNotes);
                                }}
                              >
                                Set extra time
                              </DropdownMenuItem>
                            )}
                            {u.role === "teacher" && (
                              <DropdownMenuItem className="min-h-10 text-base" onSelect={() => approve.mutate({ id: u.id, approve: false })}>
                                Withdraw teacher approval
                              </DropdownMenuItem>
                            )}
                            {u.id !== me.id && (
                              <>
                                <DropdownMenuItem className="min-h-10 text-base" onSelect={() => status.mutate({ id: u.id, status: u.status === "active" ? "suspended" : "active" })}>
                                  {u.status === "active" ? "Suspend account" : "Reactivate account"}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="min-h-10 text-base text-destructive" onSelect={() => setToDelete(u)}>
                                  Delete account
                                </DropdownMenuItem>
                              </>
                            )}
                            {u.id === me.id && u.role !== "student" && <DropdownMenuItem disabled className="min-h-10 text-base">This is your account</DropdownMenuItem>}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <nav aria-label="Pages" className="mt-4 flex items-center justify-between">
            <Button type="button" variant="outline" disabled={page <= 1} onClick={() => void navigate({ to: ".", search: (prev) => ({ ...(prev.role ? { role: prev.role } : {}), ...(prev.q ? { q: prev.q } : {}), ...(page - 1 > 1 ? { page: page - 1 } : {}) }) })}>
              Previous page
            </Button>
            <Button type="button" variant="outline" disabled={page >= data.pages} onClick={() => void navigate({ to: ".", search: (prev) => ({ ...prev, page: page + 1 }) })}>
              Next page
            </Button>
          </nav>
        </>
      )}

      <Dialog open={!!acc} onOpenChange={(o) => !o && setAcc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-2xl">Extra time for {acc?.name}</DialogTitle>
            <DialogDescription>Added automatically to every exam this student starts. The server enforces it.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <TextField label="Extra time, in percent" type="number" inputMode="numeric" min={0} max={200} step={5} value={accPct} onChange={(e) => setAccPct(e.target.value)} hint="For example 25 gives 37 and a half minutes for a 30 minute exam. Use 0 for none." />
            <TextAreaField label="Notes" rows={2} value={accNotes} onChange={(e) => setAccNotes(e.target.value)} />
          </div>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => setAcc(null)}>
              Cancel
            </Button>
            <Button type="button" disabled={saveAcc.isPending || accPct === "" || Number(accPct) < 0 || Number(accPct) > 200} onClick={() => saveAcc.mutate()}>
              {saveAcc.isPending && <Loader2 aria-hidden="true" className="animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle className="text-2xl">
        Create User Account
      </DialogTitle>

      <DialogDescription>
        Create a student or teacher account.
      </DialogDescription>
    </DialogHeader>

    <form
      onSubmit={submitCreate}
      noValidate
      className="space-y-4"
    >
      <Field label="Select Role" htmlFor="new-role">
        <Select
          value={form.role}
          onValueChange={(v) =>
            setForm({
              ...form,
              role: v,
              email: "",
            })
          }
        >
          <SelectTrigger id="new-role">
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="student">
              Student
            </SelectItem>

            <SelectItem value="teacher">
              Teacher
            </SelectItem>
          </SelectContent>
        </Select>
      </Field>

      <TextField
        label="Full Name"
        required
        value={form.fullName}
        onChange={(e) =>
          setForm({
            ...form,
            fullName: e.target.value,
          })
        }
        error={errors["fullName"]}
      />

      <TextField
        label={
          form.role === "student"
            ? "Student Roll Number"
            : "Teacher ID"
        }
        type="text"
        required
        value={form.email}
        onChange={(e) =>
          setForm({
            ...form,
            email: e.target.value,
          })
        }
        error={errors["email"]}
      />

      <TextField
        label="Temporary Password"
        type="password"
        required
        autoComplete="new-password"
        value={form.password}
        onChange={(e) =>
          setForm({
            ...form,
            password: e.target.value,
          })
        }
        error={errors["password"]}
        hint="Minimum 8 characters."
      />

      <TextField
        label="School or Institution"
        value={form.institution}
        onChange={(e) =>
          setForm({
            ...form,
            institution: e.target.value,
          })
        }
        error={errors["institution"]}
      />

      <DialogFooter className="gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setCreateOpen(false)}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={create.isPending}
        >
          {create.isPending && (
            <Loader2
              aria-hidden="true"
              className="animate-spin"
            />
          )}

          {create.isPending
            ? "Creating..."
            : "Create Account"}
        </Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {toDelete?.name || toDelete?.email}?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">This removes the account with its exams, attempts and results. It cannot be undone. To block sign-in without losing data, suspend the account instead.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep account</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                remove.mutate();
              }}
            >
              {remove.isPending ? "Deleting…" : "Delete account"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
