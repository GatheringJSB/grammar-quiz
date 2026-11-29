// =============================================
// 퀴즈 화면 로직
// =============================================
const TIME_LIMIT_SECONDS = 480; // 제한 시간 (초)

const $ = (id) => document.getElementById(id);
const student = JSON.parse(localStorage.getItem("quizStudent") || "null");
if (!student) location.replace("index.html");

if (QUESTIONS.length !== 15) console.warn("⚠️ 문제 수가 15개가 아닙니다: " + QUESTIONS.length + "개");

// 시작 시각 (새로고침해도 유지)
let startTime = Number(localStorage.getItem("quizStart"));
if (!startTime) { startTime = Date.now(); localStorage.setItem("quizStart", startTime); }

// 답안: 새로고침해도 유지. 미응답은 null
let answers = JSON.parse(localStorage.getItem("quizAnswers") || "null");
if (!Array.isArray(answers) || answers.length !== QUESTIONS.length) answers = QUESTIONS.map(() => null);

let current = 0;
let submitted = false;
let returnToReview = false;

// ---------- 채점 ----------
// 대소문자·공백·문장 끝 마침표/물음표·따옴표 종류 차이를 무시하고 비교
function normalize(s) {
  return String(s).replace(/[’‘]/g, "'").trim().replace(/\s+/g, " ").replace(/[.?]+$/, "").trim().toLowerCase();
}
function isCorrect(q, a) {
  if (a === null || a === undefined || a === "") return false;
  if (q.type === "multiple") return a === q.answer;
  if (q.type === "scramble") {
    // a: 학생이 놓은 단어 카드 번호 배열 → 단어 배열로 바꿔 대소문자 무시하고 비교
    const placed = a.map(k => q.words[k].toLowerCase());
    return q.answer.some(ans => ans.length === placed.length && ans.every((w, k) => w.toLowerCase() === placed[k]));
  }
  return q.answer.some(ans => normalize(ans) === normalize(a));
}

// 단어 배열 → 완성 문장 (첫 글자 대문자, 끝에 마침표)
function toSentence(words) {
  const s = words.join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}
const sentenceOf = (q, a) => toSentence(a.map(k => q.words[k]));

// 단어 카드 섞기 순서: 학생마다 무작위, 새로고침해도 유지
let shuffles = JSON.parse(localStorage.getItem("quizShuffle") || "{}");
function shuffleOf(i) {
  const q = QUESTIONS[i];
  if (!shuffles[i] || shuffles[i].length !== q.words.length) {
    const idx = q.words.map((_, k) => k);
    for (let k = idx.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [idx[k], idx[j]] = [idx[j], idx[k]];
    }
    shuffles[i] = idx;
    localStorage.setItem("quizShuffle", JSON.stringify(shuffles));
  }
  return shuffles[i];
}

// ---------- 저장 ----------
function save() { localStorage.setItem("quizAnswers", JSON.stringify(answers)); }

// ---------- 타이머 ----------
function remaining() {
  return Math.max(0, TIME_LIMIT_SECONDS - Math.floor((Date.now() - startTime) / 1000));
}
function tick() {
  const r = remaining();
  const m = String(Math.floor(r / 60)).padStart(2, "0"), s = String(r % 60).padStart(2, "0");
  $("timer").textContent = m + ":" + s;
  $("timer").classList.toggle("warn", r <= 60);
  if (r === 0 && !submitted) doSubmit(); // 시간 종료 → 자동 제출
}
setInterval(tick, 500);
tick();
$("who").textContent = student.id + " " + student.name;

// ---------- 화면 그리기 ----------
// 단어 배열은 모든 카드를 답 칸에 놓아야 "답함"
function isAnswered(i) {
  const a = answers[i], q = QUESTIONS[i];
  if (q.type === "scramble") return Array.isArray(a) && a.length === q.words.length;
  return a !== null && a !== "";
}

function renderNav() {
  $("nav").innerHTML = "";
  QUESTIONS.forEach((_, i) => {
    const b = document.createElement("button");
    b.textContent = i + 1;
    if (isAnswered(i)) b.classList.add("answered");
    if (i === current) b.classList.add("current");
    b.onclick = () => go(i);
    $("nav").appendChild(b);
  });
}

