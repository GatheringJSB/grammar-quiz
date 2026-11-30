-- =============================================
-- 마법학교 문법 방탈출 · Supabase 설정
-- Supabase 대시보드 → SQL Editor → New query 에 전체를 붙여 넣고 [Run]
-- 여러 번 실행해도 괜찮아요.
-- =============================================

-- 1) 학생 제출 결과를 저장할 표
create table if not exists public.submissions (
  student_id       text primary key,              -- 학번 (같은 학번은 한 번만 제출)
  name             text not null,                 -- 이름
  answers          jsonb not null default '[]',   -- 학생 답
  correct          jsonb not null default '[]',   -- 문항별 정답 여부 (true/false)
  score            int  not null default 0,       -- 점수
  duration_seconds int,                           -- 걸린 시간(초)
  submitted_at     timestamptz not null default now()
);

-- 2) 보안 규칙(RLS) 켜기
alter table public.submissions enable row level security;

drop policy if exists "students insert" on public.submissions;
drop policy if exists "admin read" on public.submissions;
drop policy if exists "admin delete" on public.submissions;

-- 학생(로그인 안 함): 제출(추가)만 가능. 다른 학생 결과는 볼 수 없음
create policy "students insert" on public.submissions
  for insert to anon with check (true);

-- 선생님(로그인한 관리자): 결과 보기, 지우기
create policy "admin read" on public.submissions
  for select to authenticated using (true);
create policy "admin delete" on public.submissions
  for delete to authenticated using (true);

grant insert on public.submissions to anon;
grant select, delete on public.submissions to authenticated;

-- 3) "이 학번이 이미 제출했나요?"만 확인하는 함수 (학생도 사용 가능)
create or replace function public.has_submitted(p_student_id text)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (select 1 from public.submissions where student_id = p_student_id);
$$;

revoke all on function public.has_submitted(text) from public;
grant execute on function public.has_submitted(text) to anon, authenticated;

-- 4) 실시간(Realtime) 켜기: 학생이 제출하면 대시보드에 바로 나타남
do $$
begin
  alter publication supabase_realtime add table public.submissions;
exception when duplicate_object then null;
end $$;
