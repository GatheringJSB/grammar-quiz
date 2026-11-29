// =============================================
// 중3 문법 퀴즈 – 접속사 whether, if (15문제)
// Part 3~7에서 3문제씩 골라 구성
// [ ] 표시는 원래 교재의 밑줄 부분입니다.
// =============================================

const QUESTIONS = [
  // ---------- Part 3: if의 쓰임 구별 (A / B) ----------
  {
    id: 1,
    type: "multiple",
    question: "[ ] 안의 if가 ❶ 'We wonder if the rumor is true or not.'과 같은 뜻이면 A, ❷ 'Let's see a movie if you are free.'와 같은 뜻이면 B를 고르시오.\n\nCould you tell me [if] you will participate in the show?",
    options: ["A", "B"],
    answer: 0,
    explanation: "if절이 동사 tell의 목적어 역할을 하는 명사절로, '네가 쇼에 참가할지 안 할지'라는 뜻입니다. 따라서 ❶과 같은 A입니다."
  },
  {
    id: 2,
    type: "multiple",
    question: "[ ] 안의 if가 ❶ 'We wonder if the rumor is true or not.'과 같은 뜻이면 A, ❷ 'Let's see a movie if you are free.'와 같은 뜻이면 B를 고르시오.\n\nI'll say hello to her [if] I meet her.",
    options: ["A", "B"],
    answer: 1,
    explanation: "'만약 그녀를 만나면 인사할 것이다'라는 뜻으로, if절이 조건을 나타냅니다. 목적어가 아니라 문장 전체를 꾸미는 부사절이므로 B입니다."
  },
  {
    id: 3,
    type: "multiple",
    question: "[ ] 안의 if가 ❶ 'We wonder if the rumor is true or not.'과 같은 뜻이면 A, ❷ 'Let's see a movie if you are free.'와 같은 뜻이면 B를 고르시오.\n\nWhat will happen [if] I fail the test?",
    options: ["A", "B"],
    answer: 1,
    explanation: "happen은 목적어를 갖지 않는 동사라서 if절이 목적어가 될 수 없습니다. '만약 내가 시험에 떨어지면 무슨 일이 생길까?'라는 조건의 뜻이므로 B입니다."
  },

  // ---------- Part 4: 알맞은 것 고르기 ----------
  {
    id: 4,
    type: "multiple",
    question: "알맞은 것을 고르시오.\n\nI was wondering ( ? ) to order some tea.",
    options: ["if", "whether"],
    answer: 1,
    explanation: "뒤에 to부정사(to order)가 이어집니다. whether는 'whether to부정사' 형태로 쓸 수 있지만, if는 to부정사와 함께 쓸 수 없습니다."
  },
  {
    id: 5,
    type: "multiple",
    question: "알맞은 것을 고르시오.\n\nThe game will be postponed ( ? ) it snows.",
    options: ["if", "whether"],
    answer: 0,
    explanation: "'만약 눈이 오면 경기가 연기될 것이다'라는 조건의 뜻입니다. 조건을 나타내는 부사절 접속사 if를 써야 하고, whether로 바꿔 쓸 수 없습니다."
  },
  {
    id: 6,
    type: "multiple",
    question: "알맞은 것을 고르시오.\n\n( ? ) he will come or not is another matter.",
    options: ["If", "Whether"],
    answer: 1,
    explanation: "명사절이 문장의 주어 자리에 있습니다. 주어 자리에는 if를 쓰지 않고 whether를 씁니다."
  },

  // ---------- Part 5: 틀린 곳 고쳐 문장 전체 다시 쓰기 ----------
  {
    id: 7,
    type: "short",
    question: "다음 문장에서 어법상 틀린 부분을 찾아 바르게 고쳐 문장 전체를 다시 쓰시오.\n\nIf she will leave today or not doesn't matter.",
    answer: [
      "Whether she will leave today or not doesn't matter.",
      "Whether she will leave today or not does not matter.",
      "Whether or not she will leave today doesn't matter.",
      "Whether or not she will leave today does not matter."
    ],
    explanation: "'그녀가 오늘 떠날지 말지'라는 명사절이 주어 자리에 있습니다. 주어 자리에는 if 대신 whether를 써야 하므로 If를 Whether로 고칩니다."
  },
  {
    id: 8,
    type: "short",
    question: "다음 문장에서 어법상 틀린 부분을 찾아 바르게 고쳐 문장 전체를 다시 쓰시오.\n\nI wonder if or not the mail has arrived.",
    answer: [
      "I wonder whether or not the mail has arrived.",
      "I wonder whether the mail has arrived or not.",
      "I wonder if the mail has arrived or not."
    ],
    explanation: "if는 바로 뒤에 or not을 쓸 수 없습니다. if를 whether로 바꾸거나, or not을 절 뒤로 옮겨 'if the mail has arrived or not'으로 고칩니다."
  },
  {
    id: 9,
    type: "short",
    question: "다음 문장에서 어법상 틀린 부분을 찾아 바르게 고쳐 문장 전체를 다시 쓰시오.\n\nI'm not sure that she likes coffee or not.",
    answer: [
      "I'm not sure if she likes coffee or not.",
      "I'm not sure whether she likes coffee or not.",
      "I'm not sure whether or not she likes coffee.",
      "I am not sure if she likes coffee or not.",
      "I am not sure whether she likes coffee or not.",
      "I am not sure whether or not she likes coffee."
    ],
    explanation: "'그녀가 커피를 좋아하는지 아닌지'라는 뜻이므로 that이 아니라 if 또는 whether를 써야 합니다. be not sure처럼 불확실함을 나타내는 표현 뒤에 자주 쓰입니다."
  },

  // ---------- Part 6: 단어 배열 (scramble: 단어 카드를 끌어다 순서대로 놓기) ----------
  // words: 화면에 섞어서 보여 줄 단어 카드 / answer: 정답 순서(여러 개면 배열을 더 추가)
  // 채점할 때 대소문자는 무시, 문장 첫 글자 대문자와 마침표는 화면에서 자동 표시
  {
    id: 10,
    type: "scramble",
    question: "다음 단어를 알맞은 순서로 배열하시오.\n\n나는 그가 내 편지를 받았는지 궁금하다.",
    words: ["got", "he", "letter", "I", "my", "wonder", "if"],
    answer: [["I", "wonder", "if", "he", "got", "my", "letter"]],
    explanation: "'I wonder + if + 주어 + 동사'의 어순입니다. if절이 동사 wonder의 목적어가 되어 '~인지 아닌지'를 나타냅니다."
  },
  {
    id: 11,
    type: "scramble",
    question: "다음 단어를 알맞은 순서로 배열하시오.\n\n우리는 그 계획이 성공할지 어떨지 예측할 수 없다.",
    words: ["plan", "the", "we", "can't", "succeed", "will", "predict", "whether"],
    answer: [["we", "can't", "predict", "whether", "the", "plan", "will", "succeed"]],
    explanation: "whether절이 predict의 목적어로 쓰였고, 'whether + 주어(the plan) + 동사(will succeed)' 어순을 따릅니다."
  },
  {
    id: 12,
    type: "scramble",
    question: "다음 단어를 알맞은 순서로 배열하시오.\n\nTony가 그 게임에서 승리할지 아닐지는 분명하지 않다.",
    words: ["is", "will", "Tony", "win", "not", "game", "whether", "clear", "the"],
    answer: [["whether", "Tony", "will", "win", "the", "game", "is", "not", "clear"]],
    explanation: "'Tony가 이길지 아닐지'가 문장의 주어이므로 whether절이 맨 앞에 옵니다. 주어 자리이기 때문에 if가 아니라 whether를 씁니다."
  },

  // ---------- Part 7: 영작 (문장 전체 입력) ----------
  {
    id: 13,
    type: "short",
    question: "주어진 단어를 이용하여 영작하시오.\n\n나는 그가 키가 큰지 아닌지 알고 싶어.\n(want, whether, tall)",
    answer: [
      "I want to know whether he is tall.",
      "I want to know whether he is tall or not.",
      "I want to know whether or not he is tall.",
      "I want to know whether he's tall.",
      "I want to know whether he's tall or not.",
      "I want to know whether or not he's tall."
    ],
    explanation: "'알고 싶다'는 want to know이고, 그 목적어로 'whether + 주어 + 동사'를 씁니다. 뜻을 분명히 하려고 or not을 붙여도 됩니다."
  },
  {
    id: 14,
    type: "short",
    question: "주어진 단어를 이용하여 영작하시오.\n\nJack이 집에 있는지 너는 아니?\n(know, if, home)",
    answer: [
      "Do you know if Jack is home?",
      "Do you know if Jack is at home?",
      "Do you know if Jack is home or not?",
      "Do you know if Jack is at home or not?",
      "Do you know if Jack's home?",
      "Do you know if Jack's at home?"
    ],
    explanation: "'Do you know + if + 주어 + 동사'의 어순입니다. if절이 know의 목적어로 쓰여 'Jack이 집에 있는지'를 나타냅니다."
  },
  {
    id: 15,
    type: "short",
    question: "주어진 단어를 이용하여 영작하시오.\n\n나는 그녀에게 졸린지 물었다.\n(ask, if, sleepy)",
    answer: [
      "I asked her if she was sleepy.",
      "I asked her if she was sleepy or not."
    ],
    explanation: "ask는 if절을 목적어로 자주 취하는 동사로, 'ask + 사람 + if + 주어 + 동사' 형태로 씁니다. 물은 것이 과거이므로 if절의 동사도 was로 씁니다."
  }
];
