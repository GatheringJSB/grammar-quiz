// =============================================
// 결과 화면: 엔딩, 점수, 문항별 정답과 해설
// =============================================
(function () {
  document.getElementById("brand-mark").innerHTML = ICONS.star;
  const box = document.getElementById("result");
  const r = Store.get("quiz_last_result");
  if (!r) {
    box.appendChild(el("p", { class: "instruction", style: "text-align:center", text: "아직 제출한 결과가 없어요." }));
    return;
  }
  document.getElementById("student-label").textContent = r.student_id + " · " + r.name;

  const ending = getEnding(r.score);
  const caught = ending === S.ENDINGS[S.ENDINGS.length - 1];
  box.appendChild(el("section", { class: "result-hero" + (caught ? " caught" : "") }, [
    el("span", { class: "icon", html: caught ? ICONS.lock : ICONS.unlock }),
    el("p", { class: "eyebrow", style: "margin-top:12px", text: ending.label }),
    el("h1", { text: ending.title }),
    el("p", { text: ending.text }),
    el("p", { class: "score" }, [String(r.score), el("small", { text: " / " + QUESTIONS.length })])
  ]));

  ROOMS.forEach(function (room) {
    box.appendChild(el("h2", { class: "result-room", text: "ROOM " + pad2(room.id) + " · " + room.name }));
    QUESTIONS.forEach(function (q, i) {
      if (q.room !== room.id) return;
      const ok = !!r.correct[i];
      const a = r.answers[i];
      const parts = String(q.question).split("\n\n");
      const body = parts.slice(1).join("\n\n") || parts[0];
      const isKorean = /[가-힣]/.test(body.replace(/\[[^\]]*\]/g, ""));
      const qtext = el("p", { class: "qtext" + (isKorean ? " ko" : "") });
      qtext.appendChild(textWithMarks(body));
      const mine = isAnswered(q, a) ? formatAnswer(q, a) : (isPartial(q, a) ? "미완성 · " + formatAnswer(q, a) : "미입력");

      box.appendChild(el("article", { class: "parchment result-item" }, [
        el("div", { class: "head" }, [
          el("span", { class: "no", text: pad2(i + 1) }),
          el("span", { class: "state " + (ok ? "ok" : "no"), html: (ok ? ICONS.unlock : ICONS.lock) + "<span>" + (ok ? "열림 · 정답" : "잠김 · 오답") + "</span>" })
        ]),
        q.examples ? el("p", { class: "qtext", style: "font-size:15px;color:#5c4a2e", text: q.examples.map(function (ex, k) { return ["❶", "❷", "❸", "❹"][k] + " " + ex; }).join("\n") }) : null,
        qtext,
        el("div", { class: "answers" }, [
          el("span", { class: "mine" + (ok ? "" : " wrong") }, ["내 답 ", el("strong", { text: mine })]),
          ok ? null : el("span", { class: "right" }, ["정답 ", el("strong", { text: formatCorrect(q) })])
        ]),
        el("div", { class: "explain" }, [
          el("b", { text: "교수님의 해설" }),
          el("p", { text: q.explanation })
        ])
      ]));
    });
  });
})();
