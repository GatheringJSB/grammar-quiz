// =============================================
// 퀴즈 화면: 문제 풀기, 타이머, 답안 확인, 제출
// =============================================
(function () {
  const session = Store.get("quiz_session");
  if (!session) { location.replace("index.html"); return; }
  if (Store.get("quiz_submitted_" + session.studentId)) { location.replace("result.html"); return; }

  showDemoBanner();
  document.getElementById("brand-mark").innerHTML = ICONS.star;
  document.getElementById("timer-icon").innerHTML = ICONS.hourglass;
  document.getElementById("student-label").textContent = session.studentId + " · " + session.name;

  const Q = QUESTIONS;
  const N = Q.length;
  if (!Array.isArray(session.answers) || session.answers.length !== N) {
    session.answers = Q.map(function () { return null; });
  }
  session.scramble = session.scramble || {};
  session.seenRooms = session.seenRooms || [];

  let current = Math.min(Math.max(session.current || 0, 0), N - 1);
  let mode = "question";          // "question" 또는 "review"
  let returnToReview = false;     // 답안 확인 화면에서 문제로 왔는지
  let submitting = false;
  let lastDragEnd = 0;
  let sortables = [];

  const stage = document.getElementById("stage");
  const mapEl = document.getElementById("map");

  function save() {
    session.current = current;
    Store.set("quiz_session", session);
  }

  // ---------- 타이머 ----------
  function remaining() {
    return S.TIME_LIMIT_SECONDS - Math.floor((Date.now() - session.startTime) / 1000);
  }
  const timerBox = document.getElementById("timer");
  const timerTime = document.getElementById("timer-time");
  const timerWarn = document.getElementById("timer-warning");
  function tick() {
    const left = remaining();
    timerTime.textContent = formatTime(left);
    timerBox.setAttribute("aria-label", "남은 시간 " + formatTime(left));
    const danger = left <= S.WARNING_SECONDS;
    timerBox.classList.toggle("danger", danger);
    timerWarn.classList.toggle("hidden", !danger || left <= 0);
    if (left <= 0 && !submitting) {
      submit(true);
    }
  }

  // ---------- 진행 지도 (방 4개 × 자물쇠) ----------
  function renderMap() {
    mapEl.innerHTML = "";
    const curRoom = Q[current].room;
    ROOMS.forEach(function (r) {
      const locks = el("div", { class: "locks" });
      Q.forEach(function (q, i) {
        if (q.room !== r.id) return;
        const a = session.answers[i];
        const done = isAnswered(q, a);
        const partial = isPartial(q, a);
        const cls = "lock-btn" + (done ? " done" : partial ? " partial" : "") + (mode === "question" && i === current ? " current" : "");
        locks.appendChild(el("button", {
          type: "button",
          class: cls,
          "aria-label": (i + 1) + "번 " + (done ? "주문 입력됨" : partial ? "미완성" : "미입력"),
          html: done ? ICONS.unlock : ICONS.lock,
          onclick: function () { goTo(i); }
        }));
      });
      mapEl.appendChild(el("div", { class: "room" + (mode === "question" && r.id === curRoom ? " active" : "") }, [
        el("div", { class: "room-top" }, [
          el("span", { class: "room-name", text: r.name }),
          el("span", { class: "room-short", text: "방 " + r.id }),
          el("span", { class: "room-no", text: "ROOM " + pad2(r.id) })
        ]),
        locks
      ]));
    });
  }

  function goTo(i) {
    mode = "question";
    current = i;
    render();
  }

  // ---------- 방 이야기 팝업 ----------
  function maybeShowStory() {
    const r = roomOf(Q[current]);
    if (session.seenRooms.indexOf(r.id) !== -1) return;
    session.seenRooms.push(r.id);
    save();
    showModal({
      eyebrow: "ROOM " + pad2(r.id),
      title: r.name,
      body: r.story,
      buttons: [{ label: "계속", primary: true }]
    });
  }

  // ---------- 문제 화면 ----------
  function render() {
    sortables.forEach(function (s) { try { s.destroy(); } catch (e) {} });
    sortables = [];
    if (mode === "review") renderReview(); else renderQuestion();
    renderMap();
    save();
  }

  function setAnswer(value, rerender) {
    session.answers[current] = value;
    save();
    if (rerender) render(); else renderMap();
  }

  function renderQuestion() {
    const q = Q[current];
    const r = roomOf(q);
    const a = session.answers[current];
    stage.innerHTML = "";

    // 문제 문장 나누기: 첫 덩어리 = 지시문, 나머지 = 문제 문장
    const parts = String(q.question).split("\n\n");
    const instruction = parts[0];
    const body = parts.slice(1).join("\n\n");

    stage.appendChild(el("div", { class: "question-head" }, [
      el("span", { class: "tag", text: "ROOM " + pad2(r.id) + " · " + r.name }),
      el("span", { class: "q-count" }, ["QUESTION ", el("strong", { text: pad2(current + 1) }), " / " + N])
    ]));

    // 방 1의 보기 문장(❶ ❷)은 카드 안에 따로 보여 줌
    const instrText = instruction;
    let examples = null;
    if (Array.isArray(q.examples) && q.examples.length) {
      examples = el("div", { class: "examples" }, q.examples.map(function (ex, k) {
        return el("div", { text: ["❶", "❷", "❸", "❹"][k] + " " + ex });
      }));
    }
    stage.appendChild(el("p", { class: "instruction", text: instrText }));

    const card = el("section", { class: "parchment q-card" });
    card.appendChild(el("p", { class: "q-label", text: labelFor(q) }));
    if (examples) card.appendChild(examples);

    if (q.type === "correction") {
      card.appendChild(el("p", { class: "cursed", text: body }));
    } else if (body) {
      const isKorean = /[가-힣]/.test(body.replace(/\[[^\]]*\]/g, ""));
      const p = el("p", { class: "q-text" + (isKorean ? " ko" : "") });
      p.appendChild(textWithMarks(body));
      card.appendChild(p);
    }

    if (q.type === "multiple") renderMultiple(q, a, card);
    else if (q.type === "correction") renderCorrection(q, a, card);
    else if (q.type === "scramble") renderScramble(q, card);
    else renderShort(q, a, card);

    stage.appendChild(card);

    // 아래 버튼
    const isLast = current === N - 1;
    const center = el("div", { class: "center" }, [
      returnToReview
        ? el("button", { type: "button", class: "btn btn-gold", text: "답안 확인으로 돌아가기", onclick: openReview })
        : el("button", { type: "button", class: "btn btn-ghost", text: "답안 확인하기", onclick: openReview })
    ]);
    stage.appendChild(el("div", { class: "bottom-row" }, [
      el("button", { type: "button", class: "btn btn-ghost", text: "← 뒤로", disabled: current === 0, onclick: function () { goTo(current - 1); } }),
      center,
      el("button", { type: "button", class: "btn btn-gold", text: isLast ? "답안 확인 →" : "다음으로 →", onclick: function () {
        if (isLast) openReview(); else goTo(current + 1);
      } })
    ]));

    maybeShowStory();
  }

  function labelFor(q) {
    if (q.type === "multiple" && q.options.length === 2 && q.options[0] === "A") return "CHOOSE THE CORRECT DOOR · 알맞은 문을 고르세요";
    if (q.type === "multiple") return "COMPLETE THE PASSWORD · 암호를 완성하세요";
    if (q.type === "correction") return "BREAK THE CURSE · 저주를 풀어라";
    if (q.type === "scramble") return "REBUILD THE SPELL · 주문을 맞춰라";
    return "WRITE YOUR ANSWER";
  }

  // 객관식: A/B면 문, 그 밖에는 주문 카드
  function renderMultiple(q, a, card) {
    const isDoor = q.options.length === 2 && q.options[0] === "A" && q.options[1] === "B";
    const wrap = el("div", { class: isDoor ? "choices" : "spell-cards", role: "group", "aria-label": "보기" });
    q.options.forEach(function (opt, i) {
      const pressed = a === i;
      let btn;
      if (isDoor) {
        btn = el("button", { type: "button", class: "door", "aria-pressed": pressed ? "true" : "false", onclick: function () { setAnswer(i, true); } }, [
          el("span", { class: "letter-big", text: opt }),
          el("span", { class: "door-name", text: pressed ? "주문 입력됨" : (i === 0 ? "첫 번째 문" : "두 번째 문") })
        ]);
      } else {
        btn = el("button", { type: "button", class: "spell", "aria-pressed": pressed ? "true" : "false", onclick: function () { setAnswer(i, true); } }, [
          el("span", { text: opt }),
          pressed ? el("small", { text: "주문 입력됨" }) : null
        ]);
      }
      wrap.appendChild(btn);
    });
    card.appendChild(wrap);
  }

  // 틀린 단어 → 고친 단어
  function renderCorrection(q, a, card) {
    const val = a || { wrong: "", fix: "" };
    const common = { class: "ink-input", autocapitalize: "off", autocomplete: "off", autocorrect: "off", spellcheck: "false" };
    const wrongIn = el("input", Object.assign({ id: "c-wrong", placeholder: "틀린 단어" }, common));
    const fixIn = el("input", Object.assign({ id: "c-fix", placeholder: "고친 단어" }, common));
    wrongIn.value = val.wrong || "";
    fixIn.value = val.fix || "";
    function update() { setAnswer({ wrong: wrongIn.value, fix: fixIn.value }, false); }
    wrongIn.addEventListener("input", update);
    fixIn.addEventListener("input", update);
    card.appendChild(el("p", { class: "answer-label", text: "틀린 단어와 고친 단어를 각각 쓰세요" }));
    card.appendChild(el("div", { class: "correction-row" }, [
      el("div", { class: "field" }, [el("label", { for: "c-wrong", text: "틀린 단어" }), wrongIn]),
      el("span", { class: "arrow", "aria-hidden": "true", text: "→" }),
      el("div", { class: "field" }, [el("label", { for: "c-fix", text: "고친 단어" }), fixIn])
    ]));
    card.appendChild(el("p", { class: "hint", text: "두 칸을 모두 채워야 주문이 입력됩니다." }));
  }

  // 단답형 (지금 문제에는 없지만 나중을 위해 남겨 둠)
  function renderShort(q, a, card) {
    const input = el("input", { class: "ink-input short-input", id: "s-ans", autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "답을 쓰세요" });
    input.value = a || "";
    input.addEventListener("input", function () { setAnswer(input.value, false); });
    card.appendChild(el("p", { class: "answer-label", text: "답 쓰기" }));
    card.appendChild(input);
  }

  // 단어 배열: 끌어 놓기 + 누르기
  function renderScramble(q, card) {
    let st = session.scramble[current];
    if (!st || !Array.isArray(st.pool) || !Array.isArray(st.placed) || st.pool.length + st.placed.length !== q.words.length) {
      st = { pool: shuffle(q.words.map(function (_, i) { return i; })), placed: [] };
      session.scramble[current] = st;
    }
    function syncAnswer() {
      session.answers[current] = st.placed.length ? st.placed.map(function (i) { return q.words[i]; }) : null;
      save();
    }
    function piece(i) {
      return el("button", { type: "button", class: "piece", "data-i": String(i), text: q.words[i], onclick: function () {
        if (Date.now() - lastDragEnd < 350) return; // 끌기 직후 눌림 무시
        const inPlaced = st.placed.indexOf(i);
        if (inPlaced !== -1) { st.placed.splice(inPlaced, 1); st.pool.push(i); }
        else { st.pool.splice(st.pool.indexOf(i), 1); st.placed.push(i); }
        syncAnswer();
        render();
      } });
    }
    const zone = el("div", { class: "drop-zone", id: "zone", "aria-label": "주문 완성 칸" });
    st.placed.forEach(function (i) { zone.appendChild(piece(i)); });
    const pool = el("div", { class: "pool", id: "pool", "aria-label": "흩어진 조각" });
    st.pool.forEach(function (i) { pool.appendChild(piece(i)); });
    const preview = el("p", { class: "preview", text: st.placed.length ? wordsToSentence(st.placed.map(function (i) { return q.words[i]; })) : "" });

    card.appendChild(el("p", { class: "answer-label", text: "조각을 끌어 놓거나 눌러서 옮기세요" }));
    card.appendChild(el("div", { class: "zone-label" }, [
      el("span", { text: "주문 완성 칸" }),
      el("button", { type: "button", class: "link-btn", style: "color:#7a5a2e", text: "다시 하기", onclick: function () {
        st.pool = st.pool.concat(st.placed); st.placed = [];
        syncAnswer(); render();
      } })
    ]));
    card.appendChild(zone);
    card.appendChild(preview);
    card.appendChild(pool);

    if (window.Sortable) {
      const opts = {
        group: "spell-" + current,
        animation: 150,
        ghostClass: "sortable-ghost",
        chosenClass: "sortable-chosen",
        onEnd: function () {
          lastDragEnd = Date.now();
          st.placed = Array.prototype.map.call(zone.querySelectorAll(".piece"), function (n) { return Number(n.dataset.i); });
          st.pool = Array.prototype.map.call(pool.querySelectorAll(".piece"), function (n) { return Number(n.dataset.i); });
          syncAnswer();
          setTimeout(render, 0);
        }
      };
      sortables.push(Sortable.create(zone, opts));
      sortables.push(Sortable.create(pool, opts));
    }
  }

  // ---------- 답안 확인 화면 ----------
  function openReview() {
    mode = "review";
    returnToReview = true;
    render();
    window.scrollTo(0, 0);
  }

  function renderReview() {
    stage.innerHTML = "";
    stage.appendChild(el("div", { class: "question-head" }, [
      el("span", { class: "tag", text: "THE CASTLE MAP · 답안 확인" }),
      el("span", { class: "q-count", text: "번호를 누르면 그 문제로 돌아가요" })
    ]));
    let missing = 0;
    const list = el("div", { class: "parchment review-card", style: "margin-top:16px" });
    Q.forEach(function (q, i) {
      const a = session.answers[i];
      const done = isAnswered(q, a);
      const partial = isPartial(q, a);
      if (!done) missing++;
      const ansText = done ? formatAnswer(q, a) : partial ? "미완성 · " + formatAnswer(q, a) : "주문 미입력";
      list.appendChild(el("button", { type: "button", class: "review-row" + (done ? "" : " missing"), onclick: function () { goTo(i); } }, [
        el("span", { class: "no", text: pad2(i + 1) }),
        el("span", { class: "rm", text: "방 " + q.room }),
        el("span", { class: "ans", text: ansText }),
        el("span", { class: "go", text: "고치기 →" })
      ]));
    });
    stage.appendChild(list);
    if (missing) {
      stage.appendChild(el("p", { class: "instruction", style: "color:#ff9aa0;margin-bottom:0", text: "아직 " + missing + "문제가 남았어요." }));
    }
    stage.appendChild(el("button", { type: "button", class: "btn btn-wine submit-big", html: ICONS.wand + "<span>탈출 주문 외치기</span>", onclick: function () {
      showModal({
        eyebrow: "FINAL SPELL",
        title: "최종 제출",
        body: (missing ? missing + "문제가 남았습니다.\n" : "") + "제출 후에는 답을 바꿀 수 없습니다. 제출할까요?",
        buttons: [{ label: "더 살펴보기" }, { label: "제출하기", primary: true, onClick: function () { submit(false); } }]
      });
    } }));
  }

  // ---------- 제출 ----------
  async function submit(auto) {
    if (submitting) return;
    submitting = true;
    clearInterval(timerId);
    const answers = session.answers.map(function (a, i) {
      const q = Q[i];
      if (a === undefined) return null;
      if (q.type === "correction" && a) return { wrong: (a.wrong || "").trim(), fix: (a.fix || "").trim() };
      if (q.type === "short" && typeof a === "string") return a.trim();
      return a;
    });
    const correct = Q.map(function (q, i) { return gradeQuestion(q, answers[i]); });
    const score = correct.filter(Boolean).length;
    const record = {
      student_id: session.studentId,
      name: session.name,
      answers: answers,
      correct: correct,
      score: score,
      duration_seconds: Math.min(S.TIME_LIMIT_SECONDS, Math.round((Date.now() - session.startTime) / 1000))
    };
    Store.set("quiz_pending", record);
    if (auto) {
      showModal({ eyebrow: "TIME'S UP", title: "시간이 다 됐다!", body: "주문을 자동으로 외치는 중…", buttons: [] });
    }
    try {
      await apiSubmit(record);
      Store.set("quiz_last_result", record);
      Store.set("quiz_submitted_" + session.studentId, true);
      Store.del("quiz_pending");
      Store.del("quiz_session");
      location.replace("result.html");
    } catch (ex) {
      console.error(ex);
      showModal({
        eyebrow: "SPELL FAILED",
        title: "제출하지 못했어요",
        body: "인터넷 연결을 확인한 뒤 다시 제출해 주세요.\n답안은 이 기기에 안전하게 보관되어 있어요.",
        buttons: [{ label: "다시 제출", primary: true, onClick: function () { submitting = false; submit(false); } }]
      });
    }
  }

  // 시작
  const timerId = setInterval(tick, 250);
  tick();
  if (!submitting) render();
})();
