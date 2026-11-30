// =============================================
// ⚙️ 선생님이 바꿀 수 있는 설정
// =============================================
window.QUIZ_SETTINGS = {
  // 퀴즈 제목 (시작 화면에 표시)
  TITLE: "마법학교 문법 방탈출",
  SUBTITLE: "접속사 whether / if",

  // 제한 시간(초). 6분 = 360초
  TIME_LIMIT_SECONDS: 360,

  // 남은 시간이 이 값(초) 이하가 되면 타이머가 붉게 바뀜
  WARNING_SECONDS: 60,

  // 학번 자릿수 (예: 30101 → 5자리)
  STUDENT_ID_LENGTH: 5,

  // 대시보드 반별 필터에 쓰는 학번 앞자리 수 (예: 30101 → "301" = 3학년 1반)
  CLASS_KEY_LENGTH: 3,

  // 점수별 엔딩 (위에서부터 차례로 확인)
  ENDINGS: [
    { min: 10, label: "ESCAPED", title: "탈출 성공!", text: "무사히 기숙사로 돌아왔다." },
    { min: 6,  label: "A NARROW ESCAPE", title: "아슬아슬 탈출!", text: "관리인의 손전등을 간신히 피했다." },
    { min: 0,  label: "CAUGHT", title: "들켰다!", text: "관리인에게 붙잡혀 벌점을 받았다. 다시 도전해 보자." }
  ]
};
