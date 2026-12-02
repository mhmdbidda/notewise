create table if not exists public.lectures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  original_file_name text not null,
  storage_path text not null,
  extracted_text text not null default '',
  page_count integer not null default 0,
  processing_status text not null default 'processing',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.summaries (
  id uuid primary key default gen_random_uuid(),
  lecture_id uuid not null references public.lectures(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  content jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quizzes (
  id uuid primary key default gen_random_uuid(),
  lecture_id uuid not null references public.lectures(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  questions jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quizzes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  score integer not null,
  total_questions integer not null,
  answers jsonb not null,
  completed_at timestamptz not null default now()
);

create table if not exists public.flashcard_sets (
  id uuid primary key default gen_random_uuid(),
  lecture_id uuid not null references public.lectures(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  cards jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.flashcard_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  flashcard_set_id uuid not null references public.flashcard_sets(id) on delete cascade,
  progress jsonb not null,
  updated_at timestamptz not null default now(),
  unique(user_id, flashcard_set_id)
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  lecture_id uuid not null references public.lectures(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists lectures_user_id_idx on public.lectures(user_id);
create index if not exists summaries_lecture_id_idx on public.summaries(lecture_id);
create index if not exists quizzes_lecture_id_idx on public.quizzes(lecture_id);
create index if not exists quiz_attempts_quiz_id_idx on public.quiz_attempts(quiz_id);
create index if not exists flashcard_sets_lecture_id_idx on public.flashcard_sets(lecture_id);
create index if not exists chat_messages_lecture_id_idx on public.chat_messages(lecture_id);

alter table public.lectures enable row level security;
alter table public.summaries enable row level security;
alter table public.quizzes enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.flashcard_sets enable row level security;
alter table public.flashcard_progress enable row level security;
alter table public.chat_messages enable row level security;

create policy "own lectures" on public.lectures for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own summaries" on public.summaries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own quizzes" on public.quizzes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own quiz attempts" on public.quiz_attempts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own flashcard sets" on public.flashcard_sets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own flashcard progress" on public.flashcard_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own chat messages" on public.chat_messages for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

insert into storage.buckets (id, name, public) values ('lectures', 'lectures', false)
on conflict (id) do nothing;

create policy "users upload own lectures" on storage.objects for insert
with check (bucket_id = 'lectures' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users read own lectures" on storage.objects for select
using (bucket_id = 'lectures' and auth.uid()::text = (storage.foldername(name))[1]);
create policy "users delete own lectures" on storage.objects for delete
using (bucket_id = 'lectures' and auth.uid()::text = (storage.foldername(name))[1]);
