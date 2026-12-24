-- Chạy một lần trong Supabase → SQL Editor.
create table public.progress (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Mỗi người chỉ đọc và sửa được tiến độ của chính mình.
alter table public.progress enable row level security;

create policy "own progress" on public.progress
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.progress from anon, authenticated;
grant select, insert, update on public.progress to authenticated;

-- Chặn việc nhét dữ liệu rác hoặc quá lớn vào bảng.
alter table public.progress
  add constraint progress_data_shape check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 1000000);
