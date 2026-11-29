// 결과 화면: 제출 직후 localStorage에 저장된 결과를 보여 줍니다.
const result = JSON.parse(localStorage.getItem("quizResult") || "null");
if (!result) location.replace("index.html");

document.getElementById("who").textContent = result.student_id + " " + result.name;
document.getElementById("score").textContent = result.score + " / " + QUESTIONS.length;
document.getElementById("count").textContent = "맞힌 문제: " + result.score + "개";

function toSentence(words) {
  const s = words.join(" ");
  return s.charAt(0).toUpperCase() + s.slice(1) + ".";
}

function answerText(q, a) {
  if (a === null || a === undefined || a === "") return "(미응답)";
  return q.type === "multiple" ? q.options[a] : a;
}

QUESTIONS.forEach((q, i) => {
  const ok = result.correct[i];
  const card = document.createElement("div");
  card.className = "card item " + (ok ? "ok" : "ng");

  const head = document.createElement("h2");
  head.innerHTML = (i + 1) + "번 <span class='" + (ok ? "mark-o'>O" : "mark-x'>X") + "</span>";

  const qt = document.createElement("div");
  qt.className = "question";
  qt.textContent = q.question;

  const mine = document.createElement("div");
  mine.textContent = "내 답: " + answerText(q, result.answers[i]);

  const correct = document.createElement("div");
  correct.textContent = "정답: " + (q.type === "multiple" ? q.options[q.answer]
    : q.type === "scramble" ? toSentence(q.answer[0]) : q.answer[0]) +
    (q.type !== "multiple" && q.answer.length > 1 ? " (그 외 인정: " + q.answer.slice(1).map(a => q.type === "scramble" ? toSentence(a) : a).join(" / ") + ")" : "");

  const exp = document.createElement("div");
  exp.className = "explain";
  exp.textContent = "풀이: " + q.explanation;

  card.append(head, qt, mine, correct, exp);
  document.getElementById("items").appendChild(card);
});