function renderQuestion() {
  const q = QUESTIONS[current];
  $("qno").textContent = "문제 " + (current + 1) + " / " + QUESTIONS.length;
  $("qtext").textContent = q.question; // textContent + pre-wrap → 줄바꿈 표시
  const area = $("answerArea");
  area.innerHTML = "";
  if (q.type === "multiple") {
    q.options.forEach((opt, i) => {
      const label = document.createElement("label");
      label.className = "option" + (answers[current] === i ? " selected" : "");
      label.style.fontWeight = "normal";
      const radio = document.createElement("input");
      radio.type = "radio"; radio.name = "opt"; radio.checked = answers[current] === i;
      radio.onchange = () => { answers[current] = i; save(); renderQuestion(); renderNav(); };
      label.appendChild(radio);
      label.appendChild(document.createTextNode(opt));
      area.appendChild(label);
    });
  } else if (q.type === "scramble") {
    renderScramble(q, area);
  } else {
    input.type = "text"; input.placeholder = "정답을 입력하세요";
    input.autocomplete = "off"; input.autocapitalize = "off"; input.spellcheck = false;
    input.value = answers[current] || "";
    input.oninput = () => {
      answers[current] = input.value.trim() === "" ? null : input.value;
      save(); renderNav();
    };
    area.appendChild(input);
  }
  $("prev").disabled = current === 0;
  $("next").textContent = current === QUESTIONS.length - 1 ? "답안 확인하기" : "다음";
  renderNav();
}

function renderScramble(q, area) {
  const i = current;
  const placed = Array.isArray(answers[i]) ? answers[i] : [];
  const pool = shuffleOf(i).filter(k => !placed.includes(k));
  const setPlaced = (arr) => { answers[i] = arr.length ? arr : null; save(); renderQuestion(); };

  const makeCard = (k) => {
    const c = document.createElement("div");
    c.className = "card-word"; c.textContent = q.words[k]; c.dataset.k = k;
    return c;
  };
  const answerBox = document.createElement("div"); answerBox.className = "word-box answer-box";
  const poolBox = document.createElement("div"); poolBox.className = "word-box pool-box";
  placed.forEach(k => answerBox.appendChild(makeCard(k)));
  pool.forEach(k => poolBox.appendChild(makeCard(k)));

  // 탭(클릭)으로 이동: 보관함 → 답 칸 끝 / 답 칸 → 보관함
  answerBox.onclick = (e) => { const c = e.target.closest(".card-word"); if (c) setPlaced(placed.filter(k => k !== Number(c.dataset.k))); };
  poolBox.onclick = (e) => { const c = e.target.closest(".card-word"); if (c) setPlaced([...placed, Number(c.dataset.k)]); };

  const preview = document.createElement("div"); preview.className = "hint";
  preview.textContent = placed.length ? "미리보기: " + sentenceOf(q, placed) : "단어를 눌러 위 칸에 놓으세요. 끌어서 순서를 바꿀 수도 있어요.";
  const status = placed.length && placed.length < q.words.length ? " (카드를 모두 놓아야 답으로 인정돼요)" : "";
  preview.textContent += status;

  const reset = document.createElement("button");
  reset.className = "secondary small"; reset.textContent = "다시 하기"; reset.style.marginTop = "8px";
  reset.onclick = () => setPlaced([]);

  area.append(answerBox, preview, poolBox, reset);

  // 드래그 앤 드롭 (터치 지원): 두 칸이 같은 group이라 서로 옮길 수 있음
  if (window.Sortable) {
    const sync = () => {
      const arr = [...answerBox.children].map(c => Number(c.dataset.k));
      setTimeout(() => setPlaced(arr), 0);
    };
    Sortable.create(answerBox, { group: "words", animation: 150, onSort: sync });
    Sortable.create(poolBox, { group: "words", animation: 150, sort: false });
  }
}

function showAnswerText(i) {
  const q = QUESTIONS[i], a = answers[i];
  if (a === null || a === "") return null;
  if (q.type === "scramble") return isAnswered(i) ? sentenceOf(q, a) : "미완성";
  return q.type === "multiple" ? q.options[a] : a;
}

