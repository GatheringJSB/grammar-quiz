// =============================================
// 공통 기능: 저장, 채점, 데이터 전송, 팝업 창
// (모든 페이지에서 함께 쓰는 코드예요. 보통은 고칠 필요가 없어요.)
// =============================================

const S = window.QUIZ_SETTINGS;

// ---------- 데모 모드 판단 ----------
// supabase-config.js에 실제 값을 넣지 않았으면 데모 모드로 동작합니다.
const DEMO_MODE =
  !window.SUPABASE_URL || window.SUPABASE_URL.indexOf("YOUR_") === 0 ||
  !window.SUPABASE_ANON_KEY || window.SUPABASE_ANON_KEY.indexOf("YOUR_") === 0;

let sb = null;
if (!DEMO_MODE && window.supabase && window.supabase.createClient) {
  sb = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
}

// ---------- 브라우저 저장소(localStorage) ----------
const Store = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 저장 불가 */ }
  },
  del(key) {
    try { localStorage.removeItem(key); } catch (e) { /* 무시 */ }
  }
};

// ---------- 글자 비교용 정리 ----------
// 대소문자, 앞뒤 공백, 여러 칸 공백, 둥근 따옴표, 문장 끝 마침표·물음표를 무시합니다.
function normalizeText(text) {
  return String(text == null ? "" : text)
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[“”]/g, '"')
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[.?!]+$/, "")
    .trim();
}

// 단어 배열 → 문장 (첫 글자 대문자, 끝에 마침표)
function wordsToSentence(words) {
  if (!words || !words.length) return "";
  let s = words.join(" ");
  s = s.charAt(0).toUpperCase() + s.slice(1);
  return s + ".";
}

// ---------- 답했는지 확인 ----------
function isAnswered(q, a) {
  if (a === null || a === undefined) return false;
  if (q.type === "multiple") return typeof a === "number";
  if (q.type === "short") return normalizeText(a) !== "";
  if (q.type === "correction") return !!(a.wrong && a.wrong.trim() && a.fix && a.fix.trim());
  if (q.type === "scramble") return Array.isArray(a) && a.length === q.words.length;
  return false;
}

// 일부만 답했는지 (답안 확인 화면의 "미완성" 표시용)
function isPartial(q, a) {
  if (isAnswered(q, a) || a === null || a === undefined) return false;
  if (q.type === "correction") return !!((a.wrong && a.wrong.trim()) || (a.fix && a.fix.trim()));
  if (q.type === "scramble") return Array.isArray(a) && a.length > 0;
  return false;
}

// ---------- 채점 ----------
function gradeQuestion(q, a) {
  if (!isAnswered(q, a)) return false;
  if (q.type === "multiple") return a === q.answer;
  if (q.type === "short") {
    return q.answer.some(function (ans) { return normalizeText(ans) === normalizeText(a); });
  }
  if (q.type === "correction") {
    return q.answer.some(function (ans) {
      return normalizeText(ans.wrong) === normalizeText(a.wrong) &&
             normalizeText(ans.fix) === normalizeText(a.fix);
    });
  }
  if (q.type === "scramble") {
    const mine = normalizeText(a.join(" "));
    return q.answer.some(function (ans) { return normalizeText(ans.join(" ")) === mine; });
  }
  return false;
}

// ---------- 화면에 보여 줄 답 글자 ----------
function formatAnswer(q, a) {
  if (a === null || a === undefined) return "";
  if (q.type === "multiple") return typeof a === "number" ? q.options[a] : "";
  if (q.type === "short") return String(a);
  if (q.type === "correction") return (a.wrong || "___") + " → " + (a.fix || "___");
  if (q.type === "scramble") return Array.isArray(a) ? wordsToSentence(a) : "";
  return "";
}

function formatCorrect(q) {
  if (q.type === "multiple") return q.options[q.answer];
  if (q.type === "short") return q.answer.join(" / ");
  if (q.type === "correction") {
    return q.answer.map(function (x) { return x.wrong + " → " + x.fix; }).join(" 또는 ");
  }
  if (q.type === "scramble") return q.answer.map(wordsToSentence).join(" 또는 ");
  return "";
}

function getEnding(score) {
  for (let i = 0; i < S.ENDINGS.length; i++) {
    if (score >= S.ENDINGS[i].min) return S.ENDINGS[i];
  }
  return S.ENDINGS[S.ENDINGS.length - 1];
}

function roomOf(q) {
  return ROOMS.find(function (r) { return r.id === q.room; }) || { id: q.room, name: "방 " + q.room, story: "" };
}

function pad2(n) { return (n < 10 ? "0" : "") + n; }
function formatTime(sec) {
  sec = Math.max(0, sec);
  return pad2(Math.floor(sec / 60)) + ":" + pad2(sec % 60);
}

// ---------- 데이터 주고받기 (Supabase 또는 데모 저장소) ----------
const DEMO_KEY = "demo_submissions";
const DEMO_EVENT_KEY = "demo_submissions_changed";

async function apiHasSubmitted(studentId) {
  if (DEMO_MODE) {
    const all = Store.get(DEMO_KEY) || [];
    return all.some(function (r) { return r.student_id === studentId; });
  }
  const res = await sb.rpc("has_submitted", { p_student_id: studentId });
  if (res.error) throw res.error;
  return res.data === true;
}

