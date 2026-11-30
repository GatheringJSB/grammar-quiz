// =============================================
// 중3 문법 퀴즈 – 접속사 whether, if (12문제)
// 테마: 호그와트 방탈출 (방 4개 × 문제 3개)
// Part 3~6에서 3문제씩 골라 구성
// [ ] 표시는 원래 교재의 밑줄 부분입니다.
// =============================================

// 방(ROOM) 정보 – 3문제씩 4개의 방
const ROOMS = [
  {
    id: 1,
    room: 1,
    name: "움직이는 계단",
    story: "통금까지 남은 시간은 단 6분! 관리인에게 들키기 전에 기숙사로 돌아가야 한다. 첫 번째 관문은 제멋대로 움직이는 계단. 올바른 문을 골라야 길이 열린다."
  },
  {
    id: 2,
    room: 1,
    name: "말하는 초상화",
    story: "복도 끝 초상화가 길을 막고 암호를 묻는다. 알맞은 단어를 골라 암호를 완성하라."
  },
  {
    id: 3,
    room: 1,
    name: "도서관 금지 구역",
    story: "저주에 걸린 책들이 문장을 망가뜨려 놓았다. 틀린 부분을 바로잡아 저주를 풀어라."
  },
  {
    id: 4,
    room: 2,
    name: "필요의 방",
    story: "마지막 문을 여는 주문이 조각나 흩어졌다. 주문 조각을 올바른 순서로 맞춰 탈출하라!"
  }
];

