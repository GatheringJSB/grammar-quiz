# 중3 영문법 퀴즈 웹앱 (Supabase + Vercel)

학생은 학번·이름을 입력하고 15문제를 8분 안에 풀고, 교사는 관리자 로그인 후 결과와 문항별 오답률을 실시간으로 봅니다.

## 1. Supabase 접속 정보 넣기
1. [supabase.com](https://supabase.com)에서 새 프로젝트를 만듭니다.
2. **Project Settings → API**에서 `Project URL`과 `anon (publishable) key`를 복사합니다.
3. `js/supabase-config.js`의 `SUPABASE_URL`, `SUPABASE_ANON_KEY`에 붙여 넣습니다.
   - ⚠️ `service_role (secret)` 키는 절대 넣지 마세요.

## 2. 데이터베이스 만들기
**SQL Editor → New query**에 `supabase/schema.sql` 내용을 모두 붙여 넣고 **Run**을 누릅니다.

## 3. 관리자 계정 만들기
1. **Authentication → Users → Add user**에서 이메일·비밀번호로 계정을 만듭니다 (Auto Confirm 체크).
2. **Authentication → Sign In / Providers**(또는 Settings)에서 **Allow new users to sign up(신규 가입 허용)을 꺼** 주세요.
   그래야 관리자 외에 아무도 계정을 만들 수 없습니다.

## 4. 문제 입력하기
`js/questions.js`를 열어 문제·정답·풀이를 고칩니다. 객관식(`multiple`)은 `answer`에 정답 보기 번호(0부터), 단답형(`short`)은 정답 문자열 배열을 씁니다. 대소문자·공백·문장 끝 마침표/물음표·따옴표 종류는 채점에서 무시됩니다. 문제 수가 15개가 아니면 브라우저 콘솔에 경고가 나옵니다.
시간·자릿수는 `js/quiz.js`의 `TIME_LIMIT_SECONDS`, `js/supabase-config.js`의 `STUDENT_ID_LENGTH`에서 바꿉니다.

## 5. GitHub에 올리고 Vercel로 배포
1. 이 폴더를 GitHub 저장소에 올립니다.
2. [vercel.com](https://vercel.com)에서 **Add New → Project**로 저장소를 가져옵니다.
3. Framework Preset은 **Other**, Build Command는 비워 두고 **Deploy**를 누릅니다.
4. 이후 GitHub에 push하면 자동으로 다시 배포됩니다.

## 6. 배포 주소 등록
Supabase **Authentication → URL Configuration → Site URL**에 Vercel 배포 주소(예: `https://내프로젝트.vercel.app`)를 넣습니다.

## 7. 사용 방법
- 학생에게 배포 주소를 공유합니다.
- 수업 전: 관리자 대시보드(`/admin`)에서 **전체 결과 초기화**.
- 수업 후: **CSV 내보내기**로 저장 (엑셀에서 한글이 깨지지 않습니다).

## 8. 무료 플랜 주의
Supabase 무료 플랜은 7일 동안 사용이 없으면 프로젝트가 일시 정지됩니다. 오랜만에 쓸 때는 Supabase 대시보드에서 프로젝트를 열어 **Restore project**(다시 켜기)를 누르고 잠시 기다리세요.

## 보안 메모
anon 키는 공개돼도 RLS 덕분에 학생은 제출(INSERT)만 가능하고 결과를 읽거나 지울 수 없습니다. 로그인한 관리자만 조회·삭제할 수 있습니다.

## 로컬에서 테스트하기
1. VS Code에 **Live Server** 확장 설치
2. `index.html` 우클릭 → **Open with Live Server**
3. 모든 이동 주소가 `.html`을 포함하므로 로컬에서도 그대로 동작합니다. (Vercel에서는 `cleanUrls` 덕분에 `/admin` 같은 짧은 주소도 사용 가능)
