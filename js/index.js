// =============================================
// 시작 화면: 학번·이름 입력, 관리자 로그인
// =============================================
(function () {
  showDemoBanner();
  document.getElementById("brand-mark").innerHTML = ICONS.star;
  document.getElementById("seal").innerHTML = ICONS.wand;

  const minutes = Math.round(S.TIME_LIMIT_SECONDS / 60);
  document.getElementById("quiz-title").textContent = S.TITLE;
  document.getElementById("quiz-subtitle").textContent = S.SUBTITLE;
  document.getElementById("time-text").textContent = "단 " + minutes + "분";
  document.getElementById("limit-chip").textContent = "제한 " + minutes + "분";
  document.getElementById("lock-chip").textContent = "자물쇠 " + QUESTIONS.length + "개";

  const form = document.getElementById("start-form");
  const idInput = document.getElementById("student-id");
  const nameInput = document.getElementById("student-name");
  const btn = document.getElementById("enter-btn");
  const err = document.getElementById("form-error");

  // 학번은 숫자만
  idInput.addEventListener("input", function () {
    idInput.value = idInput.value.replace(/\D/g, "").slice(0, S.STUDENT_ID_LENGTH);
    check();
  });
  nameInput.addEventListener("input", check);

  function check() {
    const okId = idInput.value.length === S.STUDENT_ID_LENGTH;
    const okName = nameInput.value.trim().length > 0;
    btn.disabled = !(okId && okName);
    if (!idInput.value && !nameInput.value) err.textContent = "";
    else if (idInput.value && !okId) err.textContent = "학번은 숫자 " + S.STUDENT_ID_LENGTH + "자리로 적어 주세요.";
    else if (!okName) err.textContent = "이름을 적어 주세요.";
    else err.textContent = "";
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    const studentId = idInput.value;
    const name = nameInput.value.trim();
    btn.disabled = true;
    btn.textContent = "명부 확인 중…";
    try {
      if (Store.get("quiz_submitted_" + studentId) || await apiHasSubmitted(studentId)) {
        err.textContent = "이미 제출했습니다. 한 번만 도전할 수 있어요.";
        return;
      }
      // 같은 학번으로 풀던 기록이 있으면 이어서 풀기 (시간은 계속 흐름)
      const saved = Store.get("quiz_session");
      if (!(saved && saved.studentId === studentId)) {
        Store.set("quiz_session", {
          studentId: studentId,
          name: name,
          startTime: Date.now(),
          answers: QUESTIONS.map(function () { return null; }),
          scramble: {},
          seenRooms: [],
          current: 0
        });
      }
      location.href = "quiz.html";
    } catch (ex) {
      console.error(ex);
      err.textContent = "명부를 확인하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.";
    } finally {
      btn.textContent = "마법학교 입장";
      btn.disabled = false;
    }
  });

  // ---------- 관리자 로그인 ----------
  document.getElementById("admin-open").addEventListener("click", function () {
    const body = el("div", { style: "display:flex;flex-direction:column;gap:12px" }, [
      el("div", { class: "field" }, [
        el("label", { for: "admin-email", text: "이메일" }),
        el("input", { class: "ink-input", id: "admin-email", type: "email", autocomplete: "username" })
      ]),
      el("div", { class: "field" }, [
        el("label", { for: "admin-pw", text: "비밀번호" }),
        el("input", { class: "ink-input", id: "admin-pw", type: "password", autocomplete: "current-password" })
      ]),
      el("p", { class: "form-error", id: "admin-err", role: "alert" }),
      DEMO_MODE ? el("p", { class: "hint", style: "text-align:center;margin:0", text: "데모 모드에서는 아무 값이나 넣어도 들어갈 수 있어요." }) : null
    ]);
    showModal({
      eyebrow: "PROFESSORS ONLY",
      title: "교수 전용 입구",
      body: body,
      buttons: [
        { label: "닫기" },
        { label: "들어가기", primary: true, keepOpen: true, onClick: adminLogin }
      ]
    });
    document.getElementById("admin-email").focus();
    document.getElementById("admin-pw").addEventListener("keydown", function (e) {
      if (e.key === "Enter") adminLogin();
    });
  });

  async function adminLogin() {
    const email = document.getElementById("admin-email").value.trim();
    const pw = document.getElementById("admin-pw").value;
    const msg = document.getElementById("admin-err");
    if (DEMO_MODE) {
      Store.set("demo_admin", true);
      location.href = "admin.html";
      return;
    }
    if (!email || !pw) { msg.textContent = "이메일과 비밀번호를 모두 입력해 주세요."; return; }
    msg.textContent = "확인 중…";
    const res = await sb.auth.signInWithPassword({ email: email, password: pw });
    if (res.error) {
      msg.textContent = "로그인하지 못했어요. 이메일과 비밀번호를 확인해 주세요.";
      return;
    }
    location.href = "admin.html";
  }
})();
