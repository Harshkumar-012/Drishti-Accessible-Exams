
create type public.app_role as enum ('admin', 'teacher', 'student');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  requested_role text not null default 'student',
  teacher_approved boolean not null default false,
  status text not null default 'active',
  institution text not null default '',
  grade text not null default '',
  subject text not null default '',
  language text not null default 'en-IN',
  extra_time_percent integer not null default 0,
  accommodation_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users read own profile" on public.profiles for select to authenticated using (id = (select auth.uid()));

create table public.accessibility_preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  theme text not null default 'light',
  high_contrast boolean not null default false,
  font_scale numeric not null default 1,
  spacing text not null default 'normal',
  reduced_motion boolean not null default false,
  voice_enabled boolean not null default true,
  continuous_listening boolean not null default false,
  auto_read boolean not null default true,
  confirm_actions boolean not null default true,
  speech_rate numeric not null default 1,
  speech_pitch numeric not null default 1,
  speech_volume numeric not null default 1,
  voice_uri text not null default '',
  timer_announce_minutes integer not null default 10,
  updated_at timestamptz not null default now()
);
grant select on public.accessibility_preferences to authenticated;
grant all on public.accessibility_preferences to service_role;
alter table public.accessibility_preferences enable row level security;
create policy "Users read own preferences" on public.accessibility_preferences for select to authenticated using (user_id = (select auth.uid()));

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  subject text not null default 'General',
  description text not null default '',
  instructions text not null default '',
  mode text not null default 'exam',
  status text not null default 'draft',
  duration_minutes integer not null default 30,
  negative_marks numeric not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  assign_all boolean not null default true,
  show_result_instantly boolean not null default false,
  results_published boolean not null default false,
  allow_pause boolean not null default false,
  max_pause_minutes integer not null default 10,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index exams_teacher_id_idx on public.exams (teacher_id, created_at desc);
create index exams_status_idx on public.exams (status);
grant all on public.exams to service_role;
alter table public.exams enable row level security;

create table public.exam_assignments (
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (exam_id, student_id)
);
create index exam_assignments_student_idx on public.exam_assignments (student_id);
grant all on public.exam_assignments to service_role;
alter table public.exam_assignments enable row level security;

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  position integer not null default 0,
  type text not null default 'mcq',
  text text not null,
  options jsonb not null default '[]'::jsonb,
  marks numeric not null default 1,
  topic text not null default 'General',
  difficulty text not null default 'medium',
  created_at timestamptz not null default now()
);
create index questions_exam_idx on public.questions (exam_id, position);
grant all on public.questions to service_role;
alter table public.questions enable row level security;

create table public.question_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_answer text not null default '',
  explanation text not null default ''
);
grant all on public.question_keys to service_role;
alter table public.question_keys enable row level security;

create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'in_progress',
  started_at timestamptz not null default now(),
  deadline_at timestamptz not null,
  submitted_at timestamptz,
  paused_at timestamptz,
  pause_used_seconds integer not null default 0,
  extension_minutes integer not null default 0,
  current_position integer not null default 0,
  score numeric,
  max_score numeric,
  percentage numeric,
  needs_review boolean not null default false,
  last_seen_at timestamptz not null default now()
);
create unique index exam_attempts_one_open on public.exam_attempts (exam_id, student_id) where status = 'in_progress';
create index exam_attempts_student_idx on public.exam_attempts (student_id, started_at desc);
create index exam_attempts_exam_idx on public.exam_attempts (exam_id, started_at desc);
grant all on public.exam_attempts to service_role;
alter table public.exam_attempts enable row level security;

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.exam_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  answer_text text not null default '',
  bookmarked boolean not null default false,
  is_correct boolean,
  awarded_marks numeric,
  ai_suggested_marks numeric,
  ai_feedback text not null default '',
  teacher_feedback text not null default '',
  reviewed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);
create index answers_question_idx on public.answers (question_id);
grant all on public.answers to service_role;
alter table public.answers enable row level security;

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null default '',
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
grant select on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "Users read own notifications" on public.notifications for select to authenticated using (user_id = (select auth.uid()));

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  actor_label text not null default '',
  action text not null,
  entity_type text not null default '',
  entity_id text not null default '',
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index audit_logs_actor_idx on public.audit_logs (actor_id);
grant all on public.audit_logs to service_role;
alter table public.audit_logs enable row level security;

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  category text not null default 'feedback',
  subject text not null,
  message text not null,
  status text not null default 'open',
  admin_response text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index feedback_user_idx on public.feedback (user_id, created_at desc);
create index feedback_status_idx on public.feedback (status, created_at desc);
grant all on public.feedback to service_role;
alter table public.feedback enable row level security;

create table public.system_settings (
  id integer primary key default 1,
  registration_open boolean not null default true,
  languages jsonb not null default '[]'::jsonb,
  default_speech_rate numeric not null default 1,
  default_font_scale numeric not null default 1,
  default_high_contrast boolean not null default false,
  default_timer_announce_minutes integer not null default 10,
  session_timeout_minutes integer not null default 60,
  support_message text not null default '',
  updated_at timestamptz not null default now(),
  constraint system_settings_single check (id = 1)
);
grant select on public.system_settings to anon, authenticated;
grant all on public.system_settings to service_role;
alter table public.system_settings enable row level security;
create policy "Anyone can read platform settings" on public.system_settings for select to anon, authenticated using (true);

insert into public.system_settings (id, languages, support_message) values (1,
  '[{"code":"en-IN","label":"English (India)","enabled":true},{"code":"en-US","label":"English (US)","enabled":true},{"code":"hi-IN","label":"Hindi","enabled":true},{"code":"bn-IN","label":"Bengali","enabled":true},{"code":"ta-IN","label":"Tamil","enabled":true},{"code":"te-IN","label":"Telugu","enabled":true},{"code":"mr-IN","label":"Marathi","enabled":true}]'::jsonb,
  'Our support team replies to accessibility requests first.');

create or replace function public.public_stats()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'students', (select count(*) from public.user_roles where role = 'student'),
    'teachers', (select count(*) from public.user_roles where role = 'teacher'),
    'exams', (select count(*) from public.exams where status <> 'draft'),
    'attempts', (select count(*) from public.exam_attempts where status <> 'in_progress'),
    'answers', (select count(*) from public.answers where answer_text <> '')
  )
$$;
revoke execute on function public.public_stats() from public;
grant execute on function public.public_stats() to anon, authenticated, service_role;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  _requested text := coalesce(new.raw_user_meta_data ->> 'requested_role', 'student');
  _s public.system_settings;
begin
  if _requested not in ('student', 'teacher') then
    _requested := 'student';
  end if;
  select * into _s from public.system_settings where id = 1;
  insert into public.profiles (id, email, full_name, requested_role, institution, language)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    _requested,
    coalesce(new.raw_user_meta_data ->> 'institution', ''),
    coalesce(new.raw_user_meta_data ->> 'language', 'en-IN')
  );
  insert into public.accessibility_preferences (user_id, speech_rate, font_scale, high_contrast, timer_announce_minutes)
  values (new.id, coalesce(_s.default_speech_rate, 1), coalesce(_s.default_font_scale, 1), coalesce(_s.default_high_contrast, false), coalesce(_s.default_timer_announce_minutes, 10));
  if _requested = 'student' then
    insert into public.user_roles (user_id, role) values (new.id, 'student');
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
