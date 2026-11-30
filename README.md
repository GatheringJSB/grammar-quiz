# 마법학교 문법 방탈출 (중3 · 접속사 whether / if)

학생은 학번·이름으로 입장해 6분 동안 12문제(방 4개 × 자물쇠 3개)를 풀고,
교사는 대시보드에서 문항별 오답률을 실시간으로 확인하는 웹앱입니다.

## 파일 구성
| 파일 | 하는 일 |
|---|---|
| `index.html` | 시작 화면 (학생 입장, 교수 전용 입구) |
| `quiz.html` | 퀴즈 화면 (타이머, 진행 지도, 답안 확인) |
| `result.html` | 결과 화면 (엔딩, 정답, 교수님의 해설) |
| `admin.html` | 교사 대시보드 |
| `js/questions.js` | ★ 문제·정답·풀이 (선생님이 고치는 파일) |
| `js/settings.js` | ★ 제한 시간, 학번 자릿수, 엔딩 문구 |
| `js/supabase-config.js` | ★ Supabase 접속 정보 |
| `supabase/schema.sql` | Supabase에 한 번 실행할 설정 |

## 0. 먼저 혼자 테스트하기 (데모 모드)
`supabase-config.js`를 고치기 전에는 **데모 모드**로 동작해요. 결과가 이 브라우저에만 저장됩니다.
- VS Code에서 폴더를 열고 **Live Server** 확장으로 `index.html`을 열어 보세요.
- 교수 전용 입구는 데모 모드에서 아무 값이나 넣어도 들어가집니다.
- 같은 브라우저 창 두 개(학생 창, 대시보드 창)를 띄우면 실시간 반영도 확인할 수 있어요.

## 1. Supabase 연결
1. Supabase 대시보드에서 프로젝트를 열고 **Project Settings → API** 로 갑니다.
2. **Project URL**과 **anon(publishable) 키**를 복사해 `js/supabase-config.js`에 붙여 넣습니다.
   - ⚠️ `service_role`(secret) 키는 절대 넣지 마세요.
3. **SQL Editor → New query** 에 `supabase/schema.sql` 전체를 붙여 넣고 **Run** 을 누릅니다.
4. **Authentication → Users → Add user** 에서 선생님 관리자 계정(이메일·비밀번호)을 만듭니다.
5. **Authentication 설정(Sign In / Providers)** 에서 **새 사용자 가입 허용(Allow new users to sign up)** 을 끕니다.
   → 관리자 계정 외에는 아무도 결과를 볼 수 없게 됩니다.

## 2. Vercel 배포
1. 이 폴더를 GitHub 저장소에 올립니다.
2. vercel.com 에 GitHub 계정으로 로그인 → **Add New → Project** → 저장소 **Import**
3. Framework Preset은 **Other**, 빌드 명령은 비워 두고 **Deploy**
4. 배포 주소(예: `xxx.vercel.app`)를 Supabase **Authentication → URL Configuration → Site URL** 에 등록합니다.
5. 이후 GitHub에서 파일을 고치면 1~2분 뒤 사이트에 자동 반영됩니다.

## 3. 수업에서 쓰기
- 수업 전: 대시보드 맨 아래 **전체 결과 초기화** (확인 2번)
- 수업 중: 학생들에게 배포 주소 공유 → 대시보드에서 실시간 확인
- 수업 후: **CSV 내보내기** (엑셀에서 한글이 깨지지 않아요)

## 4. 문제 바꾸기 (`js/questions.js`)
- `ROOMS`: 방 이름과 방에 들어갈 때 나오는 이야기
- `QUESTIONS`: 문제 목록. 문제 유형은 4가지예요.
  - `multiple`: 객관식. 보기가 `["A", "B"]`면 **문 두 개**, 그 밖에는 **주문 카드**로 보여요.
  - `correction`: `[틀린 단어] → [고친 단어]` 두 칸. 정답은 `{ wrong, fix }` 목록(여러 개 가능)
  - `scramble`: 단어 조각 배열. `words`는 조각, `answer`는 정답 순서(여러 개 가능)
  - `short`: 단답형. 정답 문자열 목록
- 문제 문장에서 `[if]`처럼 대괄호로 감싼 부분은 밑줄로 표시돼요.
- 채점할 때 대소문자, 앞뒤 공백, 문장 끝 마침표·물음표, 따옴표 모양(’ ')은 무시해요.

## 5. 참고
- Supabase 무료 플랜은 **7일 동안 사용이 없으면 일시 정지**돼요. 오랜만에 쓸 때는 Supabase 대시보드에서 프로젝트를 열고 **Resume(다시 켜기)** 를 눌러 주세요.
- 정답은 웹페이지 코드(`questions.js`) 안에 들어 있어서, 개발자 도구를 다룰 줄 아는 학생은 볼 수도 있어요.
- 해리포터 공식 로고·문장·캐릭터 이미지는 쓰지 않은 오리지널 디자인입니다.