const QUESTIONS = [
  // ---------- Part 3: if의 쓰임 구별 (A / B) ----------
  {
    id: 1,
    room: 1,
    type: "multiple",
    question: "두 개의 문 중 하나를 고르시오. [ ] 안의 if가 ❶과 같은 뜻이면 A문, ❷와 같은 뜻이면 B문입니다.\n\nCould you tell me [if] you will participate in the show?",
    examples: ["We wonder if the rumor is true or not.", "Let's see a movie if you are free."], // ❶, ❷ 보기 문장
    options: ["A", "B"],
    answer: 0,
    explanation: "if절이 동사 tell의 목적어 역할을 하는 명사절로, '네가 쇼에 참가할지 안 할지'라는 뜻입니다. 따라서 ❶과 같은 A입니다."
  },
  {
    id: 2,
    room: 1,
    type: "multiple",
    question: "두 개의 문 중 하나를 고르시오. [ ] 안의 if가 ❶과 같은 뜻이면 A문, ❷와 같은 뜻이면 B문입니다.\n\nI'll say hello to her [if] I meet her.",
    examples: ["We wonder if the rumor is true or not.", "Let's see a movie if you are free."], // ❶, ❷ 보기 문장
    options: ["A", "B"],
    answer: 1,
    explanation: "'만약 그녀를 만나면 인사할 것이다'라는 뜻으로, if절이 조건을 나타냅니다. 목적어가 아니라 문장 전체를 꾸미는 부사절이므로 B입니다."
  },
  {
    id: 3,
    room: 1,
    type: "multiple",
    question: "두 개의 문 중 하나를 고르시오. [ ] 안의 if가 ❶과 같은 뜻이면 A문, ❷와 같은 뜻이면 B문입니다.\n\nWhat will happen [if] I fail the test?",
    examples: ["We wonder if the rumor is true or not.", "Let's see a movie if you are free."], // ❶, ❷ 보기 문장
    options: ["A", "B"],
    answer: 1,
    explanation: "happen은 목적어를 갖지 않는 동사라서 if절이 목적어가 될 수 없습니다. '만약 내가 시험에 떨어지면 무슨 일이 생길까?'라는 조건의 뜻이므로 B입니다."
  },

  // ---------- Part 4: 알맞은 것 고르기 ----------
  {
    id: 4,
    room: 2,
    type: "multiple",
    question: "초상화의 암호를 완성하라! 알맞은 것을 고르시오.\n\nI was wondering ( ? ) to order some tea.",
    options: ["if", "whether"],
    answer: 1,
    explanation: "뒤에 to부정사(to order)가 이어집니다. whether는 'whether to부정사' 형태로 쓸 수 있지만, if는 to부정사와 함께 쓸 수 없습니다."
  },
  {
    id: 5,
    room: 2,
    type: "multiple",
    question: "초상화의 암호를 완성하라! 알맞은 것을 고르시오.\n\nThe game will be postponed ( ? ) it snows.",
    options: ["if", "whether"],
    answer: 0,
    explanation: "'만약 눈이 오면 경기가 연기될 것이다'라는 조건의 뜻입니다. 조건을 나타내는 부사절 접속사 if를 써야 하고, whether로 바꿔 쓸 수 없습니다."
  },
  {
    id: 6,
    room: 2,
    type: "multiple",
    question: "초상화의 암호를 완성하라! 알맞은 것을 고르시오.\n\n( ? ) he will come or not is another matter.",
    options: ["If", "Whether"],
    answer: 1,
    explanation: "명사절이 문장의 주어 자리에 있습니다. 주어 자리에는 if를 쓰지 않고 whether를 씁니다."
  },

  // ---------- Part 5: 틀린 단어 → 고친 단어 (correction) ----------
  // answer: { wrong: 틀린 단어, fix: 고친 단어 } 목록. 여러 개면 모두 정답 (대소문자 무시)
  {
    id: 7,
    room: 3,
    type: "correction",
    question: "저주받은 문장에서 어법상 틀린 단어 하나를 찾아 바르게 고쳐 쓰시오.\n\nIf she will leave today or not doesn't matter.",
    answer: [
      { wrong: "If", fix: "Whether" }
    ],
    explanation: "'그녀가 오늘 떠날지 말지'라는 명사절이 주어 자리에 있습니다. 주어 자리에는 if 대신 whether를 써야 하므로 If를 Whether로 고칩니다."
  },
  {
    id: 8,
    room: 3,
    type: "correction",
    question: "저주받은 문장에서 어법상 틀린 단어 하나를 찾아 바르게 고쳐 쓰시오.\n\nI wonder if or not the mail has arrived.",
    answer: [
      { wrong: "if", fix: "whether" }
    ],
    explanation: "if는 바로 뒤에 or not을 쓸 수 없지만, whether는 바로 뒤에 or not을 쓸 수 있습니다. 따라서 if를 whether로 고칩니다."
  },
  {
    id: 9,
    room: 3,
    type: "correction",
    question: "저주받은 문장에서 어법상 틀린 단어 하나를 찾아 바르게 고쳐 쓰시오.\n\nI'm not sure that she likes coffee or not.",
    answer: [
      { wrong: "that", fix: "if" },
      { wrong: "that", fix: "whether" }
    ],
    explanation: "'그녀가 커피를 좋아하는지 아닌지'라는 뜻이므로 that이 아니라 if 또는 whether를 써야 합니다. be not sure처럼 불확실함을 나타내는 표현 뒤에 자주 쓰입니다."
  },

  // ---------- Part 6: 단어 배열 (scramble: 단어 카드를 끌어다 순서대로 놓기) ----------
  // words: 화면에 섞어서 보여 줄 단어 카드 / answer: 정답 순서(여러 개면 배열을 더 추가)
  // 채점할 때 대소문자는 무시, 문장 첫 글자 대문자와 마침표는 화면에서 자동 표시
  {
    id: 10,
    room: 4,
    type: "scramble",
    question: "흩어진 주문 조각을 알맞은 순서로 배열하시오.\n\n나는 그가 내 편지를 받았는지 궁금하다.",
    words: ["got", "he", "letter", "I", "my", "wonder", "if"],
    answer: [["I", "wonder", "if", "he", "got", "my", "letter"]],
    explanation: "'I wonder + if + 주어 + 동사'의 어순입니다. if절이 동사 wonder의 목적어가 되어 '~인지 아닌지'를 나타냅니다."
  },
  {
    id: 11,
    room: 4,
    type: "scramble",
    question: "흩어진 주문 조각을 알맞은 순서로 배열하시오.\n\n우리는 그 계획이 성공할지 어떨지 예측할 수 없다.",
    words: ["plan", "the", "we", "can't", "succeed", "will", "predict", "whether"],
    answer: [["we", "can't", "predict", "whether", "the", "plan", "will", "succeed"]],
    explanation: "whether절이 predict의 목적어로 쓰였고, 'whether + 주어(the plan) + 동사(will succeed)' 어순을 따릅니다."
  },
  {
    id: 12,
    room: 4,
    type: "scramble",
    question: "흩어진 주문 조각을 알맞은 순서로 배열하시오.\n\nTony가 그 게임에서 승리할지 아닐지는 분명하지 않다.",
    words: ["is", "will", "Tony", "win", "not", "game", "whether", "clear", "the"],
    answer: [["whether", "Tony", "will", "win", "the", "game", "is", "not", "clear"]],
    explanation: "'Tony가 이길지 아닐지'가 문장의 주어이므로 whether절이 맨 앞에 옵니다. 주어 자리이기 때문에 if가 아니라 whether를 씁니다."
  }
];
