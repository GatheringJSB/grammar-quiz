// 교사 대시보드 로직
const $ = (id) => document.getElementById(id);
let rows = [];
let chart = null;

// 반 = 학번 앞 3자리 (예: 30101 → 301). 자릿수 규칙이 다르면 이 함수를 고치세요.
const classOf = (id) => id.slice(0, Math.max(1, id.length - 2));

(async function init() {
  const { data } = await sb.auth.getSession();
  if (!data.session) { location.replace("index.html"); return; }
  await load();
  // 새 제출·삭제가 생기면 즉시 반영
  sb.channel("submissions-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "submissions" }, load)
    .subscribe();
})();

async function load() {
  const { data, error } = await sb.from("submissions").select("*").order("student_id");
  if (error) { alert("결과를 불러오지 못했습니다: " + error.message); return; }
  rows = data;
  render();
}

function render() {
  const n = rows.length;
  $("count").textContent = n;
  $("avg").textContent = n ? (rows.reduce((s, r) => s + r.score, 0) / n).toFixed(1) + " / " + QUESTIONS.length : "-";
  renderClassFilter();
  renderChart();
  renderDist();
  renderTable();
}

function renderClassFilter() {
  const sel = $("cls"), cur = sel.value;
  const classes = [...new Set(rows.map(r => classOf(r.student_id)))].sort();
  sel.innerHTML = '<option value="">전체</option>' + classes.map(c => `<option value="${c}">${c}반</option>`).join("");
  sel.value = classes.includes(cur) ? cur : "";
}

// 문항별 오답률 (%)
function wrongRates() {
  return QUESTIONS.map((_, i) => {
    if (!rows.length) return 0;
    const wrong = rows.filter(r => !(r.correct && r.correct[i])).length;
    return Math.round((wrong / rows.length) * 1000) / 10;
  });
}

function renderChart() {
  const rates = wrongRates();
  let order = QUESTIONS.map((_, i) => i);
  if ($("sortWrong").checked) order.sort((a, b) => rates[b] - rates[a]);
  const data = {
    labels: order.map(i => (i + 1) + "번"),
    datasets: [{ label: "오답률(%)", data: order.map(i => rates[i]), backgroundColor: "#f87171" }]
  };
  if (chart) { chart.data = data; chart.update(); return; }
  chart = new Chart($("chart"), {
    type: "bar", data,
    options: { scales: { y: { min: 0, max: 100 } } }
  });
}
$("sortWrong").onchange = renderChart;

// 객관식 문항별 보기 선택 분포
function renderDist() {
  const box = $("dist");
  box.innerHTML = "<h2 style='margin-top:20px'>객관식 보기 분포</h2>";
  QUESTIONS.forEach((q, i) => {
    if (q.type !== "multiple") return;
    const counts = q.options.map(() => 0);
    let blank = 0;
    rows.forEach(r => {
      const a = r.answers ? r.answers[i] : null;
      if (a === null || a === undefined) blank++; else counts[a]++;
    });
    const d = document.createElement("details");
    const s = document.createElement("summary");
    s.textContent = (i + 1) + "번 (정답: " + q.options[q.answer] + ")";
    d.appendChild(s);
    q.options.forEach((opt, k) => {
      const pct = rows.length ? (counts[k] / rows.length) * 100 : 0;
      const div = document.createElement("div");
      div.className = "dist";
      div.innerHTML = "<span class='bar' style='width:" + pct * 2 + "px'></span> ";
      div.append(opt + (k === q.answer ? " ✔" : "") + " – " + counts[k] + "명 (" + pct.toFixed(0) + "%)");
      d.appendChild(div);
    });
    const b = document.createElement("div"); b.className = "dist"; b.textContent = "미응답 – " + blank + "명";
    d.appendChild(b);
    box.appendChild(d);
  });
}

function fmtDuration(s) { return Math.floor(s / 60) + "분 " + (s % 60) + "초"; }
function fmtTime(t) { return new Date(t).toLocaleString("ko-KR"); }

function filtered() {
  const c = $("cls").value;
  return rows.filter(r => !c || classOf(r.student_id) === c);
}

function renderTable() {
  const t = $("table");
  t.innerHTML = "";
  const head = "<tr><th>학번</th><th>이름</th><th>점수</th><th>소요 시간</th><th>제출 시각</th>" +
    QUESTIONS.map((_, i) => "<th>" + (i + 1) + "</th>").join("") + "</tr>";
  t.insertAdjacentHTML("beforeend", head);
  filtered().forEach(r => {
    const tr = document.createElement("tr");
    [r.student_id, r.name, r.score, fmtDuration(r.duration_seconds), fmtTime(r.submitted_at)].forEach(v => {
      const td = document.createElement("td"); td.textContent = v; tr.appendChild(td);
    });
    QUESTIONS.forEach((_, i) => {
      const ok = r.correct && r.correct[i];
      const td = document.createElement("td");
      td.className = ok ? "o" : "x"; td.textContent = ok ? "O" : "X";
      tr.appendChild(td);
    });
    t.appendChild(tr);
  });
}
$("cls").onchange = renderTable;

// CSV 내보내기 (엑셀 한글 깨짐 방지를 위해 UTF-8 BOM 포함)
$("csv").onclick = () => {
  const esc = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const header = ["학번", "이름", "점수", "소요시간(초)", "제출시각", ...QUESTIONS.map((_, i) => (i + 1) + "번")];
  const lines = [header.map(esc).join(",")];
  filtered().forEach(r => {
    lines.push([r.student_id, r.name, r.score, r.duration_seconds, fmtTime(r.submitted_at),
      ...QUESTIONS.map((_, i) => (r.correct && r.correct[i] ? "O" : "X"))].map(esc).join(","));
  });
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "quiz-results.csv";
  a.click();
  URL.revokeObjectURL(a.href);
};

// 전체 결과 초기화 (확인 2번)
$("reset").onclick = async () => {
  if (!confirm("모든 제출 결과를 삭제합니다. 계속할까요?")) return;
  if (!confirm("정말 삭제할까요? 되돌릴 수 없습니다.")) return;
  const { error } = await sb.from("submissions").delete().neq("student_id", "");
  if (error) { alert("삭제 실패: " + error.message); return; }
  await load();
};

$("logout").onclick = async () => { await sb.auth.signOut(); location.href = "index.html"; };
