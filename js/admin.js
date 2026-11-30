// =============================================
// 교사 대시보드: 실시간 결과, 문항별 오답률, CSV, 초기화
// =============================================
(async function () {
  showDemoBanner();
  document.getElementById("brand-mark").innerHTML = ICONS.key;

  // ---------- 로그인 확인 ----------
  if (DEMO_MODE) {
    if (!Store.get("demo_admin")) { location.replace("index.html"); return; }
  } else {
    const res = await sb.auth.getSession();
    if (!res.data || !res.data.session) { location.replace("index.html"); return; }
  }
  document.getElementById("admin").classList.remove("hidden");

  document.getElementById("logout").addEventListener("click", async function () {
    if (DEMO_MODE) Store.del("demo_admin"); else await sb.auth.signOut();
    location.replace("index.html");
  });

  const escapeMin = S.ENDINGS[0].min;
  document.querySelector("#stat-escape").previousElementSibling.textContent = "탈출 성공 (" + escapeMin + "점 이상)";

  let rows = [];
  let chart = null;
  const classSel = document.getElementById("class-filter");
  const sortSel = document.getElementById("sort-mode");
  classSel.addEventListener("change", draw);
  sortSel.addEventListener("change", draw);

  async function load() {
    try {
      rows = await apiFetchAll();
      document.getElementById("live").textContent = "실시간 연결됨 · " + new Date().toLocaleTimeString("ko-KR");
    } catch (ex) {
      console.error(ex);
      document.getElementById("live").textContent = "불러오기 실패 · 새로고침해 주세요";
    }
    fillClassOptions();
    draw();
  }

  function classKey(id) { return String(id).slice(0, S.CLASS_KEY_LENGTH); }

  function fillClassOptions() {
    const keep = classSel.value;
    const keys = Array.from(new Set(rows.map(function (r) { return classKey(r.student_id); }))).sort();
    classSel.innerHTML = "";
    classSel.appendChild(el("option", { value: "", text: "전체" }));
    keys.forEach(function (k) { classSel.appendChild(el("option", { value: k, text: k })); });
    if (keys.indexOf(keep) !== -1) classSel.value = keep;
  }

  function filtered() {
    const k = classSel.value;
    return rows
      .filter(function (r) { return !k || classKey(r.student_id) === k; })
      .sort(function (a, b) { return String(a.student_id).localeCompare(String(b.student_id)); });
  }

  // 문항별 통계
  function questionStats(list) {
    return QUESTIONS.map(function (q, i) {
      let wrong = 0;
      const dist = {};
      list.forEach(function (r) {
        const ok = r.correct && r.correct[i];
        if (!ok) wrong++;
        const a = r.answers ? r.answers[i] : null;
        const key = isAnswered(q, a) ? formatAnswer(q, a) : "미입력";
        dist[key] = (dist[key] || 0) + 1;
      });
      const rate = list.length ? Math.round((wrong / list.length) * 100) : 0;
      return { no: i + 1, q: q, wrong: wrong, total: list.length, rate: rate, dist: dist };
    });
  }

  function draw() {
    const list = filtered();
    // 요약
    document.getElementById("stat-count").textContent = list.length;
    const avg = list.length ? (list.reduce(function (s, r) { return s + (r.score || 0); }, 0) / list.length) : null;
    document.getElementById("stat-avg").textContent = avg === null ? "-" : avg.toFixed(1);
    document.getElementById("stat-escape").textContent = list.filter(function (r) { return r.score >= escapeMin; }).length;

    // 문항별
    let stats = questionStats(list);
    if (sortSel.value === "rate") stats = stats.slice().sort(function (a, b) { return b.rate - a.rate || a.no - b.no; });

    const qBody = document.getElementById("q-table");
    qBody.innerHTML = "";
    if (!list.length) {
      qBody.appendChild(el("tr", null, [el("td", { colspan: "5", class: "empty", text: "아직 제출한 학생이 없어요." })]));
    }
    if (list.length) stats.forEach(function (s) {
      const distText = Object.keys(s.dist)
        .sort(function (a, b) { return s.dist[b] - s.dist[a]; })
        .slice(0, 5)
        .map(function (k) { return k + " (" + s.dist[k] + ")"; })
        .join(" · ");
      qBody.appendChild(el("tr", null, [
        el("td", { text: s.no + "번" }),
        el("td", { text: roomOf(s.q).name }),
        el("td", null, [el("div", { class: "bar-cell" }, [
          el("div", { class: "bar", style: "width:" + Math.max(2, s.rate) + "px" }),
          el("span", { text: s.rate + "%" })
        ])]),
        el("td", { text: s.wrong + " / " + s.total }),
        el("td", { class: "dist", text: distText })
      ]));
    });

    // 그래프
    if (window.Chart) {
      const labels = stats.map(function (s) { return s.no + "번"; });
      const data = stats.map(function (s) { return s.rate; });
      const colors = stats.map(function (s) { return s.rate >= 50 ? "#8a2a38" : "#b8902e"; });
      if (!chart) {
        chart = new Chart(document.getElementById("chart"), {
          type: "bar",
          data: { labels: labels, datasets: [{ label: "오답률(%)", data: data, backgroundColor: colors, borderRadius: 4 }] },
          options: {
            maintainAspectRatio: false,
            animation: false,
            scales: {
              y: { min: 0, max: 100, ticks: { callback: function (v) { return v + "%"; }, color: "#5c4a2e" }, grid: { color: "#cdb88966" } },
              x: { ticks: { color: "#5c4a2e" }, grid: { display: false } }
            },
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return "오답률 " + c.parsed.y + "%"; } } } }
          }
        });
      } else {
        chart.data.labels = labels;
        chart.data.datasets[0].data = data;
        chart.data.datasets[0].backgroundColor = colors;
        chart.update();
      }
    } else {
      document.querySelector(".chart-box").classList.add("hidden");
    }

    // 학생별 표
    const head = document.getElementById("s-head");
    head.innerHTML = "";
    head.appendChild(el("tr", null, [
      el("th", { text: "학번" }), el("th", { class: "name", text: "이름" }), el("th", { text: "점수" }),
      el("th", { text: "소요 시간" }), el("th", { text: "제출 시각" })
    ].concat(QUESTIONS.map(function (_, i) { return el("th", { text: String(i + 1) }); }))));

    const sBody = document.getElementById("s-table");
    sBody.innerHTML = "";
    if (!list.length) {
      sBody.appendChild(el("tr", null, [el("td", { colspan: String(5 + QUESTIONS.length), class: "empty", text: "아직 제출한 학생이 없어요." })]));
    }
    list.forEach(function (r) {
      sBody.appendChild(el("tr", null, [
        el("td", { text: r.student_id }),
        el("td", { class: "name", text: r.name }),
        el("td", { text: r.score + " / " + QUESTIONS.length }),
        el("td", { text: r.duration_seconds != null ? formatTime(r.duration_seconds) : "-" }),
        el("td", { text: r.submitted_at ? new Date(r.submitted_at).toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" }) : "-" })
      ].concat(QUESTIONS.map(function (q, i) {
        const ok = r.correct && r.correct[i];
        const a = r.answers ? r.answers[i] : null;
        return el("td", { class: ok ? "o" : "x", title: isAnswered(q, a) ? formatAnswer(q, a) : "미입력", text: ok ? "O" : "X" });
      }))));
    });
  }

  // ---------- CSV 내보내기 ----------
  document.getElementById("csv").addEventListener("click", function () {
    const list = filtered();
    const header = ["학번", "이름", "점수", "소요시간(초)", "제출시각"]
      .concat(QUESTIONS.map(function (_, i) { return "Q" + (i + 1) + " 정오"; }))
      .concat(QUESTIONS.map(function (_, i) { return "Q" + (i + 1) + " 학생 답"; }));
    const lines = [header];
    list.forEach(function (r) {
      lines.push([
        r.student_id, r.name, r.score, r.duration_seconds,
        r.submitted_at ? new Date(r.submitted_at).toLocaleString("ko-KR") : ""
      ].concat(QUESTIONS.map(function (_, i) { return r.correct && r.correct[i] ? "O" : "X"; }))
       .concat(QUESTIONS.map(function (q, i) { const a = r.answers ? r.answers[i] : null; return isAnswered(q, a) ? formatAnswer(q, a) : ""; })));
    });
    const csv = lines.map(function (row) {
      return row.map(function (v) {
        const s = String(v == null ? "" : v);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(",");
    }).join("\r\n");
    const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "문법방탈출_결과_" + (classSel.value || "전체") + "_" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });

  // ---------- 전체 초기화 (확인 2번) ----------
  document.getElementById("reset").addEventListener("click", function () {
    showModal({
      eyebrow: "CAUTION",
      title: "전체 결과를 지울까요?",
      body: "모든 반의 제출 결과가 지워집니다.\n먼저 CSV로 내려받아 두는 것을 권해요.",
      buttons: [{ label: "취소" }, { label: "계속", primary: true, onClick: function () {
        showModal({
          eyebrow: "FINAL CHECK",
          title: "정말 지울까요?",
          body: "지운 결과는 되돌릴 수 없습니다.",
          buttons: [{ label: "취소" }, { label: "모두 지우기", primary: true, onClick: async function () {
            try { await apiDeleteAll(); await load(); }
            catch (ex) { console.error(ex); showModal({ title: "지우지 못했어요", body: "잠시 후 다시 시도해 주세요." }); }
          } }]
        });
      } }]
    });
  });

  apiSubscribe(load);
  await load();
  // 실시간 연결이 끊겨도 30초마다 한 번씩 새로 불러옴
  setInterval(load, 30000);
})();