// 반환값: "ok" | "duplicate"
async function apiSubmit(record) {
  if (DEMO_MODE) {
    const all = Store.get(DEMO_KEY) || [];
    if (all.some(function (r) { return r.student_id === record.student_id; })) return "duplicate";
    record.submitted_at = new Date().toISOString();
    all.push(record);
    Store.set(DEMO_KEY, all);
    Store.set(DEMO_EVENT_KEY, Date.now());
    return "ok";
  }
  // 교사가 같은 브라우저에서 로그인 중이어도 학생 제출은 항상 익명(anon)으로 보냄
  const anon = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
  });
  const res = await anon.from("submissions").insert(record);
  if (res.error) {
    if (res.error.code === "23505") return "duplicate"; // 같은 학번이 이미 있음
    throw res.error;
  }
  return "ok";
}

async function apiFetchAll() {
  if (DEMO_MODE) return Store.get(DEMO_KEY) || [];
  const res = await sb.from("submissions").select("*").order("student_id", { ascending: true });
  if (res.error) throw res.error;
  return res.data || [];
}

async function apiDeleteAll() {
  if (DEMO_MODE) {
    Store.set(DEMO_KEY, []);
    Store.set(DEMO_EVENT_KEY, Date.now());
    return;
  }
  const res = await sb.from("submissions").delete().neq("student_id", "");
  if (res.error) throw res.error;
}

// 새 제출이 들어오면 callback 실행 (실시간)
function apiSubscribe(callback) {
  if (DEMO_MODE) {
    window.addEventListener("storage", function (e) {
      if (e.key === DEMO_EVENT_KEY || e.key === DEMO_KEY) callback();
    });
    return;
  }
  sb.channel("submissions-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "submissions" }, function () { callback(); })
    .subscribe();
}

// ---------- 화면 만들기 도우미 ----------
// el("div", { class: "x", onclick: fn }, [자식들...])
function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    Object.keys(attrs).forEach(function (k) {
      const v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "html") node.innerHTML = v; // 우리가 만든 아이콘 SVG에만 사용
      else if (k.indexOf("on") === 0 && typeof v === "function") node.addEventListener(k.slice(2), v);
      else if (v === true) node.setAttribute(k, "");
      else node.setAttribute(k, v);
    });
  }
  (children || []).forEach(function (c) {
    if (c === null || c === undefined || c === false) return;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  });
  return node;
}

// "[if]"처럼 대괄호로 표시한 부분에 밑줄을 그어서 보여 줍니다.
function textWithMarks(text) {
  const frag = document.createDocumentFragment();
  const parts = String(text).split(/(\[[^\]]+\])/);
  parts.forEach(function (p) {
    if (/^\[[^\]]+\]$/.test(p)) frag.appendChild(el("span", { class: "mark", text: p }));
    else if (p) frag.appendChild(document.createTextNode(p));
  });
  return frag;
}

// ---------- 아이콘 (선 SVG) ----------
const ICONS = {
  hourglass: '<svg viewBox="0 0 16 20" width="16" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M2 1h12M2 19h12M3 1c0 6 10 6 10 9s-10 3-10 9M13 1c0 6-10 6-10 9s10 3 10 9"/><path d="M5 17h6l-3-3z" fill="currentColor" stroke="none"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  unlock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.7-1.5"/></svg>',
  wand: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 20 16 8M16 8l2-2"/><path d="M19 3v2M18 4h2M20 9v1.5M19.25 9.75h1.5M13 3.5V5M12.25 4.25h1.5"/></svg>',
  key: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M11 12 20 3M17 6l2 2M15 8l2 2"/></svg>',
  star: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 2l1.8 7.2L21 12l-7.2 1.8L12 22l-1.8-8.2L3 12l7.2-2.8z"/></svg>'
};

// ---------- 테마 팝업 창 ----------
// showModal({ title, body: "글" 또는 노드, buttons: [{ label, primary, onClick }] })
function showModal(opts) {
  closeModal();
  const box = el("div", { class: "modal-box parchment", role: "dialog", "aria-modal": "true", "aria-labelledby": "modal-title" });
  if (opts.eyebrow) box.appendChild(el("p", { class: "modal-eyebrow", text: opts.eyebrow }));
  box.appendChild(el("h2", { id: "modal-title", class: "modal-title", text: opts.title || "" }));
  if (opts.body) {
    box.appendChild(typeof opts.body === "string" ? el("p", { class: "modal-text", text: opts.body }) : opts.body);
  }
  const row = el("div", { class: "modal-buttons" });
  (opts.buttons || [{ label: "확인", primary: true }]).forEach(function (b) {
    row.appendChild(el("button", {
      type: "button",
      class: "btn " + (b.primary ? "btn-wine" : "btn-ghost-ink"),
      text: b.label,
      onclick: function () {
        if (b.keepOpen !== true) closeModal();
        if (b.onClick) b.onClick();
      }
    }));
  });
  box.appendChild(row);
  const overlay = el("div", { class: "modal-overlay", id: "modal-overlay" }, [box]);
  document.body.appendChild(overlay);
  const first = row.querySelector("button");
  if (first) first.focus();
}

function closeModal() {
  const old = document.getElementById("modal-overlay");
  if (old) old.remove();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

// 데모 모드 안내 띠
function showDemoBanner() {
  if (!DEMO_MODE) return;
  document.body.prepend(el("div", { class: "demo-banner", text: "데모 모드 · Supabase 정보를 넣기 전이라 결과가 이 브라우저에만 저장돼요" }));
}

if (typeof QUESTIONS !== "undefined" && QUESTIONS.length !== 12) {
  console.warn("문제 수가 12개가 아닙니다: " + QUESTIONS.length + "개");
}