function renderReview() {
  const list = $("reviewList");
  list.innerHTML = "";
  QUESTIONS.forEach((q, i) => {
    const row = document.createElement("div");
    row.className = "review-row";
    const text = showAnswerText(i);
    const no = document.createElement("span"); no.className = "no"; no.textContent = (i + 1) + "번";
    const ans = document.createElement("span");
    if (text === null) { ans.className = "unanswered"; ans.textContent = "미응답"; }
    else if (text === "미완성") { ans.className = "unanswered"; ans.textContent = "미완성"; }
    else ans.textContent = text;
    row.append(no, ans);
    row.onclick = () => { returnToReview = true; go(i); };
    list.appendChild(row);
  });
}

function showView(name) {
  $("quizView").classList.toggle("hidden", name !== "quiz");
  $("reviewView").classList.toggle("hidden", name !== "review");
  $("retryView").classList.toggle("hidden", name !== "retry");
}

function go(i) {
  current = i;
  showView("quiz");
  renderQuestion();
  // 답안 확인에서 넘어온 경우 버튼 문구 변경
  $("review").textContent = returnToReview ? "답안 확인으로 돌아가기" : "답안 확인하기";
  window.scrollTo(0, 0);
}
function openReview() { returnToReview = false; renderReview(); showView("review"); window.scrollTo(0, 0); }

$("prev").onclick = () => go(Math.max(0, current - 1));
$("next").onclick = () => { if (current === QUESTIONS.length - 1) openReview(); else go(current + 1); };
$("review").onclick = openReview;

$("submit").onclick = () => {
  const blank = answers.filter((_, i) => !isAnswered(i)).length;
  const msg = (blank > 0 ? blank + "문제가 남았습니다.\n" : "") + "제출 후에는 답을 바꿀 수 없습니다. 제출할까요?";
  if (confirm(msg)) doSubmit();
};

// ---------- 제출 ----------
function buildPayload() {
  const correct = QUESTIONS.map((q, i) => isCorrect(q, answers[i]));
  return {
    student_id: student.id,
    name: student.name,
    // 단어 배열 답은 완성 문장 문자열로 저장 (카드 번호가 아니라 결과·대시보드에서 읽기 쉽게)
    answers: answers.map((a, i) => QUESTIONS[i].type === "scramble" && Array.isArray(a) ? sentenceOf(QUESTIONS[i], a) : a),
    correct: correct,
    score: correct.filter(Boolean).length,
    duration_seconds: Math.min(TIME_LIMIT_SECONDS, Math.floor((Date.now() - startTime) / 1000))
  };
}

async function sendPayload(payload) {
  // 같은 브라우저에 교사 로그인 기록이 남아 있어도 학생은 항상 anon으로 제출하도록 세션을 쓰지 않는 클라이언트 사용
  const studentClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const { error } = await studentClient.from("submissions").insert(payload);
  // 23505: 이미 제출된 학번(중복) → 성공으로 취급하지 않고 안내
  if (error) throw error;
}

async function doSubmit() {
  if (submitted) return;
  submitted = true;
  // 최초 제출 시 답안을 고정 (재시도 때도 같은 내용 사용)
  if (!localStorage.getItem("quizPending")) localStorage.setItem("quizPending", JSON.stringify(buildPayload()));
  await trySend();
}

async function trySend() {
  const payload = JSON.parse(localStorage.getItem("quizPending"));
  try {
    await sendPayload(payload);
    finish(payload);
  } catch (e) {
    console.error("제출 오류:", e);
    $("retryMsg").textContent = retryClicked ? "아직 실패했어요. (원인: " + ((e && (e.message || e.code)) || "알 수 없음") + ")" : "";
    if (e && e.code === "23505") {
      localStorage.removeItem("quizPending");
      alert("이미 제출된 학번입니다.");
      location.href = "index.html";
      return;
    }
    showView("retry");
  }
}
let retryClicked = false;

function finish(payload) {
  localStorage.setItem("quizResult", JSON.stringify(payload));
  ["quizPending", "quizAnswers", "quizStart", "quizShuffle"].forEach(k => localStorage.removeItem(k));
  location.href = "result.html";
}

$("retry").onclick = async () => {
  retryClicked = true;
  await trySend();
};

// 이전에 제출 실패한 기록이 있으면 재시도 화면부터
if (localStorage.getItem("quizPending")) { submitted = true; showView("retry"); }
else if (remaining() === 0) doSubmit();
else { renderQuestion(); showView("quiz"); }
