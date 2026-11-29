-- =============================================
-- Supabase SQL Editor에 통째로 붙여 넣고 [Run] 하세요.
-- =============================================

-- 1) 제출 결과 테이블 (학번이 기본키 → 같은 학번의 중복 제출 방지)
create table if not exists public.submissions (
  student_id       text primary key,                 -- 학번
  name             text not null,                    -- 이름
  answers          jsonb,                            -- 학생 답 배열 (미응답은 null)
  correct          jsonb,                            -- 문항별 정오 배열 (true/false)
  score            int,                              -- 점수
  duration_seconds int,                              -- 소요 시간(초)
  submitted_at     timestamptz not null default now() -- 제출 시각
);

-- 2) RLS(행 수준 보안) 켜기
alter table public.submissions enable row level security;

-- 테이블 사용 권한 (최근 Supabase는 자동으로 주지 않으므로 직접 부여)
-- 학생(anon): INSERT만 / 관리자(authenticated): SELECT, DELETE
grant insert on public.submissions to anon;
grant select, delete on public.submissions to authenticated;

-- 기존 정책 정리 (다시 실행해도 오류 나지 않도록)
drop policy if exists "anon insert"  on public.submissions;
drop policy if exists "admin select" on public.submissions;
drop policy if exists "admin delete" on public.submissions;

-- 학생(비로그인 anon): 제출(INSERT)만 가능
create policy "anon insert" on public.submissions
  for insert to anon
  with check (true);

-- 관리자(로그인한 authenticated): 조회·삭제 가능
create policy "admin select" on public.submissions
  for select to authenticated
  using (true);

create policy "admin delete" on public.submissions
  for delete to authenticated
  using (true);

-- 3) 학번 제출 여부 확인 함수
--    security definer: 학생이 다른 사람 데이터를 읽지 못해도 "제출했는지"만 알 수 있음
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

-- 4) 실시간(Realtime) 구독 켜기
alter publication supabase_realtime add table public.submissions;
