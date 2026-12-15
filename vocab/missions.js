// Generated from course.json + curated overlays.
window.MISSIONS = [
  {
    "id": "day01",
    "day": 1,
    "zh": "接電話同開場",
    "en": "Answering the phone",
    "goal": "學識接電話、問對方係邊位、聽對方打嚟做咩。",
    "review": false,
    "who": "Caller",
    "whoZh": "來電者",
    "place": "屋企電話",
    "role": {
      "ai": "a receptionist from a physio clinic calling to confirm an appointment",
      "you": "answer the call, ask who is calling and confirm or change the time",
      "opener": "Hi, is this Ka Wai? This is Sarah from Bloor Street Physio."
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hi, may I speak to Ka Wai, please?",
        "zh": "你好，請問 Ka Wai 喺唔喺度？"
      },
      {
        "s": "Y",
        "en": "Speaking. Who's calling, please?",
        "zh": "我就係。請問邊位？"
      },
      {
        "s": "T",
        "en": "This is Sarah from Bloor Street Physio.",
        "zh": "我係 Bloor Street Physio 嘅 Sarah。"
      },
      {
        "s": "Y",
        "en": "Oh, hi Sarah. What can I do for you?",
        "zh": "哦，Sarah 你好，有咩可以幫到你？"
      },
      {
        "s": "T",
        "en": "I'm just calling to confirm your appointment tomorrow at ten.",
        "zh": "我打嚟確認你聽朝十點嘅預約。"
      },
      {
        "s": "Y",
        "en": "Yes, that works. Thanks for calling.",
        "zh": "得，冇問題。多謝你打嚟。"
      }
    ],
    "chunks": [
      {
        "en": "Who's calling, please?",
        "zh": "請問邊位？",
        "blank": "calling"
      },
      {
        "en": "What can I do for you?",
        "zh": "有咩可以幫到你？",
        "blank": "do"
      },
      {
        "en": "I'm just calling to confirm my appointment.",
        "zh": "我打嚟係想確認我嘅預約。",
        "blank": "confirm"
      },
      {
        "en": "Thanks for calling.",
        "zh": "多謝你打嚟。",
        "blank": "Thanks"
      }
    ],
    "grammar": {
      "title": "I'm calling to + 動詞",
      "zh": "講打電話嘅目的：I'm calling to + 動詞原形。打去任何地方第一句都用得。",
      "ex": [
        {
          "en": "I'm calling to book an appointment.",
          "zh": "我打嚟想約時間。"
        },
        {
          "en": "I'm calling to ask about my bill.",
          "zh": "我打嚟想問吓張單。"
        }
      ],
      "q": {
        "prompt": "I'm calling ___ my appointment.",
        "options": [
          "to change",
          "for change",
          "changing to"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "有人打嚟問 Ka Wai。你接電話、問對方係邊位、確認聽日十點嘅預約。",
        "turns": [
          {
            "s": "T",
            "en": "Hi, may I speak to Ka Wai, please?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "This is Sarah from Bloor Street Physio."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I'm just calling to confirm your appointment tomorrow at ten."
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "有人打嚟問 Ka Wai。你接電話、問對方係邊位、確認聽日十點嘅預約。（條件有少少唔同。）",
        "change": "對方由「Bloor Street Physio 嘅 Sarah」變成「Dundas Family Clinic 嘅 Amy」，預約由聽日十點改做聽日兩點半。",
        "turns": [
          {
            "s": "T",
            "en": "Hi, may I speak to Ka Wai, please?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "This is Amy from Dundas Family Clinic."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I'm calling to confirm your appointment tomorrow at two thirty."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "identify",
        "zh": "表明你就係 Ka Wai（Speaking）",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "表明身份",
            "any": [
              "speaking",
              "this is ka wai",
              "im ka wai",
              "i am ka wai",
              "yes this is",
              "yes speaking"
            ]
          }
        ]
      },
      {
        "id": "who",
        "zh": "問對方係邊位",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "問身份",
            "any": [
              "whos calling",
              "who is calling",
              "who is this",
              "whos this",
              "may i ask who",
              "who am i speaking"
            ]
          }
        ]
      },
      {
        "id": "offer",
        "zh": "問對方有咩事／有咩可以幫",
        "model": [
          3
        ],
        "groups": [
          {
            "label": "提供幫助",
            "any": [
              "what can i do for you",
              "how can i help",
              "how may i help",
              "whats up",
              "what is it about"
            ]
          }
        ]
      },
      {
        "id": "confirm",
        "zh": "確認預約時間得",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "確認",
            "any": [
              "that works",
              "sounds good",
              "yes",
              "perfect",
              "thats fine",
              "that is fine",
              "okay",
              "sure"
            ]
          }
        ]
      },
      {
        "id": "thanks",
        "zh": "多謝對方打嚟／收尾",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "多謝／收尾",
            "any": [
              "thanks for calling",
              "thank you for calling",
              "thanks",
              "thank you",
              "bye"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我就係。請問邊位？",
        "en": "Speaking. Who's calling, please?",
        "move": "identify"
      },
      {
        "zh": "請問邊位？",
        "en": "Who's calling, please?",
        "move": "who"
      },
      {
        "zh": "有咩可以幫到你？",
        "en": "What can I do for you?",
        "move": "offer"
      },
      {
        "zh": "得，冇問題。多謝你打嚟。",
        "en": "Yes, that works. Thanks for calling.",
        "move": "confirm"
      },
      {
        "zh": "我打嚟係想確認我嘅預約。",
        "en": "I'm just calling to confirm my appointment.",
        "move": "thanks"
      },
      {
        "zh": "多謝你打嚟。",
        "en": "Thanks for calling.",
        "move": "identify"
      }
    ],
    "pass": 4
  },
  {
    "id": "day02",
    "day": 2,
    "zh": "聽唔清楚點算",
    "en": "When you can't hear well",
    "goal": "電話聽唔清楚時，叫人講多次、講慢啲、串字母。",
    "review": false,
    "who": "Agent",
    "whoZh": "客服",
    "place": "嘈雜電話線",
    "role": {
      "ai": "a customer service agent asking for personal details (name spelling, postal code, phone number) on a noisy line",
      "you": "ask them to repeat, slow down and spell things",
      "opener": "Thanks for calling. Can I get your full name and postal code, please?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Can I get your postal code, please?",
        "zh": "可唔可以講你嘅郵區編號俾我聽？"
      },
      {
        "s": "Y",
        "en": "Sorry, could you say that again? It's a bit noisy here.",
        "zh": "唔好意思，可唔可以講多次？呢度有啲嘈。"
      },
      {
        "s": "T",
        "en": "Sure. Your postal code, please.",
        "zh": "冇問題。你嘅郵區編號。"
      },
      {
        "s": "Y",
        "en": "It's M6H 2B4.",
        "zh": "係 M6H 2B4。"
      },
      {
        "s": "T",
        "en": "Was that B as in boy?",
        "zh": "係咪 boy 嘅 B？"
      },
      {
        "s": "Y",
        "en": "Yes, B as in boy. Could you speak a little slower, please?",
        "zh": "係，boy 嘅 B。你可唔可以講慢少少？"
      }
    ],
    "chunks": [
      {
        "en": "Sorry, could you say that again?",
        "zh": "唔好意思，可唔可以講多次？",
        "blank": "again"
      },
      {
        "en": "Could you speak a little slower?",
        "zh": "可唔可以講慢少少？",
        "blank": "slower"
      },
      {
        "en": "B as in boy",
        "zh": "boy 嘅 B（串字母時用）",
        "blank": "as"
      },
      {
        "en": "It's a bit noisy here.",
        "zh": "呢度有啲嘈。",
        "blank": "noisy"
      }
    ],
    "grammar": {
      "title": "Could you…?",
      "zh": "Could you + 動詞原形 = 禮貌請求，比 Can you 更客氣。電話入面好常用。",
      "ex": [
        {
          "en": "Could you spell that for me?",
          "zh": "可唔可以幫我串一次？"
        },
        {
          "en": "Could you repeat the number?",
          "zh": "可唔可以重複個號碼？"
        }
      ],
      "q": {
        "prompt": "___ you spell your last name, please?",
        "options": [
          "Could",
          "Do",
          "Are"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "客服問你郵區編號，線好嘈。你要叫佢講多次、講出郵區、確認字母，同叫佢講慢啲。",
        "turns": [
          {
            "s": "T",
            "en": "Can I get your postal code, please?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure. Your postal code, please."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Was that B as in boy?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "客服問你郵區編號，線好嘈。你要叫佢講多次、講出郵區、確認字母，同叫佢講慢啲。（條件有少少唔同。）",
        "change": "對方問嘅由 postal code 改做 phone number；字母確認由 B as in boy 變成 M as in Mike。",
        "turns": [
          {
            "s": "T",
            "en": "Can I get your phone number, please?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure. Your phone number, please."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Was that M as in Mike?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "repeat",
        "zh": "叫對方講多次",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "講多次",
            "any": [
              "say that again",
              "say it again",
              "repeat that",
              "could you repeat",
              "one more time",
              "pardon"
            ]
          }
        ]
      },
      {
        "id": "noisy",
        "zh": "講明聽唔清／嘈",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "嘈／聽唔清",
            "any": [
              "noisy",
              "cant hear",
              "cannot hear",
              "hard to hear",
              "bad connection",
              "breaking up"
            ]
          }
        ]
      },
      {
        "id": "give",
        "zh": "講出郵區／要求嘅資料",
        "model": [
          3
        ],
        "groups": [
          {
            "label": "資料",
            "any": [
              "m6h",
              "2b4",
              "postal",
              "m as in",
              "b as in",
              "four one six",
              "416",
              "my number"
            ]
          }
        ]
      },
      {
        "id": "spell",
        "zh": "用 as in 確認字母",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "as in",
            "any": [
              "as in boy",
              "as in mike",
              "b as in",
              "m as in"
            ]
          }
        ]
      },
      {
        "id": "slower",
        "zh": "叫對方講慢啲",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "講慢啲",
            "any": [
              "speak a little slower",
              "speak slower",
              "more slowly",
              "slow down",
              "a bit slower"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "唔好意思，可唔可以講多次？",
        "en": "Sorry, could you say that again?",
        "move": "repeat"
      },
      {
        "zh": "呢度有啲嘈。",
        "en": "It's a bit noisy here.",
        "move": "noisy"
      },
      {
        "zh": "可唔可以講慢少少？",
        "en": "Could you speak a little slower, please?",
        "move": "slower"
      },
      {
        "zh": "係，boy 嘅 B。",
        "en": "Yes, B as in boy.",
        "move": "spell"
      },
      {
        "zh": "可唔可以講慢少少？",
        "en": "Could you speak a little slower?",
        "move": "give"
      },
      {
        "zh": "boy 嘅 B（串字母時用）",
        "en": "B as in boy",
        "move": "repeat"
      }
    ],
    "pass": 4
  },
  {
    "id": "day03",
    "day": 3,
    "zh": "打去診所約醫生",
    "en": "Booking a doctor's appointment",
    "goal": "打電話約家庭醫生，講病徵，揀時間。",
    "review": false,
    "who": "Receptionist",
    "whoZh": "接待員",
    "place": "Dundas Family Clinic",
    "role": {
      "ai": "a receptionist at a family doctor's clinic in Toronto",
      "you": "book an appointment for a sore throat and find a time that works",
      "opener": "Good morning, Dundas Family Clinic. How can I help you?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Good morning, Dundas Family Clinic.",
        "zh": "早晨，Dundas 家庭診所。"
      },
      {
        "s": "Y",
        "en": "Hi, I'd like to book an appointment with Dr. Lee, please.",
        "zh": "你好，我想約 Lee 醫生睇症。"
      },
      {
        "s": "T",
        "en": "Sure. What's it for?",
        "zh": "好。係睇咩事？"
      },
      {
        "s": "Y",
        "en": "I've had a sore throat for about a week.",
        "zh": "我喉嚨痛咗大概一個禮拜。"
      },
      {
        "s": "T",
        "en": "The earliest I have is Thursday at two thirty. Does that work?",
        "zh": "最早有星期四兩點半，得唔得？"
      },
      {
        "s": "Y",
        "en": "Yes, that works. Do I need to bring my health card?",
        "zh": "得。使唔使帶 health card？"
      }
    ],
    "chunks": [
      {
        "en": "I'd like to book an appointment.",
        "zh": "我想約個時間（睇醫生）。",
        "blank": "book"
      },
      {
        "en": "What's the earliest you have?",
        "zh": "最早有幾時？",
        "blank": "earliest"
      },
      {
        "en": "Does that work?",
        "zh": "嗰個時間得唔得？",
        "blank": "work"
      },
      {
        "en": "Do I need to bring my health card?",
        "zh": "我使唔使帶 health card？",
        "blank": "bring"
      }
    ],
    "grammar": {
      "title": "have had … for",
      "zh": "現在完成式講「由之前到而家一直」：I've had + 病徵 + for + 時間。",
      "ex": [
        {
          "en": "I've had a cough for three days.",
          "zh": "我咳咗三日。"
        },
        {
          "en": "I've had back pain since Monday.",
          "zh": "我由星期一開始腰痛到而家。"
        }
      ],
      "q": {
        "prompt": "I ___ a headache for two days.",
        "options": [
          "have had",
          "has",
          "am having since"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打去診所約 Lee 醫生。講想約診、喉嚨痛咗大概一週，確認時間，問使唔使帶 health card。",
        "turns": [
          {
            "s": "T",
            "en": "Good morning, Dundas Family Clinic."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure. What's it for?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "The earliest I have is Thursday at two thirty. Does that work?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打去診所約 Lee 醫生。講想約診、喉嚨痛咗大概一週，確認時間，問使唔使帶 health card。（條件有少少唔同。）",
        "change": "對方最早時間由星期四兩點半變成星期五朝早九點半。",
        "turns": [
          {
            "s": "T",
            "en": "Good morning, Dundas Family Clinic."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure. What's it for?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "The earliest I have is Friday at nine thirty. Does that work?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "book",
        "zh": "講想約診／約醫生",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "約診",
            "any": [
              "book an appointment",
              "make an appointment",
              "see the doctor",
              "see dr",
              "appointment with"
            ]
          }
        ]
      },
      {
        "id": "symptom",
        "zh": "講病徵（喉嚨痛）",
        "model": [
          3
        ],
        "groups": [
          {
            "label": "病徵",
            "any": [
              "sore throat",
              "throat hurts",
              "my throat",
              "been sick",
              "cough",
              "fever"
            ]
          }
        ]
      },
      {
        "id": "howlong",
        "zh": "講病咗幾耐",
        "model": [
          3
        ],
        "groups": [
          {
            "label": "幾耐",
            "any": [
              "for about a week",
              "for a week",
              "one week",
              "a week",
              "few days",
              "three days",
              "for days"
            ]
          }
        ]
      },
      {
        "id": "accept",
        "zh": "接受時間",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "接受",
            "any": [
              "that works",
              "sounds good",
              "yes",
              "perfect",
              "ill take",
              "i will take",
              "okay"
            ]
          }
        ]
      },
      {
        "id": "card",
        "zh": "問 health card／帶咩",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "health card",
            "any": [
              "health card",
              "bring my",
              "what should i bring",
              "do i need to bring"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我想約個時間睇醫生。",
        "en": "I'd like to book an appointment.",
        "move": "book"
      },
      {
        "zh": "我喉嚨痛咗大概一個禮拜。",
        "en": "I've had a sore throat for about a week.",
        "move": "symptom"
      },
      {
        "zh": "使唔使帶 health card？",
        "en": "Do I need to bring my health card?",
        "move": "card"
      },
      {
        "zh": "最早有幾時？",
        "en": "What's the earliest you have?",
        "move": "howlong"
      },
      {
        "zh": "嗰個時間得唔得？",
        "en": "Does that work?",
        "move": "accept"
      }
    ],
    "pass": 4
  },
  {
    "id": "day04",
    "day": 4,
    "zh": "打去牙醫改期",
    "en": "Rescheduling the dentist",
    "goal": "打電話改預約，講你邊啲時間方便。",
    "review": false,
    "who": "Receptionist",
    "whoZh": "接待員",
    "place": "Smile Dental",
    "role": {
      "ai": "a receptionist at a dental office",
      "you": "move your Friday 9 a.m. cleaning to another day that suits you",
      "opener": "Good afternoon, Smile Dental. How can I help?"
    },
    "dialogue": [
      {
        "s": "Y",
        "en": "Hi, I have an appointment on Friday at nine, but I need to reschedule.",
        "zh": "你好，我星期五九點有預約，但要改期。"
      },
      {
        "s": "T",
        "en": "No problem. Can I have your name and date of birth?",
        "zh": "冇問題，可唔可以話我知你個名同出世日期？"
      },
      {
        "s": "Y",
        "en": "Ka Wai Wong, March third, 1988.",
        "zh": "Ka Wai Wong，1988 年 3 月 3 號。"
      },
      {
        "s": "T",
        "en": "Thanks. Would next Tuesday afternoon work?",
        "zh": "多謝。下星期二下晝得唔得？"
      },
      {
        "s": "Y",
        "en": "Do you have anything in the morning? I usually work evenings.",
        "zh": "朝早有冇時間？我通常夜晚返工。"
      },
      {
        "s": "T",
        "en": "How about Tuesday at ten thirty?",
        "zh": "星期二十點半好唔好？"
      },
      {
        "s": "Y",
        "en": "Perfect. Sorry for the short notice.",
        "zh": "好。唔好意思咁臨急通知。"
      }
    ],
    "chunks": [
      {
        "en": "I need to reschedule.",
        "zh": "我要改期。",
        "blank": "reschedule"
      },
      {
        "en": "Do you have anything in the morning?",
        "zh": "朝早有冇時間？",
        "blank": "anything"
      },
      {
        "en": "How about Tuesday at ten thirty?",
        "zh": "星期二十點半好唔好？",
        "blank": "about"
      },
      {
        "en": "Sorry for the short notice.",
        "zh": "唔好意思咁臨急通知。",
        "blank": "notice"
      }
    ],
    "grammar": {
      "title": "on / at / in + 時間",
      "zh": "on + 日子（on Friday）；at + 鐘點（at 9）；in + 早上／下午（in the morning）。",
      "ex": [
        {
          "en": "See you on Tuesday at ten thirty.",
          "zh": "星期二十點半見。"
        },
        {
          "en": "I'm free in the afternoon.",
          "zh": "我下晝得閒。"
        }
      ],
      "q": {
        "prompt": "My appointment is ___ Friday.",
        "options": [
          "on",
          "at",
          "in"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打去 Smile Dental，將星期五朝早 9 點嘅洗牙預約改期。你通常夜晚返工，所以想約朝早。",
        "turns": [
          {
            "s": "A",
            "en": "Good afternoon, Smile Dental. How can I help?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "No problem. Can I have your name and date of birth?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks. Would next Tuesday afternoon work?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "How about Tuesday at ten thirty?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打去 Smile Dental，將星期五朝早 9 點嘅洗牙預約改期。你通常夜晚返工，所以想約朝早。（條件有少少唔同。）",
        "change": "原本預約改做星期一朝早 10 點；對方建議下星期四下晝，最後改做星期四朝早 9 點半。",
        "turns": [
          {
            "s": "T",
            "en": "Good afternoon, Smile Dental. How can I help?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure. Can I have your name and date of birth?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thank you. Would next Thursday afternoon work?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Let me see. How about Thursday at nine thirty in the morning?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "resched",
        "zh": "講明要改期，同埋原本預約幾時",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "改期",
            "any": [
              "reschedule",
              "rescheduling",
              "change my appointment",
              "change the appointment",
              "move my appointment",
              "move the appointment",
              "postpone"
            ]
          },
          {
            "label": "原本預約",
            "any": [
              "appointment",
              "booked",
              "booking",
              "cleaning",
              "friday",
              "monday",
              "tuesday",
              "wednesday",
              "thursday",
              "saturday",
              "sunday",
              "tomorrow"
            ]
          }
        ]
      },
      {
        "id": "details",
        "zh": "講你個名同出世日期",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "名",
            "any": [
              "ka wai",
              "wong",
              "my name"
            ]
          },
          {
            "label": "出世日期",
            "any": [
              "march third",
              "march 3",
              "third of march",
              "1988",
              "date of birth",
              "born"
            ]
          }
        ]
      },
      {
        "id": "morning",
        "zh": "問有冇朝早時間／話自己想朝早",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "想朝早",
            "any": [
              "in the morning",
              "anything in the morning",
              "morning appointment",
              "morning time",
              "prefer mornings",
              "mornings work",
              "morning work best",
              "do you have anything in the morning"
            ]
          }
        ],
        "forbid": [
          "not free in the morning",
          "not available in the morning",
          "cant do morning",
          "cannot do morning",
          "no mornings",
          "dont want morning",
          "do not want morning",
          "not in the morning",
          "cant do the morning",
          "cannot do the morning"
        ]
      },
      {
        "id": "evening",
        "zh": "解釋通常夜晚返工（或點解想朝早）",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "夜晚返工／原因",
            "any": [
              "work evenings",
              "work in the evening",
              "work at night",
              "evening shift",
              "usually work"
            ]
          }
        ]
      },
      {
        "id": "close",
        "zh": "接受新時間同／或道歉臨急",
        "model": [
          6
        ],
        "groups": [
          {
            "label": "接受或道歉",
            "any": [
              "perfect",
              "that works",
              "sounds good",
              "great",
              "short notice",
              "sorry for",
              "thank you",
              "thanks"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我要改期。",
        "en": "I need to reschedule.",
        "move": "resched"
      },
      {
        "zh": "朝早有冇時間？",
        "en": "Do you have anything in the morning?",
        "move": "morning"
      },
      {
        "zh": "我通常夜晚返工。",
        "en": "I usually work evenings.",
        "move": "evening"
      },
      {
        "zh": "唔好意思咁臨急通知。",
        "en": "Sorry for the short notice.",
        "move": "close"
      },
      {
        "zh": "星期二十點半好唔好？",
        "en": "How about Tuesday at ten thirty?",
        "move": "details"
      }
    ],
    "pass": 4
  },
  {
    "id": "day05",
    "day": 5,
    "zh": "同鄰居傾天氣",
    "en": "Weather small talk",
    "goal": "加拿大人最常見嘅開場：講天氣，講兩句就有禮貌咁收尾。",
    "review": false,
    "who": "Neighbour",
    "whoZh": "鄰居",
    "place": "大堂",
    "role": {
      "ai": "a friendly neighbour in your apartment building, chatting in the lobby on a snowy morning",
      "you": "make small talk about the weather and end politely",
      "opener": "Morning! Cold enough for you?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Morning! Cold enough for you?",
        "zh": "早晨！夠唔夠凍呀？"
      },
      {
        "s": "Y",
        "en": "Ha, tell me about it. It's freezing today.",
        "zh": "哈，咪講啦，今日凍到痹。"
      },
      {
        "s": "T",
        "en": "They're saying we'll get more snow this weekend.",
        "zh": "佢哋話今個週末仲會落雪。"
      },
      {
        "s": "Y",
        "en": "Really? I'd better shovel early then.",
        "zh": "真係？咁我要早啲剷雪先得。"
      },
      {
        "s": "T",
        "en": "Good idea. Stay warm!",
        "zh": "好主意。著多件衫呀！"
      },
      {
        "s": "Y",
        "en": "You too. Have a good one!",
        "zh": "你都係。祝你今日好！"
      }
    ],
    "chunks": [
      {
        "en": "Cold enough for you?",
        "zh": "夠凍未呀？（講天氣嘅玩笑開場）",
        "blank": "Cold"
      },
      {
        "en": "Tell me about it.",
        "zh": "咪講啦／我都係咁覺得。",
        "blank": "Tell"
      },
      {
        "en": "It's freezing today.",
        "zh": "今日凍到痹。",
        "blank": "freezing"
      },
      {
        "en": "Have a good one!",
        "zh": "祝你今日好！（道別）",
        "blank": "good"
      }
    ],
    "grammar": {
      "title": "going to / will 講預測",
      "zh": "講天氣預測：It's going to snow. / They say it'll warm up.",
      "ex": [
        {
          "en": "It's going to snow tonight.",
          "zh": "今晚會落雪。"
        },
        {
          "en": "They say it'll warm up on Friday.",
          "zh": "聽講星期五會回暖。"
        }
      ],
      "q": {
        "prompt": "Look at those clouds. It's ___ rain.",
        "options": [
          "going to",
          "go to",
          "will to"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "朝早喺大堂遇到鄰居。佢同你講天氣，你回應兩句，然後有禮貌咁收尾。",
        "turns": [
          {
            "s": "T",
            "en": "Morning! Cold enough for you?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "They're saying we'll get more snow this weekend."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Good idea. Stay warm!"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "朝早喺大堂遇到鄰居。佢同你講天氣，你回應兩句，然後有禮貌咁收尾。（條件有少少唔同。）",
        "change": "開場由 Cold enough for you? 變成 Crazy weather today, eh?；預報由週末落雪變成聽日落雪。",
        "turns": [
          {
            "s": "T",
            "en": "Crazy weather today, eh?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I heard it's going to snow again tomorrow."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Yeah. Stay warm!"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "react",
        "zh": "回應鄰居嘅開場",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "回應",
            "any": [
              "tell me about it",
              "i know",
              "youre telling me",
              "for sure",
              "definitely",
              "yeah",
              "yes",
              "yep",
              "ha",
              "wow",
              "crazy",
              "right"
            ]
          }
        ]
      },
      {
        "id": "comment",
        "zh": "自己講一句天氣（凍）",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "凍",
            "any": [
              "freezing",
              "cold",
              "chilly",
              "frozen",
              "freezing today"
            ]
          }
        ]
      },
      {
        "id": "forecast",
        "zh": "回應天氣預報",
        "model": [
          3
        ],
        "groups": [
          {
            "label": "回應預報",
            "any": [
              "really",
              "oh no",
              "wow",
              "shovel",
              "snow",
              "again",
              "more",
              "seriously",
              "not again",
              "better"
            ]
          }
        ]
      },
      {
        "id": "youtoo",
        "zh": "回應對方祝福（You too）",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "你都係",
            "any": [
              "you too",
              "same to you",
              "you as well",
              "likewise"
            ]
          }
        ]
      },
      {
        "id": "bye",
        "zh": "有禮貌收尾",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "道別",
            "any": [
              "have a good one",
              "have a good day",
              "have a nice day",
              "have a great day",
              "see you",
              "take care",
              "bye"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "咪講啦。",
        "en": "Tell me about it.",
        "move": "react"
      },
      {
        "zh": "今日凍到痹。",
        "en": "It's freezing today.",
        "move": "comment"
      },
      {
        "zh": "祝你今日好！",
        "en": "Have a good one!",
        "move": "bye"
      },
      {
        "zh": "夠凍未呀？（講天氣嘅玩笑開場）",
        "en": "Cold enough for you?",
        "move": "forecast"
      }
    ],
    "pass": 4
  },
  {
    "id": "day06",
    "day": 6,
    "zh": "喺 Tim Hortons 點餐同傾兩句",
    "en": "Chatting at Tim Hortons",
    "goal": "你已經識點餐，今日加多兩句 small talk。",
    "review": false,
    "who": "Cashier",
    "whoZh": "店員",
    "place": "Tim Hortons",
    "role": {
      "ai": "a cashier at Tim Hortons who likes to chat a little",
      "you": "order a drink and food, then make a bit of small talk",
      "opener": "Hi there! What can I get started for you?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hi there, what can I get for you?",
        "zh": "你好，想要啲咩？"
      },
      {
        "s": "Y",
        "en": "Can I get a medium double-double and a toasted everything bagel?",
        "zh": "唔該要一杯中杯 double-double 同一個烘熱嘅 everything bagel。"
      },
      {
        "s": "T",
        "en": "Sure. For here or to go?",
        "zh": "好。喺度食定拎走？"
      },
      {
        "s": "Y",
        "en": "To go, please. Busy morning?",
        "zh": "拎走，唔該。今朝好忙？"
      },
      {
        "s": "T",
        "en": "Always on Mondays! How's your day going?",
        "zh": "星期一一定忙！你今日點呀？"
      },
      {
        "s": "Y",
        "en": "Not bad, thanks. Just heading to work.",
        "zh": "唔錯，多謝。正準備返工。"
      }
    ],
    "chunks": [
      {
        "en": "Can I get a medium double-double?",
        "zh": "唔該要杯中杯 double-double（兩糖兩奶）。",
        "blank": "get"
      },
      {
        "en": "For here or to go?",
        "zh": "喺度食定拎走？",
        "blank": "here"
      },
      {
        "en": "How's your day going?",
        "zh": "你今日過成點？",
        "blank": "going"
      },
      {
        "en": "Just heading to work.",
        "zh": "正準備返工。",
        "blank": "heading"
      }
    ],
    "grammar": {
      "title": "現在進行式",
      "zh": "講「而家／今日進行緊」：be + 動詞-ing。How's your day going? / I'm heading to work.",
      "ex": [
        {
          "en": "I'm heading home.",
          "zh": "我而家返屋企。"
        },
        {
          "en": "We're getting busy.",
          "zh": "我哋開始忙。"
        }
      ],
      "q": {
        "prompt": "How's your day ___?",
        "options": [
          "going",
          "go",
          "went"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "喺 Tim Hortons 點餐：中杯 double-double 同 everything bagel，拎走，順便傾兩句。",
        "turns": [
          {
            "s": "T",
            "en": "Hi there, what can I get for you?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure. For here or to go?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Always on Mondays! How's your day going?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "喺 Tim Hortons 點餐：中杯 double-double 同 everything bagel，拎走，順便傾兩句。（條件有少少唔同。）",
        "change": "對方改問 How's your afternoon going?；你仍然要點餐、講拎走、傾兩句。",
        "turns": [
          {
            "s": "T",
            "en": "Hi there, what can I get for you?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure. For here or to go?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Always busy! How's your afternoon going?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "order",
        "zh": "點飲品／食物",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "點餐",
            "any": [
              "can i get",
              "ill have",
              "i will have",
              "id like",
              "i would like",
              "double double",
              "bagel",
              "coffee",
              "medium"
            ]
          }
        ]
      },
      {
        "id": "togo",
        "zh": "講拎走定堂食",
        "model": [
          3
        ],
        "groups": [
          {
            "label": "拎走／堂食",
            "any": [
              "to go",
              "for here",
              "take out",
              "takeaway"
            ]
          }
        ]
      },
      {
        "id": "smalltalk",
        "zh": "問對方忙唔忙／今日點",
        "model": [
          3
        ],
        "groups": [
          {
            "label": "small talk",
            "any": [
              "busy",
              "hows your",
              "how is your",
              "how are you",
              "hows it going"
            ]
          }
        ]
      },
      {
        "id": "reply",
        "zh": "答自己今日點／去邊",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "答覆",
            "any": [
              "not bad",
              "pretty good",
              "heading to",
              "going to work",
              "good",
              "fine",
              "thanks"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "唔該要杯中杯 double-double。",
        "en": "Can I get a medium double-double?",
        "move": "order"
      },
      {
        "zh": "拎走，唔該。",
        "en": "To go, please.",
        "move": "togo"
      },
      {
        "zh": "正準備返工。",
        "en": "Just heading to work.",
        "move": "reply"
      },
      {
        "zh": "喺度食定拎走？",
        "en": "For here or to go?",
        "move": "smalltalk"
      },
      {
        "zh": "你今日過成點？",
        "en": "How's your day going?",
        "move": "order"
      }
    ],
    "pass": 3
  },
  {
    "id": "day07",
    "day": 7,
    "zh": "週複習：留言信箱",
    "en": "Review: leaving a voicemail",
    "goal": "溫返今個禮拜，練習留一段清楚嘅電話留言。",
    "review": true,
    "who": "Voicemail",
    "whoZh": "留言信箱",
    "place": "留言信箱",
    "role": {
      "ai": "a clinic receptionist returning your voicemail",
      "you": "explain why you called and book a time",
      "opener": "Hi, this is Linda from Dr. Patel's office returning your call."
    },
    "dialogue": [
      {
        "s": "T",
        "en": "You've reached Dr. Patel's office. Please leave a message after the tone.",
        "zh": "你打咗嚟 Patel 醫生診所，請喺嘟一聲之後留言。"
      },
      {
        "s": "Y",
        "en": "Hi, this is Ka Wai Wong calling. My number is 416-555-0123.",
        "zh": "你好，我係 Ka Wai Wong，我電話係 416-555-0123。"
      },
      {
        "s": "Y",
        "en": "I'm calling to book an appointment for next week.",
        "zh": "我打嚟想約下星期睇醫生。"
      },
      {
        "s": "Y",
        "en": "Mornings work best for me.",
        "zh": "朝早對我嚟講最方便。"
      },
      {
        "s": "Y",
        "en": "Please give me a call back when you get a chance. Thanks!",
        "zh": "有空請覆我電話。多謝！"
      }
    ],
    "chunks": [
      {
        "en": "This is Ka Wai calling.",
        "zh": "我係 Ka Wai（打電話介紹自己）。",
        "blank": "calling"
      },
      {
        "en": "My number is 416-555-0123.",
        "zh": "我電話號碼係 416-555-0123。",
        "blank": "number"
      },
      {
        "en": "Mornings work best for me.",
        "zh": "朝早對我最方便。",
        "blank": "best"
      },
      {
        "en": "Please give me a call back.",
        "zh": "請覆我電話。",
        "blank": "back"
      }
    ],
    "grammar": {
      "title": "讀電話號碼",
      "zh": "電話號碼一個一個數字讀，3-3-4 分組；0 可以讀 oh 或 zero。",
      "ex": [
        {
          "en": "Four-one-six, five-five-five, oh-one-two-three.",
          "zh": "416-555-0123"
        },
        {
          "en": "The area code is six-four-seven.",
          "zh": "區號係 647。"
        }
      ],
      "q": {
        "prompt": "How do people usually say 416?",
        "options": [
          "four-one-six",
          "four hundred sixteen",
          "forty-one six"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "診所留言信箱。你要留名、電話、講打嚟約診、講邊啲時間方便、請對方覆電。",
        "turns": [
          {
            "s": "T",
            "en": "You've reached Dr. Patel's office. Please leave a message after the tone."
          },
          {
            "s": "Y"
          },
          {
            "s": "Y"
          },
          {
            "s": "Y"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "診所留言信箱。你要留名、電話、講打嚟約診、講邊啲時間方便、請對方覆電。（條件有少少唔同。）",
        "change": "今次想約下個月而唔係下星期；你仍然要留完整留言。",
        "turns": [
          {
            "s": "T",
            "en": "You've reached Dr. Patel's office. Please leave a message after the tone."
          },
          {
            "s": "Y"
          },
          {
            "s": "Y"
          },
          {
            "s": "Y"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "name",
        "zh": "講自己個名",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "名",
            "any": [
              "this is ka wai",
              "im ka wai",
              "i am ka wai",
              "ka wai wong",
              "my name is"
            ]
          }
        ]
      },
      {
        "id": "number",
        "zh": "留電話號碼",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "電話",
            "any": [
              "my number is",
              "my phone",
              "416",
              "call me at",
              "reach me at"
            ]
          }
        ]
      },
      {
        "id": "purpose",
        "zh": "講打嚟做咩（約診）",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "目的",
            "any": [
              "book an appointment",
              "make an appointment",
              "calling to book",
              "need an appointment",
              "schedule"
            ]
          }
        ]
      },
      {
        "id": "prefer",
        "zh": "講邊啲時間方便",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "方便時間",
            "any": [
              "mornings work",
              "morning works",
              "afternoons work",
              "prefer morning",
              "available in the morning",
              "best for me"
            ]
          }
        ]
      },
      {
        "id": "callback",
        "zh": "請對方覆電",
        "model": [
          3
        ],
        "groups": [
          {
            "label": "覆電",
            "any": [
              "give me a call back",
              "call me back",
              "please call back",
              "return my call",
              "get back to me"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我係 Ka Wai。",
        "en": "This is Ka Wai calling.",
        "move": "name"
      },
      {
        "zh": "朝早對我最方便。",
        "en": "Mornings work best for me.",
        "move": "prefer"
      },
      {
        "zh": "請覆我電話。",
        "en": "Please give me a call back.",
        "move": "callback"
      },
      {
        "zh": "我電話號碼係 416-555-0123。",
        "en": "My number is 416-555-0123.",
        "move": "number"
      }
    ],
    "pass": 4
  },
  {
    "id": "day08",
    "day": 8,
    "zh": "打俾房東報修",
    "en": "Calling the landlord about a repair",
    "goal": "打電話講屋企邊度壞咗，叫房東搵人嚟整。",
    "review": false,
    "who": "Landlord",
    "whoZh": "房東",
    "place": "Unit 504",
    "role": {
      "ai": "your landlord or building superintendent",
      "you": "report a leaking sink and ask them to send someone",
      "opener": "Hello, this is Mike."
    },
    "dialogue": [
      {
        "s": "Y",
        "en": "Hi Mike, it's Ka Wai from unit 504.",
        "zh": "Mike 你好，我係 504 嘅 Ka Wai。"
      },
      {
        "s": "T",
        "en": "Hey, what's up?",
        "zh": "你好，咩事？"
      },
      {
        "s": "Y",
        "en": "The kitchen sink is leaking, and it's getting worse.",
        "zh": "廚房個洗碗盆漏水，越嚟越嚴重。"
      },
      {
        "s": "T",
        "en": "Oh no. When did it start?",
        "zh": "唔係嘛，幾時開始？"
      },
      {
        "s": "Y",
        "en": "Yesterday. Could you send someone to take a look?",
        "zh": "尋日開始。你可唔可以搵人嚟睇吓？"
      },
      {
        "s": "T",
        "en": "Sure, I'll call the plumber and get back to you.",
        "zh": "冇問題，我打俾水喉師傅再覆你。"
      }
    ],
    "chunks": [
      {
        "en": "It's Ka Wai from unit 504.",
        "zh": "我係 504 室嘅 Ka Wai。",
        "blank": "unit"
      },
      {
        "en": "The sink is leaking.",
        "zh": "洗碗盆漏水。",
        "blank": "leaking"
      },
      {
        "en": "It's getting worse.",
        "zh": "越嚟越差。",
        "blank": "worse"
      },
      {
        "en": "Could you send someone to take a look?",
        "zh": "可唔可以搵人嚟睇吓？",
        "blank": "look"
      }
    ],
    "grammar": {
      "title": "get + 比較級",
      "zh": "getting + 比較級 = 越嚟越…：getting worse / getting colder。",
      "ex": [
        {
          "en": "The noise is getting louder.",
          "zh": "啲聲越嚟越大。"
        },
        {
          "en": "It's getting better.",
          "zh": "開始好返。"
        }
      ],
      "q": {
        "prompt": "The leak is getting ___.",
        "options": [
          "bigger",
          "big",
          "biggest"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打俾房東 Mike：報單位、講廚房洗碗盆漏水而且越嚟越嚴重、講幾時開始、請佢搵人嚟睇。",
        "turns": [
          {
            "s": "A",
            "en": "Hello, this is Mike."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Hey, what's up?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh no. When did it start?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure, I'll call the plumber and get back to you."
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打俾房東 Mike：報單位、講廚房洗碗盆漏水而且越嚟越嚴重、講幾時開始、請佢搵人嚟睇。（條件有少少唔同。）",
        "change": "問題由洗碗盆漏水變成暖氣唔暖；你一樣要報修。",
        "turns": [
          {
            "s": "T",
            "en": "Hey, what's up?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh no. When did it start?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure, I'll call someone and get back to you."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "intro",
        "zh": "報名同單位",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "名",
            "any": [
              "ka wai",
              "its ka wai",
              "this is ka wai",
              "im ka wai"
            ]
          },
          {
            "label": "單位",
            "any": [
              "unit 504",
              "504",
              "apartment 504",
              "apt 504"
            ]
          }
        ]
      },
      {
        "id": "problem",
        "zh": "講邊度壞／咩問題",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "問題",
            "any": [
              "leaking",
              "leak",
              "sink",
              "heat",
              "heating",
              "not working",
              "broken",
              "faucet",
              "pipe"
            ]
          }
        ]
      },
      {
        "id": "worse",
        "zh": "講越嚟越差／嚴重",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "惡化",
            "any": [
              "getting worse",
              "getting colder",
              "worse",
              "more and more",
              "really bad"
            ]
          }
        ]
      },
      {
        "id": "when",
        "zh": "講幾時開始（要具體時間片語）",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "開始時間",
            "any": [
              "yesterday",
              "day before yesterday",
              "last night",
              "two days ago",
              "this morning",
              "it started",
              "started yesterday",
              "since yesterday"
            ]
          }
        ]
      },
      {
        "id": "request",
        "zh": "請房東搵人嚟睇",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "請求",
            "any": [
              "could you",
              "can you",
              "would you",
              "please",
              "is it possible",
              "id like",
              "i would like"
            ]
          },
          {
            "label": "搵人嚟睇／整",
            "any": [
              "send someone",
              "send somebody",
              "take a look",
              "look at it",
              "check it",
              "fix",
              "repair",
              "come by",
              "plumber"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我係 504 室嘅 Ka Wai。",
        "en": "It's Ka Wai from unit 504.",
        "move": "intro"
      },
      {
        "zh": "洗碗盆漏水。",
        "en": "The sink is leaking.",
        "move": "problem"
      },
      {
        "zh": "越嚟越差。",
        "en": "It's getting worse.",
        "move": "worse"
      },
      {
        "zh": "可唔可以搵人嚟睇吓？",
        "en": "Could you send someone to take a look?",
        "move": "request"
      },
      {
        "zh": "尋日開始。",
        "en": "It started yesterday.",
        "move": "when"
      }
    ],
    "pass": 4
  },
  {
    "id": "day09",
    "day": 9,
    "zh": "約師傅上門",
    "en": "Booking a contractor",
    "goal": "同師傅約一個時間段，講點樣入大廈。",
    "review": false,
    "who": "Contractor",
    "whoZh": "師傅",
    "place": "屋企等師傅",
    "role": {
      "ai": "a plumber calling to set up a visit",
      "you": "agree on a time window and give access details",
      "opener": "Hi, this is Dave from City Plumbing. I hear you've got a leak?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hi, this is Dave from City Plumbing. Mike asked me to call you.",
        "zh": "你好，我係 City Plumbing 嘅 Dave，Mike 叫我打俾你。"
      },
      {
        "s": "Y",
        "en": "Thanks for calling. When can you come by?",
        "zh": "多謝你打嚟。你幾時可以過嚟？"
      },
      {
        "s": "T",
        "en": "I can come tomorrow between one and three.",
        "zh": "我聽日一點到三點之間可以嚟。"
      },
      {
        "s": "Y",
        "en": "That works. Could you text me when you're on your way?",
        "zh": "得。你出發嗰陣可唔可以 text 我？"
      },
      {
        "s": "T",
        "en": "Sure thing. What's the buzzer code?",
        "zh": "冇問題。對講機號碼係幾多？"
      },
      {
        "s": "Y",
        "en": "It's 504. I'll be home all afternoon.",
        "zh": "係 504。我成個下晝都喺屋企。"
      }
    ],
    "chunks": [
      {
        "en": "When can you come by?",
        "zh": "你幾時可以過嚟？",
        "blank": "by"
      },
      {
        "en": "between one and three",
        "zh": "一點至三點之間",
        "blank": "between"
      },
      {
        "en": "Could you text me when you're on your way?",
        "zh": "你出發時可唔可以 text 我？",
        "blank": "way"
      },
      {
        "en": "I'll be home all afternoon.",
        "zh": "我成個下晝都喺屋企。",
        "blank": "home"
      }
    ],
    "grammar": {
      "title": "when + 現在式講將來",
      "zh": "講將來嘅「當…嘅時候」，when 後面用現在式：when you're on your way（唔講 when you will be）。",
      "ex": [
        {
          "en": "Call me when you get here.",
          "zh": "到咗打俾我。"
        },
        {
          "en": "I'll pay when the job is done.",
          "zh": "搞掂先俾錢。"
        }
      ],
      "q": {
        "prompt": "Text me when you ___ here.",
        "options": [
          "get",
          "will get",
          "got"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "水喉匠 Dave 打嚟約上門。你要問幾時嚟、同意時間段、叫佢出發時 text、講單位同你會喺屋企。",
        "turns": [
          {
            "s": "T",
            "en": "Hi, this is Dave from City Plumbing. Mike asked me to call you."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I can come tomorrow between one and three."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure thing. What's the buzzer code?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "水喉匠 Dave 打嚟約上門。你要問幾時嚟、同意時間段、叫佢出發時 text、講單位同你會喺屋企。（條件有少少唔同。）",
        "change": "對方時間由聽日 1–3 點改做聽日 10–12 點；buzzer 問題照舊。",
        "turns": [
          {
            "s": "T",
            "en": "Hi, this is Dave from City Plumbing. Mike asked me to call you."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I can come tomorrow between ten and twelve."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure thing. What's the buzzer code?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "when",
        "zh": "問對方幾時可以過嚟",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "幾時嚟",
            "any": [
              "when can you",
              "what time",
              "come by",
              "come over",
              "available"
            ]
          }
        ]
      },
      {
        "id": "accept",
        "zh": "接受時間段",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "接受",
            "any": [
              "that works",
              "sounds good",
              "perfect",
              "okay",
              "sure",
              "yes"
            ]
          }
        ]
      },
      {
        "id": "text",
        "zh": "叫對方出發時 text",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "text",
            "any": [
              "text me",
              "message me",
              "let me know when",
              "on your way"
            ]
          }
        ]
      },
      {
        "id": "unit",
        "zh": "講單位號碼",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "單位",
            "any": [
              "504",
              "unit 504",
              "apartment"
            ]
          }
        ]
      },
      {
        "id": "home",
        "zh": "講你會喺屋企",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "喺屋企",
            "any": [
              "ill be home",
              "i will be home",
              "ill be here",
              "i will be here",
              "home all",
              "around"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "你幾時可以過嚟？",
        "en": "When can you come by?",
        "move": "when"
      },
      {
        "zh": "你出發嗰陣可唔可以 text 我？",
        "en": "Could you text me when you're on your way?",
        "move": "text"
      },
      {
        "zh": "我成個下晝都喺屋企。",
        "en": "I'll be home all afternoon.",
        "move": "home"
      },
      {
        "zh": "一點至三點之間",
        "en": "between one and three",
        "move": "accept"
      }
    ],
    "pass": 4
  },
  {
    "id": "day10",
    "day": 10,
    "zh": "師傅遲到要改時間",
    "en": "The contractor is running late",
    "goal": "對方遲到時，問清楚幾點到，唔得就改期。",
    "review": false,
    "who": "Contractor",
    "whoZh": "師傅",
    "place": "電話改約師傅",
    "role": {
      "ai": "a contractor who is running late",
      "you": "find out the new time and reschedule if it doesn't work for you",
      "opener": "Hey, it's Dave. Bad news, I'm running late."
    },
    "dialogue": [
      {
        "s": "Y",
        "en": "Hi Dave, it's Ka Wai. Are you still coming today?",
        "zh": "Dave 你好，我係 Ka Wai。你今日仲會唔會嚟？"
      },
      {
        "s": "T",
        "en": "Sorry, I'm running late. My last job took longer.",
        "zh": "唔好意思，我遲咗，上一單做耐咗。"
      },
      {
        "s": "Y",
        "en": "No worries. Roughly what time do you think?",
        "zh": "唔緊要。你估大概幾點？"
      },
      {
        "s": "T",
        "en": "Probably around four thirty. Is that okay?",
        "zh": "大概四點半，得唔得？"
      },
      {
        "s": "Y",
        "en": "I have to leave by five. Could we do tomorrow instead?",
        "zh": "我五點前要走。不如改聽日？"
      },
      {
        "s": "T",
        "en": "Sure, tomorrow at one. Sorry about that.",
        "zh": "好，聽日一點。唔好意思。"
      }
    ],
    "chunks": [
      {
        "en": "Are you still coming today?",
        "zh": "你今日仲嚟唔嚟？",
        "blank": "still"
      },
      {
        "en": "I'm running late.",
        "zh": "我遲咗／會遲。",
        "blank": "running"
      },
      {
        "en": "Roughly what time?",
        "zh": "大概幾點？",
        "blank": "Roughly"
      },
      {
        "en": "Could we do tomorrow instead?",
        "zh": "不如改聽日？",
        "blank": "instead"
      }
    ],
    "grammar": {
      "title": "by = 最遲喺…之前",
      "zh": "I have to leave by 5 = 我五點之前要走。by 講期限，until 講一直到。",
      "ex": [
        {
          "en": "I need it fixed by Friday.",
          "zh": "星期五前要整好。"
        },
        {
          "en": "Please call me by noon.",
          "zh": "中午前打俾我。"
        }
      ],
      "q": {
        "prompt": "I have to leave ___ 5 p.m.",
        "options": [
          "by",
          "until",
          "on"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "Dave 話會遲到。你要確認佢仲嚟唔嚟、問大概幾點、如果五點前要走就改聽日。",
        "turns": [
          {
            "s": "A",
            "en": "Hey, it's Dave. Bad news, I'm running late."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sorry, I'm running late. My last job took longer."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Probably around four thirty. Is that okay?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure, tomorrow at one. Sorry about that."
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "Dave 話會遲到。你要確認佢仲嚟唔嚟、問大概幾點、如果五點前要走就改聽日。（條件有少少唔同。）",
        "change": "對方改口大概五點半先到；你仍然要問清楚同提出改期。",
        "turns": [
          {
            "s": "T",
            "en": "Sorry, I'm running late. My last job took longer."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Probably around five thirty. Is that okay?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure, tomorrow at one. Sorry about that."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "still",
        "zh": "問仲會唔會嚟",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "仲嚟",
            "any": [
              "still coming",
              "are you coming",
              "coming today",
              "on your way"
            ]
          }
        ]
      },
      {
        "id": "roughly",
        "zh": "問大概幾點",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "大概幾點",
            "any": [
              "roughly what time",
              "what time",
              "about what time",
              "eta",
              "how late"
            ]
          }
        ]
      },
      {
        "id": "constraint",
        "zh": "講自己時間限制",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "限制",
            "any": [
              "leave by",
              "have to leave",
              "need to leave",
              "not free after",
              "by five",
              "until"
            ]
          }
        ]
      },
      {
        "id": "resched",
        "zh": "提出改聽日／另一時間",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "改期",
            "any": [
              "tomorrow instead",
              "reschedule",
              "another day",
              "different time",
              "could we do"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "你今日仲嚟唔嚟？",
        "en": "Are you still coming today?",
        "move": "still"
      },
      {
        "zh": "大概幾點？",
        "en": "Roughly what time?",
        "move": "roughly"
      },
      {
        "zh": "不如改聽日？",
        "en": "Could we do tomorrow instead?",
        "move": "resched"
      },
      {
        "zh": "我遲咗／會遲。",
        "en": "I'm running late.",
        "move": "constraint"
      }
    ],
    "pass": 3
  },
  {
    "id": "day11",
    "day": 11,
    "zh": "喺電梯同鄰居傾兩句",
    "en": "Elevator chat with a neighbour",
    "goal": "識新鄰居：自我介紹、問兩句、自然咁講再見。",
    "review": false,
    "who": "Neighbour",
    "whoZh": "鄰居",
    "place": "電梯",
    "role": {
      "ai": "a new neighbour you meet in the elevator",
      "you": "introduce yourself, chat briefly and end naturally",
      "opener": "Hi! I don't think we've met. I just moved in."
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hi! I don't think we've met. I just moved into 702.",
        "zh": "你好！我哋好似未見過。我啱啱搬入 702。"
      },
      {
        "s": "Y",
        "en": "Oh, welcome! I'm Ka Wai, from 504.",
        "zh": "哦，歡迎！我係 504 嘅 Ka Wai。"
      },
      {
        "s": "T",
        "en": "Nice to meet you. How long have you lived here?",
        "zh": "好高興認識你。你住咗喺度幾耐？"
      },
      {
        "s": "Y",
        "en": "About two years. It's a pretty quiet building.",
        "zh": "大概兩年。呢棟樓幾靜。"
      },
      {
        "s": "T",
        "en": "Good to know. Any tips for the area?",
        "zh": "好呀。附近有冇咩推介？"
      },
      {
        "s": "Y",
        "en": "The bakery on the corner is great. This is my floor. See you around!",
        "zh": "街角間麵包舖好正。我到喇，遲啲見！"
      }
    ],
    "chunks": [
      {
        "en": "I don't think we've met.",
        "zh": "我哋好似未見過。",
        "blank": "met"
      },
      {
        "en": "How long have you lived here?",
        "zh": "你住咗喺度幾耐？",
        "blank": "long"
      },
      {
        "en": "It's a pretty quiet building.",
        "zh": "呢棟樓幾靜。",
        "blank": "quiet"
      },
      {
        "en": "See you around!",
        "zh": "遲啲見！",
        "blank": "around"
      }
    ],
    "grammar": {
      "title": "How long have you…?",
      "zh": "How long have you + 過去分詞？問「做咗幾耐」。答 for + 時間。",
      "ex": [
        {
          "en": "How long have you worked there?",
          "zh": "你喺嗰度做咗幾耐？"
        },
        {
          "en": "I've lived here for two years.",
          "zh": "我住咗兩年。"
        }
      ],
      "q": {
        "prompt": "How long have you ___ in Toronto?",
        "options": [
          "lived",
          "live",
          "living"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "電梯遇到新鄰居。你歡迎佢、介紹自己同單位、講住咗幾耐、俾一個地區 tip、自然道別。",
        "turns": [
          {
            "s": "T",
            "en": "Hi! I don't think we've met. I just moved into 702."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Nice to meet you. How long have you lived here?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Good to know. Any tips for the area?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "電梯遇到新鄰居。你歡迎佢、介紹自己同單位、講住咗幾耐、俾一個地區 tip、自然道別。（條件有少少唔同。）",
        "change": "對方住 702 改做 801；問 tip 時你仍然要介紹同道別。",
        "turns": [
          {
            "s": "T",
            "en": "Hi! I don't think we've met. I just moved into 801."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Nice to meet you. How long have you lived here?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Good to know. Any tips for the area?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "welcome",
        "zh": "歡迎／打招呼",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "歡迎",
            "any": [
              "welcome",
              "nice to meet",
              "hi",
              "hey",
              "hello"
            ]
          }
        ]
      },
      {
        "id": "intro",
        "zh": "介紹自己同單位",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "介紹",
            "any": [
              "im ka wai",
              "i am ka wai",
              "my name",
              "from 504",
              "unit 504",
              "504"
            ]
          }
        ]
      },
      {
        "id": "howlong",
        "zh": "答住咗幾耐／樓況",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "幾耐／樓況",
            "any": [
              "years",
              "year",
              "months",
              "quiet",
              "lived here",
              "about two"
            ]
          }
        ]
      },
      {
        "id": "tip",
        "zh": "俾一個地區建議",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "建議",
            "any": [
              "bakery",
              "coffee",
              "park",
              "restaurant",
              "corner",
              "recommend",
              "try"
            ]
          }
        ]
      },
      {
        "id": "bye",
        "zh": "自然道別",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "道別",
            "any": [
              "see you around",
              "see you",
              "this is my floor",
              "nice meeting",
              "bye",
              "take care"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "歡迎！我係 504 嘅 Ka Wai。",
        "en": "Welcome! I'm Ka Wai, from 504.",
        "move": "intro"
      },
      {
        "zh": "呢棟樓幾靜。",
        "en": "It's a pretty quiet building.",
        "move": "howlong"
      },
      {
        "zh": "遲啲見！",
        "en": "See you around!",
        "move": "bye"
      },
      {
        "zh": "我哋好似未見過。",
        "en": "I don't think we've met.",
        "move": "welcome"
      },
      {
        "zh": "你住咗喺度幾耐？",
        "en": "How long have you lived here?",
        "move": "tip"
      }
    ],
    "pass": 4
  },
  {
    "id": "day12",
    "day": 12,
    "zh": "打去客服（上網問題）",
    "en": "Calling customer service",
    "goal": "打去電訊公司客服，講清楚問題同你試過咩。",
    "review": false,
    "who": "Agent",
    "whoZh": "客服",
    "place": "電訊客服",
    "role": {
      "ai": "an internet company customer service agent",
      "you": "explain that your internet keeps disconnecting and get it fixed",
      "opener": "Thanks for calling Northline Internet. My name is Priya. How can I help you today?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Thanks for calling. My name is Priya. How can I help you today?",
        "zh": "多謝你致電，我係 Priya，今日有咩可以幫你？"
      },
      {
        "s": "Y",
        "en": "Hi, my internet keeps cutting out.",
        "zh": "你好，我啲網成日斷線。"
      },
      {
        "s": "T",
        "en": "I'm sorry to hear that. Can I have the account holder's name?",
        "zh": "唔好意思。戶主叫咩名？"
      },
      {
        "s": "Y",
        "en": "It's under Ka Wai Wong.",
        "zh": "用 Ka Wai Wong 個名。"
      },
      {
        "s": "T",
        "en": "Thanks. Have you tried restarting the modem?",
        "zh": "多謝。你試過重開 modem 未？"
      },
      {
        "s": "Y",
        "en": "Yes, twice. It still drops every hour.",
        "zh": "試過兩次，都係每個鐘斷一次。"
      }
    ],
    "chunks": [
      {
        "en": "My internet keeps cutting out.",
        "zh": "我啲網成日斷。",
        "blank": "keeps"
      },
      {
        "en": "It's under Ka Wai Wong.",
        "zh": "用 Ka Wai Wong 個名登記。",
        "blank": "under"
      },
      {
        "en": "Have you tried restarting it?",
        "zh": "你試過重開未？",
        "blank": "restarting"
      },
      {
        "en": "It still drops every hour.",
        "zh": "都係每個鐘斷一次。",
        "blank": "still"
      }
    ],
    "grammar": {
      "title": "keep + -ing",
      "zh": "keep + 動詞-ing = 不斷／成日：keeps cutting out, keeps ringing。",
      "ex": [
        {
          "en": "The phone keeps ringing.",
          "zh": "電話不停響。"
        },
        {
          "en": "My laptop keeps freezing.",
          "zh": "我部電腦成日當機。"
        }
      ],
      "q": {
        "prompt": "The Wi-Fi keeps ___.",
        "options": [
          "disconnecting",
          "disconnect",
          "to disconnect"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打去 Northline Internet：講網成日斷、帳戶名、你試過重開仍然每個鐘斷。",
        "turns": [
          {
            "s": "T",
            "en": "Thanks for calling. My name is Priya. How can I help you today?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I'm sorry to hear that. Can I have the account holder's name?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks. Have you tried restarting the modem?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打去 Northline Internet：講網成日斷、帳戶名、你試過重開仍然每個鐘斷。（條件有少少唔同。）",
        "change": "對方改問有冇試過重置 router；你仍然要講問題同帳戶。",
        "turns": [
          {
            "s": "T",
            "en": "Thanks for calling. My name is Priya. How can I help you today?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I'm sorry to hear that. Can I have the account holder's name?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks. Have you tried resetting the router?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "problem",
        "zh": "講網絡問題",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "斷線",
            "any": [
              "cutting out",
              "keeps disconnecting",
              "internet",
              "wifi",
              "drops",
              "keeps dropping",
              "connection"
            ]
          }
        ]
      },
      {
        "id": "account",
        "zh": "講帳戶名",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "帳戶",
            "any": [
              "under ka wai",
              "ka wai wong",
              "account",
              "my name is"
            ]
          }
        ]
      },
      {
        "id": "tried",
        "zh": "講試過咩",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "試過",
            "any": [
              "restart",
              "restarted",
              "reset",
              "tried",
              "twice",
              "already"
            ]
          }
        ]
      },
      {
        "id": "still",
        "zh": "講仍然有問題／幾密斷",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "仍然",
            "any": [
              "still",
              "every hour",
              "keeps",
              "drops",
              "not fixed"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我啲網成日斷。",
        "en": "My internet keeps cutting out.",
        "move": "problem"
      },
      {
        "zh": "用 Ka Wai Wong 個名。",
        "en": "It's under Ka Wai Wong.",
        "move": "account"
      },
      {
        "zh": "都係每個鐘斷一次。",
        "en": "It still drops every hour.",
        "move": "still"
      },
      {
        "zh": "你試過重開未？",
        "en": "Have you tried restarting it?",
        "move": "tried"
      }
    ],
    "pass": 3
  },
  {
    "id": "day13",
    "day": 13,
    "zh": "電話選單、等候同參考編號",
    "en": "Phone menus, hold and reference numbers",
    "goal": "應付按鍵選單、hold 好耐、斷線，記得攞參考編號。",
    "review": false,
    "who": "Agent",
    "whoZh": "客服",
    "place": "客服 hold 線",
    "role": {
      "ai": "a customer service agent answering after a long hold",
      "you": "explain the problem, get a reference number and ask for a call back if disconnected",
      "opener": "Thanks for holding. Sorry about the wait. How can I help?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "For billing, press two. To speak to an agent, press zero.",
        "zh": "查詢賬單請按 2，同職員傾請按 0。"
      },
      {
        "s": "Y",
        "en": "Hi, I was on hold for thirty minutes and got cut off.",
        "zh": "你好，我等咗半個鐘之後俾人斷咗線。"
      },
      {
        "s": "T",
        "en": "I'm sorry about that. Let me pull up your account.",
        "zh": "好抱歉，等我開你個戶口睇吓。"
      },
      {
        "s": "Y",
        "en": "Could I get a reference number for this call?",
        "zh": "可唔可以俾今次通話嘅參考編號我？"
      },
      {
        "s": "T",
        "en": "Of course. It's C as in Charlie, 4-8-1-9.",
        "zh": "當然，係 Charlie 嘅 C，4819。"
      },
      {
        "s": "Y",
        "en": "Thanks. If we get disconnected, can you call me back?",
        "zh": "多謝。如果斷線你可唔可以打返俾我？"
      }
    ],
    "chunks": [
      {
        "en": "I was on hold for thirty minutes.",
        "zh": "我 hold 咗半個鐘。",
        "blank": "hold"
      },
      {
        "en": "I got cut off.",
        "zh": "我俾人斷咗線。",
        "blank": "cut"
      },
      {
        "en": "Could I get a reference number?",
        "zh": "可唔可以俾個參考編號我？",
        "blank": "reference"
      },
      {
        "en": "If we get disconnected, can you call me back?",
        "zh": "如果斷線，你可唔可以打返俾我？",
        "blank": "disconnected"
      }
    ],
    "grammar": {
      "title": "get + 過去分詞",
      "zh": "口語講「俾人…咗」：got cut off, got transferred, got charged。",
      "ex": [
        {
          "en": "I got transferred three times.",
          "zh": "我俾人轉駁咗三次。"
        },
        {
          "en": "I got charged twice.",
          "zh": "我俾人收咗兩次錢。"
        }
      ],
      "q": {
        "prompt": "I ___ transferred twice already.",
        "options": [
          "got",
          "get",
          "getting"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "你 hold 咗好耐又斷線。再接通之後要解釋、攞參考編號、問斷線可唔可以打返俾你。",
        "turns": [
          {
            "s": "T",
            "en": "For billing, press two. To speak to an agent, press zero."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I'm sorry about that. Let me pull up your account."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Of course. It's C as in Charlie, 4-8-1-9."
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "你 hold 咗好耐又斷線。再接通之後要解釋、攞參考編號、問斷線可唔可以打返俾你。（條件有少少唔同。）",
        "change": "參考編號字母由 C as in Charlie 變成 R as in Romeo（對方會講）；你仍然要攞編號同問 callback。",
        "turns": [
          {
            "s": "T",
            "en": "For billing, press two. To speak to an agent, press zero."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I'm sorry about that. Let me pull up your account."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Of course. It's R as in Romeo, 7-2-3-5."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "hold",
        "zh": "講 hold 咗幾耐／斷線",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "hold／斷線",
            "any": [
              "on hold",
              "cut off",
              "disconnected",
              "thirty minutes",
              "half an hour",
              "waiting"
            ]
          }
        ]
      },
      {
        "id": "ref",
        "zh": "攞參考編號",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "參考編號",
            "any": [
              "reference number",
              "reference",
              "case number",
              "ticket number",
              "confirmation number"
            ]
          }
        ]
      },
      {
        "id": "callback",
        "zh": "問斷線可唔可以打返俾你",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "callback",
            "any": [
              "call me back",
              "call back",
              "if we get disconnected",
              "if i get cut off",
              "get disconnected"
            ]
          }
        ]
      },
      {
        "id": "thanks",
        "zh": "禮貌收尾／多謝",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "多謝",
            "any": [
              "thanks",
              "thank you",
              "appreciate"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我 hold 咗半個鐘之後俾人斷咗線。",
        "en": "I was on hold for thirty minutes and got cut off.",
        "move": "hold"
      },
      {
        "zh": "可唔可以俾個參考編號我？",
        "en": "Could I get a reference number?",
        "move": "ref"
      },
      {
        "zh": "如果斷線你可唔可以打返俾我？",
        "en": "If we get disconnected, can you call me back?",
        "move": "callback"
      },
      {
        "zh": "我 hold 咗半個鐘。",
        "en": "I was on hold for thirty minutes.",
        "move": "thanks"
      },
      {
        "zh": "我俾人斷咗線。",
        "en": "I got cut off.",
        "move": "hold"
      }
    ],
    "pass": 3
  },
  {
    "id": "day14",
    "day": 14,
    "zh": "週複習：有禮貌咁投訴",
    "en": "Review: complaining politely",
    "goal": "溫返今個禮拜，練習冷靜咁投訴同提出要求。",
    "review": true,
    "who": "Supervisor",
    "whoZh": "主管",
    "place": "客服主管",
    "role": {
      "ai": "a customer service supervisor",
      "you": "calmly complain about a repeated problem and ask for a fix and a credit",
      "opener": "Hi, this is Jordan, a supervisor. I understand you've had some trouble?"
    },
    "dialogue": [
      {
        "s": "Y",
        "en": "Hi, I'd like to speak to a supervisor, please.",
        "zh": "你好，我想同主管傾。"
      },
      {
        "s": "T",
        "en": "Speaking. What seems to be the problem?",
        "zh": "我就係，有咩問題？"
      },
      {
        "s": "Y",
        "en": "I've called three times about the same issue, and it's still not fixed.",
        "zh": "同一個問題我打咗三次，仲未整好。"
      },
      {
        "s": "T",
        "en": "I'm really sorry. Let me see what I can do.",
        "zh": "真係好抱歉，等我睇吓可以點做。"
      },
      {
        "s": "Y",
        "en": "I understand it's not your fault, but I'd appreciate a credit on my bill.",
        "zh": "我明白唔係你錯，但希望可以喺張單扣返啲錢。"
      },
      {
        "s": "T",
        "en": "That's fair. I'll add a credit and book a technician.",
        "zh": "合理。我幫你加 credit 同約技術員。"
      }
    ],
    "chunks": [
      {
        "en": "I'd like to speak to a supervisor.",
        "zh": "我想同主管傾。",
        "blank": "supervisor"
      },
      {
        "en": "It's still not fixed.",
        "zh": "仲未整好。",
        "blank": "fixed"
      },
      {
        "en": "I understand it's not your fault.",
        "zh": "我明白唔係你錯。",
        "blank": "fault"
      },
      {
        "en": "I'd appreciate a credit on my bill.",
        "zh": "希望可以喺張單扣返啲錢。",
        "blank": "appreciate"
      }
    ],
    "grammar": {
      "title": "I'd appreciate… / I'd like…",
      "zh": "用 would（'d）令要求更客氣。投訴時語氣冷靜，要求具體。",
      "ex": [
        {
          "en": "I'd appreciate a call back today.",
          "zh": "希望今日可以覆我。"
        },
        {
          "en": "I'd like this fixed this week.",
          "zh": "希望呢個禮拜整好。"
        }
      ],
      "q": {
        "prompt": "I ___ appreciate your help.",
        "options": [
          "would",
          "will to",
          "am"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "有禮貌投訴：要求同主管傾、講打咗多次未整好、理解唔係對方錯但想要 credit。",
        "turns": [
          {
            "s": "A",
            "en": "Hi, this is Jordan, a supervisor. I understand you've had some trouble?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Speaking. What seems to be the problem?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I'm really sorry. Let me see what I can do."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "That's fair. I'll add a credit and book a technician."
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "有禮貌投訴：要求同主管傾、講打咗多次未整好、理解唔係對方錯但想要 credit。（條件有少少唔同。）",
        "change": "你仍然要投訴同要求 credit；對方開場一樣係主管。",
        "turns": [
          {
            "s": "T",
            "en": "Speaking. What seems to be the problem?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I'm really sorry. Let me see what I can do."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "That's fair. I'll add a credit and book a technician."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "supervisor",
        "zh": "要求同主管傾",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "主管",
            "any": [
              "supervisor",
              "manager",
              "speak to a supervisor",
              "talk to a manager"
            ]
          }
        ]
      },
      {
        "id": "repeat",
        "zh": "講重複問題未解決",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "未解決",
            "any": [
              "three times",
              "called before",
              "same issue",
              "still not fixed",
              "not fixed",
              "again"
            ]
          }
        ]
      },
      {
        "id": "polite",
        "zh": "有禮貌／唔係怪對方",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "有禮貌",
            "any": [
              "not your fault",
              "i understand",
              "appreciate",
              "please",
              "i know"
            ]
          }
        ]
      },
      {
        "id": "credit",
        "zh": "要求 bill credit／補償",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "credit",
            "any": [
              "credit",
              "on my bill",
              "refund",
              "compensation",
              "discount"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我想同主管傾。",
        "en": "I'd like to speak to a supervisor.",
        "move": "supervisor"
      },
      {
        "zh": "仲未整好。",
        "en": "It's still not fixed.",
        "move": "repeat"
      },
      {
        "zh": "希望可以喺張單扣返啲錢。",
        "en": "I'd appreciate a credit on my bill.",
        "move": "credit"
      },
      {
        "zh": "我明白唔係你錯。",
        "en": "I understand it's not your fault.",
        "move": "polite"
      }
    ],
    "pass": 3
  },
  {
    "id": "day15",
    "day": 15,
    "zh": "同同事傾週末",
    "en": "Weekend small talk",
    "goal": "星期一最常見嘅 small talk：週末做咗咩，再反問對方。",
    "review": false,
    "who": "Coworker",
    "whoZh": "同事",
    "place": "辦公室",
    "role": {
      "ai": "a friendly coworker on Monday morning",
      "you": "talk about your weekend and ask about theirs",
      "opener": "Hey! How was your weekend?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hey Ka Wai! How was your weekend?",
        "zh": "Ka Wai！週末點呀？"
      },
      {
        "s": "Y",
        "en": "Pretty good, thanks. I worked a gig on Saturday. How about you?",
        "zh": "幾好，多謝。星期六開咗場 show。你呢？"
      },
      {
        "s": "T",
        "en": "Nice! I went up north to a cottage.",
        "zh": "正喎！我去咗北面住 cottage。"
      },
      {
        "s": "Y",
        "en": "Oh, that sounds amazing. Was it cold?",
        "zh": "嘩，聽落好正。凍唔凍？"
      },
      {
        "s": "T",
        "en": "Freezing, but beautiful.",
        "zh": "凍到痹，但好靚。"
      },
      {
        "s": "Y",
        "en": "Lucky you. Any plans for next weekend?",
        "zh": "你好彩。下個週末有咩計劃？"
      }
    ],
    "chunks": [
      {
        "en": "How was your weekend?",
        "zh": "週末過得點？",
        "blank": "weekend"
      },
      {
        "en": "Pretty good, thanks. How about you?",
        "zh": "幾好，多謝。你呢？",
        "blank": "about"
      },
      {
        "en": "That sounds amazing.",
        "zh": "聽落好正。",
        "blank": "sounds"
      },
      {
        "en": "Any plans for next weekend?",
        "zh": "下個週末有咩計劃？",
        "blank": "plans"
      }
    ],
    "grammar": {
      "title": "過去式講週末",
      "zh": "講做咗咩用過去式：I worked / I went / It was。不規則：go→went, have→had。",
      "ex": [
        {
          "en": "I went to a BJJ class.",
          "zh": "我去咗上 BJJ 堂。"
        },
        {
          "en": "We had a barbecue.",
          "zh": "我哋燒咗嘢食。"
        }
      ],
      "q": {
        "prompt": "Last weekend I ___ to a hockey game.",
        "options": [
          "went",
          "go",
          "gone"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "星期一同事問週末。你要答週末點、反問對方、回應佢講嘅嘢、再問下週末計劃。",
        "turns": [
          {
            "s": "T",
            "en": "Hey Ka Wai! How was your weekend?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Nice! I went up north to a cottage."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Freezing, but beautiful."
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "星期一同事問週末。你要答週末點、反問對方、回應佢講嘅嘢、再問下週末計劃。（條件有少少唔同。）",
        "change": "對方由去 cottage 改成喺市中心行街；你仍然要傾週末。",
        "turns": [
          {
            "s": "T",
            "en": "Hey Ka Wai! How was your weekend?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Nice! I just walked around downtown."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Cold, but fun."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "answer",
        "zh": "答自己週末點",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "答週末",
            "any": [
              "pretty good",
              "good",
              "not bad",
              "worked",
              "gig",
              "relaxed",
              "stayed home",
              "fine"
            ]
          }
        ]
      },
      {
        "id": "askback",
        "zh": "反問對方",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "反問",
            "any": [
              "how about you",
              "what about you",
              "and you",
              "how was yours"
            ]
          }
        ]
      },
      {
        "id": "react",
        "zh": "回應對方經歷",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "回應",
            "any": [
              "sounds",
              "amazing",
              "nice",
              "cool",
              "fun",
              "was it",
              "oh"
            ]
          }
        ]
      },
      {
        "id": "next",
        "zh": "問下週末計劃",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "下週末",
            "any": [
              "any plans",
              "next weekend",
              "this weekend",
              "plans for"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "幾好，多謝。你呢？",
        "en": "Pretty good, thanks. How about you?",
        "move": "answer"
      },
      {
        "zh": "聽落好正。",
        "en": "That sounds amazing.",
        "move": "react"
      },
      {
        "zh": "下個週末有咩計劃？",
        "en": "Any plans for next weekend?",
        "move": "next"
      },
      {
        "zh": "週末過得點？",
        "en": "How was your weekend?",
        "move": "askback"
      }
    ],
    "pass": 3
  },
  {
    "id": "day16",
    "day": 16,
    "zh": "講自己做咩工",
    "en": "Talking about your job",
    "goal": "用簡單英文解釋你做 live sound，令對話繼續落去。",
    "review": false,
    "who": "New friend",
    "whoZh": "新朋友",
    "place": "派對",
    "role": {
      "ai": "someone you just met at a friend's party",
      "you": "explain your job in simple words and keep the conversation going",
      "opener": "So, what do you do for work?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "So, what do you do for work?",
        "zh": "咁你做咩工？"
      },
      {
        "s": "Y",
        "en": "I'm a live sound tech. I mix shows at venues and events.",
        "zh": "我係現場音響技術員，喺場地同活動做混音。"
      },
      {
        "s": "T",
        "en": "Oh cool! Like concerts?",
        "zh": "嘩，好正！好似演唱會咁？"
      },
      {
        "s": "Y",
        "en": "Concerts, corporate events, conferences. A bit of everything.",
        "zh": "演唱會、公司活動、會議，乜都做少少。"
      },
      {
        "s": "T",
        "en": "Do you work for a company?",
        "zh": "你喺公司做？"
      },
      {
        "s": "Y",
        "en": "I'm self-employed, so my hours are all over the place.",
        "zh": "我自僱，所以工作時間好亂。"
      }
    ],
    "chunks": [
      {
        "en": "What do you do for work?",
        "zh": "你做咩工？",
        "blank": "work"
      },
      {
        "en": "I'm a live sound tech.",
        "zh": "我係現場音響技術員。",
        "blank": "sound"
      },
      {
        "en": "a bit of everything",
        "zh": "乜都做少少",
        "blank": "bit"
      },
      {
        "en": "My hours are all over the place.",
        "zh": "我啲工作時間好亂。",
        "blank": "place"
      }
    ],
    "grammar": {
      "title": "現在簡單式講職業",
      "zh": "講職業同習慣用現在簡單式：I mix shows. 第三人稱加 s：She works…",
      "ex": [
        {
          "en": "I usually work evenings.",
          "zh": "我通常夜晚返工。"
        },
        {
          "en": "He runs the lights.",
          "zh": "佢負責燈光。"
        }
      ],
      "q": {
        "prompt": "She ___ at a hospital.",
        "options": [
          "works",
          "work",
          "working"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "有人問你做咩工。你要用簡單英文解釋 live sound、舉例做咩活動、講自僱時間好亂。",
        "turns": [
          {
            "s": "T",
            "en": "So, what do you do for work?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh cool! Like concerts?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Do you work for a company?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "有人問你做咩工。你要用簡單英文解釋 live sound、舉例做咩活動、講自僱時間好亂。（條件有少少唔同。）",
        "change": "對方跟住問你鍾唔鍾意夜晚開工；你仍然要講清楚工作。",
        "turns": [
          {
            "s": "T",
            "en": "So, what do you do for work?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh cool! Like concerts?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Do you like working nights?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "job",
        "zh": "講自己做咩工",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "工作",
            "any": [
              "live sound",
              "sound tech",
              "mix",
              "audio",
              "technician",
              "i work"
            ]
          }
        ]
      },
      {
        "id": "examples",
        "zh": "舉例做咩活動",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "例子",
            "any": [
              "concerts",
              "corporate",
              "conferences",
              "events",
              "venues",
              "shows"
            ]
          }
        ]
      },
      {
        "id": "hours",
        "zh": "講時間／自僱",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "時間",
            "any": [
              "self-employed",
              "self employed",
              "hours",
              "all over the place",
              "freelance",
              "schedule"
            ]
          }
        ]
      },
      {
        "id": "keep",
        "zh": "令對話繼續（問返／補充）",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "繼續",
            "any": [
              "how about you",
              "what about you",
              "and you",
              "yourself",
              "nights",
              "sometimes"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我係現場音響技術員。",
        "en": "I'm a live sound tech.",
        "move": "job"
      },
      {
        "zh": "演唱會、公司活動、會議。",
        "en": "Concerts, corporate events, conferences.",
        "move": "examples"
      },
      {
        "zh": "我啲工作時間好亂。",
        "en": "My hours are all over the place.",
        "move": "hours"
      },
      {
        "zh": "你做咩工？",
        "en": "What do you do for work?",
        "move": "keep"
      },
      {
        "zh": "乜都做少少",
        "en": "a bit of everything",
        "move": "job"
      }
    ],
    "pass": 3
  },
  {
    "id": "day17",
    "day": 17,
    "zh": "約人同講計劃",
    "en": "Making plans",
    "goal": "約朋友出街，講時間，講「可能會遲」。",
    "review": false,
    "who": "Friend",
    "whoZh": "朋友",
    "place": "約朋友",
    "role": {
      "ai": "a friend inviting you out",
      "you": "check the time, say you might be late, and make a plan",
      "opener": "Hey, are you free this Friday night?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Are you free on Friday night?",
        "zh": "你星期五夜晚得唔得閒？"
      },
      {
        "s": "Y",
        "en": "I'm working until ten. What did you have in mind?",
        "zh": "我做到十點。你諗住做咩？"
      },
      {
        "s": "T",
        "en": "A few of us are getting wings after.",
        "zh": "我哋幾個之後去食雞翼。"
      },
      {
        "s": "Y",
        "en": "Sounds fun. I might be a bit late, though.",
        "zh": "好呀。不過我可能會遲少少。"
      },
      {
        "s": "T",
        "en": "No problem. Just text me when you're done.",
        "zh": "冇問題，搞掂 text 我。"
      },
      {
        "s": "Y",
        "en": "Will do. Where are you going?",
        "zh": "好。你哋去邊？"
      }
    ],
    "chunks": [
      {
        "en": "Are you free on Friday night?",
        "zh": "你星期五夜晚得唔得閒？",
        "blank": "free"
      },
      {
        "en": "What did you have in mind?",
        "zh": "你諗住做咩？",
        "blank": "mind"
      },
      {
        "en": "I might be a bit late, though.",
        "zh": "不過我可能會遲少少。",
        "blank": "might"
      },
      {
        "en": "Will do.",
        "zh": "好，會㗎（答應人）。",
        "blank": "Will"
      }
    ],
    "grammar": {
      "title": "might = 可能",
      "zh": "might + 動詞原形 = 可能（唔肯定），比 will 冇咁肯定。",
      "ex": [
        {
          "en": "I might come after work.",
          "zh": "我收工可能會嚟。"
        },
        {
          "en": "It might rain later.",
          "zh": "遲啲可能落雨。"
        }
      ],
      "q": {
        "prompt": "I'm not sure. I ___ be there by nine.",
        "options": [
          "might",
          "must to",
          "am"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "朋友約星期五夜晚。你講做到幾點、問計劃、話可能會遲、問去邊。",
        "turns": [
          {
            "s": "T",
            "en": "Are you free on Friday night?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "A few of us are getting wings after."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "No problem. Just text me when you're done."
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "朋友約星期五夜晚。你講做到幾點、問計劃、話可能會遲、問去邊。（條件有少少唔同。）",
        "change": "對方由食 wings 改成飲嘢；你仍然要講可能遲同問地點。",
        "turns": [
          {
            "s": "T",
            "en": "Are you free on Friday night?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "A few of us are getting drinks after."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "No problem. Just text me when you're done."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "constraint",
        "zh": "講自己做到幾點／忙",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "時間限制",
            "any": [
              "working until",
              "work until",
              "busy until",
              "until ten",
              "finish at"
            ]
          }
        ]
      },
      {
        "id": "ask",
        "zh": "問對方諗住做咩",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "問計劃",
            "any": [
              "what did you have in mind",
              "what are you thinking",
              "whats the plan",
              "what is the plan"
            ]
          }
        ]
      },
      {
        "id": "late",
        "zh": "講可能會遲",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "可能遲",
            "any": [
              "might be a bit late",
              "might be late",
              "running late",
              "a little late"
            ]
          }
        ]
      },
      {
        "id": "where",
        "zh": "問去邊／答應 text",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "去邊／答應",
            "any": [
              "where",
              "will do",
              "ill text",
              "i will text",
              "see you"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "你諗住做咩？",
        "en": "What did you have in mind?",
        "move": "ask"
      },
      {
        "zh": "不過我可能會遲少少。",
        "en": "I might be a bit late, though.",
        "move": "late"
      },
      {
        "zh": "好，會㗎。",
        "en": "Will do.",
        "move": "where"
      },
      {
        "zh": "你星期五夜晚得唔得閒？",
        "en": "Are you free on Friday night?",
        "move": "constraint"
      }
    ],
    "pass": 3
  },
  {
    "id": "day18",
    "day": 18,
    "zh": "喺 gym／BJJ 傾兩句",
    "en": "Small talk at the gym or BJJ",
    "goal": "同訓練拍檔傾：練咗幾耐、幾耐練一次。",
    "review": false,
    "who": "Training partner",
    "whoZh": "訓練拍檔",
    "place": "BJJ gym",
    "role": {
      "ai": "a friendly training partner at a BJJ gym",
      "you": "chat before or after class about training",
      "opener": "Hey, are you new here? I'm Chris."
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hey, are you new here?",
        "zh": "喂，你係咪新嚟？"
      },
      {
        "s": "Y",
        "en": "Kind of. I've been training for about three months.",
        "zh": "算係。我練咗大概三個月。"
      },
      {
        "s": "T",
        "en": "Nice. Want to roll after class?",
        "zh": "好呀。下堂之後一齊 roll？"
      },
      {
        "s": "Y",
        "en": "Sure, but go easy on me!",
        "zh": "好呀，不過手下留情呀！"
      },
      {
        "s": "T",
        "en": "Ha, no worries. How often do you train?",
        "zh": "哈，放心。你幾耐練一次？"
      },
      {
        "s": "Y",
        "en": "Two or three times a week, depending on work.",
        "zh": "一個禮拜兩三次，睇工作。"
      }
    ],
    "chunks": [
      {
        "en": "I've been training for three months.",
        "zh": "我練咗三個月。",
        "blank": "training"
      },
      {
        "en": "Want to roll after class?",
        "zh": "下堂之後一齊 roll？",
        "blank": "roll"
      },
      {
        "en": "Go easy on me!",
        "zh": "手下留情呀！",
        "blank": "easy"
      },
      {
        "en": "depending on work",
        "zh": "睇工作情況",
        "blank": "depending"
      }
    ],
    "grammar": {
      "title": "How often…?",
      "zh": "How often…? 問頻率。答：once a week / twice a week / three times a week。",
      "ex": [
        {
          "en": "How often do you go to the gym?",
          "zh": "你幾耐去一次 gym？"
        },
        {
          "en": "About twice a week.",
          "zh": "大概一個禮拜兩次。"
        }
      ],
      "q": {
        "prompt": "I train three ___ a week.",
        "options": [
          "times",
          "time",
          "once"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "訓練拍檔傾偈：講練咗幾耐、答應 roll 但叫手下留情、講一個禮拜練幾多次。",
        "turns": [
          {
            "s": "T",
            "en": "Hey, are you new here?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Nice. Want to roll after class?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Ha, no worries. How often do you train?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "訓練拍檔傾偈：講練咗幾耐、答應 roll 但叫手下留情、講一個禮拜練幾多次。（條件有少少唔同。）",
        "change": "對方改問你鍾意 sparring 定 drilling；你仍然要介紹自己訓練。",
        "turns": [
          {
            "s": "T",
            "en": "Hey, are you new here?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Nice. Want to roll after class?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Ha, no worries. Do you prefer sparring or drilling?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "howlong",
        "zh": "講練咗幾耐",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "幾耐",
            "any": [
              "three months",
              "months",
              "training for",
              "ive been",
              "i have been",
              "new"
            ]
          }
        ]
      },
      {
        "id": "accept",
        "zh": "答應一齊練／roll",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "答應",
            "any": [
              "sure",
              "okay",
              "yes",
              "lets",
              "let us",
              "id love",
              "down"
            ]
          }
        ]
      },
      {
        "id": "easy",
        "zh": "叫對方手下留情／客氣",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "手下留情",
            "any": [
              "go easy",
              "easy on me",
              "be careful",
              "im still learning",
              "i am still"
            ]
          }
        ]
      },
      {
        "id": "freq",
        "zh": "講一個禮拜練幾多次",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "頻率",
            "any": [
              "two or three",
              "times a week",
              "depending on work",
              "a week",
              "usually"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我練咗大概三個月。",
        "en": "I've been training for about three months.",
        "move": "howlong"
      },
      {
        "zh": "手下留情呀！",
        "en": "Go easy on me!",
        "move": "easy"
      },
      {
        "zh": "一個禮拜兩三次，睇工作。",
        "en": "Two or three times a week, depending on work.",
        "move": "freq"
      },
      {
        "zh": "我練咗三個月。",
        "en": "I've been training for three months.",
        "move": "accept"
      },
      {
        "zh": "下堂之後一齊 roll？",
        "en": "Want to roll after class?",
        "move": "howlong"
      },
      {
        "zh": "睇工作情況",
        "en": "depending on work",
        "move": "howlong"
      }
    ],
    "pass": 3
  },
  {
    "id": "day19",
    "day": 19,
    "zh": "有禮貌咁收尾",
    "en": "Ending a conversation politely",
    "goal": "對方講唔停時，點樣客氣咁收尾。",
    "review": false,
    "who": "Neighbour",
    "whoZh": "鄰居",
    "place": "走廊",
    "role": {
      "ai": "a very chatty neighbour who keeps talking",
      "you": "end the conversation politely",
      "opener": "Oh hi! You won't believe what happened to me this week…"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "…and then my cousin moved to Calgary, so…",
        "zh": "……跟住我表哥搬咗去卡加利，所以……"
      },
      {
        "s": "Y",
        "en": "Wow, that's a big move. Well, I don't want to keep you.",
        "zh": "嘩，搬得幾遠。咁我唔阻你喇。"
      },
      {
        "s": "T",
        "en": "Oh, it's fine! I talk too much.",
        "zh": "唔緊要！我講得太多。"
      },
      {
        "s": "Y",
        "en": "Not at all. It was nice chatting with you.",
        "zh": "唔會。同你傾偈好開心。"
      },
      {
        "s": "T",
        "en": "You too. Have a good night!",
        "zh": "你都係，晚安！"
      },
      {
        "s": "Y",
        "en": "You too. Talk to you later!",
        "zh": "你都係，遲啲再傾！"
      }
    ],
    "chunks": [
      {
        "en": "I don't want to keep you.",
        "zh": "我唔阻你喇（禮貌收尾）。",
        "blank": "keep"
      },
      {
        "en": "It was nice chatting with you.",
        "zh": "同你傾偈好開心。",
        "blank": "chatting"
      },
      {
        "en": "I should get going.",
        "zh": "我要走喇。",
        "blank": "going"
      },
      {
        "en": "Talk to you later!",
        "zh": "遲啲再傾！",
        "blank": "later"
      }
    ],
    "grammar": {
      "title": "用 Well… 收尾",
      "zh": "收尾先講 Well…／Anyway… 做訊號，再講理由同客氣說話。",
      "ex": [
        {
          "en": "Well, I should get going. I've got an early start.",
          "zh": "好喇，我要走喇，聽朝要早起。"
        },
        {
          "en": "Anyway, I'll let you go.",
          "zh": "總之唔阻你喇。"
        }
      ],
      "q": {
        "prompt": "Which one ends a chat politely?",
        "options": [
          "Well, I'll let you go.",
          "Stop talking now.",
          "Okay bye, go."
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "鄰居講唔停。你要客氣收尾：唔阻對方、話傾得開心、講再見。",
        "turns": [
          {
            "s": "T",
            "en": "…and then my cousin moved to Calgary, so…"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh, it's fine! I talk too much."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "You too. Have a good night!"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "鄰居講唔停。你要客氣收尾：唔阻對方、話傾得開心、講再見。（條件有少少唔同。）",
        "change": "對方講搬去 Ottawa 而唔係 Calgary；你仍然要禮貌收尾。",
        "turns": [
          {
            "s": "T",
            "en": "…and then my cousin moved to Ottawa, so…"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh, it's fine! I talk too much."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "You too. Have a good night!"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "ack",
        "zh": "先回應對方講嘅嘢",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "回應",
            "any": [
              "wow",
              "oh",
              "thats",
              "that is",
              "big move",
              "nice",
              "sounds"
            ]
          }
        ]
      },
      {
        "id": "exit",
        "zh": "禮貌表示要收尾",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "收尾",
            "any": [
              "dont want to keep you",
              "do not want to keep you",
              "should get going",
              "i should go",
              "gotta run",
              "got to run",
              "dont want to keep"
            ]
          }
        ]
      },
      {
        "id": "nice",
        "zh": "講傾得開心",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "傾得開心",
            "any": [
              "nice chatting",
              "nice talking",
              "great talking",
              "good chatting"
            ]
          }
        ]
      },
      {
        "id": "bye",
        "zh": "講再見",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "再見",
            "any": [
              "talk to you later",
              "see you",
              "take care",
              "good night",
              "bye",
              "you too"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我唔阻你喇。",
        "en": "I don't want to keep you.",
        "move": "exit"
      },
      {
        "zh": "同你傾偈好開心。",
        "en": "It was nice chatting with you.",
        "move": "nice"
      },
      {
        "zh": "遲啲再傾！",
        "en": "Talk to you later!",
        "move": "bye"
      },
      {
        "zh": "我要走喇。",
        "en": "I should get going.",
        "move": "ack"
      }
    ],
    "pass": 3
  },
  {
    "id": "day20",
    "day": 20,
    "zh": "打電話話遲到／請病假",
    "en": "Calling in late or sick",
    "goal": "開工遲到或者唔舒服，打電話通知，講清楚幾點到。",
    "review": false,
    "who": "Production manager",
    "whoZh": "製作經理",
    "place": "工作電話",
    "role": {
      "ai": "a production manager at an event venue",
      "you": "call to say you are running late (or sick) and give a new arrival time",
      "opener": "Hello, Sam speaking."
    },
    "dialogue": [
      {
        "s": "Y",
        "en": "Hi Sam, it's Ka Wai. Sorry, I'm running about twenty minutes late.",
        "zh": "Sam 你好，我係 Ka Wai。唔好意思，我會遲大概 20 分鐘。"
      },
      {
        "s": "T",
        "en": "Oh, okay. What happened?",
        "zh": "哦，好。咩事？"
      },
      {
        "s": "Y",
        "en": "There's a delay on Line 1, so I'm stuck at Union.",
        "zh": "一號線有延誤，我困咗喺 Union。"
      },
      {
        "s": "T",
        "en": "Thanks for letting me know. Load-in starts at four.",
        "zh": "多謝通知。四點開始 load-in。"
      },
      {
        "s": "Y",
        "en": "I'll be there by four fifteen at the latest.",
        "zh": "我最遲四點十五分到。"
      },
      {
        "s": "T",
        "en": "Sounds good. See you soon.",
        "zh": "好，一陣見。"
      }
    ],
    "chunks": [
      {
        "en": "I'm running about twenty minutes late.",
        "zh": "我會遲大概 20 分鐘。",
        "blank": "late"
      },
      {
        "en": "There's a delay on Line 1.",
        "zh": "一號線有延誤。",
        "blank": "delay"
      },
      {
        "en": "Thanks for letting me know.",
        "zh": "多謝你通知我。",
        "blank": "letting"
      },
      {
        "en": "at the latest",
        "zh": "最遲",
        "blank": "latest"
      }
    ],
    "grammar": {
      "title": "won't be able to",
      "zh": "請病假：I'm not feeling well, so I won't be able to make it. won't be able to = 將來做唔到。",
      "ex": [
        {
          "en": "I won't be able to make it today.",
          "zh": "我今日嚟唔到。"
        },
        {
          "en": "I'm not feeling well.",
          "zh": "我唔係幾舒服。"
        }
      ],
      "q": {
        "prompt": "Sorry, I ___ be able to come tomorrow.",
        "options": [
          "won't",
          "don't",
          "not"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打俾製作經理話遲到：道歉、講原因（TTC）、講最遲幾點到。",
        "turns": [
          {
            "s": "A",
            "en": "Hello, Sam speaking."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh, okay. What happened?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks for letting me know. Load-in starts at four."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sounds good. See you soon."
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打俾製作經理話遲到：道歉、講原因（TTC）、講最遲幾點到。（條件有少少唔同。）",
        "change": "延誤由 Line 1 改做巴士誤點；你仍然要講清楚幾點到。",
        "turns": [
          {
            "s": "T",
            "en": "Oh, okay. What happened?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks for letting me know. Load-in starts at four."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sounds good. See you soon."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "late",
        "zh": "講會遲同大概幾耐",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "遲到",
            "any": [
              "running late",
              "minutes late",
              "ill be late",
              "i will be late",
              "running about"
            ]
          }
        ]
      },
      {
        "id": "reason",
        "zh": "講原因",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "原因",
            "any": [
              "delay",
              "line 1",
              "ttc",
              "stuck",
              "traffic",
              "bus",
              "subway",
              "union"
            ]
          }
        ]
      },
      {
        "id": "eta",
        "zh": "講最遲／預計到場時間",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "到場時間",
            "any": [
              "at the latest",
              "ill be there",
              "i will be there",
              "by four",
              "fifteen",
              "around"
            ]
          }
        ]
      },
      {
        "id": "sorry",
        "zh": "道歉／多謝體諒",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "道歉",
            "any": [
              "sorry",
              "apologize",
              "thanks for",
              "thank you"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我會遲大概 20 分鐘。",
        "en": "I'm running about twenty minutes late.",
        "move": "late"
      },
      {
        "zh": "一號線有延誤。",
        "en": "There's a delay on Line 1.",
        "move": "reason"
      },
      {
        "zh": "我最遲四點十五分到。",
        "en": "I'll be there by four fifteen at the latest.",
        "move": "eta"
      },
      {
        "zh": "多謝你通知我。",
        "en": "Thanks for letting me know.",
        "move": "sorry"
      },
      {
        "zh": "最遲",
        "en": "at the latest",
        "move": "late"
      }
    ],
    "pass": 3
  },
  {
    "id": "day21",
    "day": 21,
    "zh": "週複習：一個完整工作電話",
    "en": "Review: a full work call",
    "goal": "溫返今個禮拜，接一個工作邀請電話，由開場到收尾。",
    "review": true,
    "who": "Venue coordinator",
    "whoZh": "場地統籌",
    "place": "工作邀請電話",
    "role": {
      "ai": "a venue coordinator offering you a gig",
      "you": "check your availability, ask about times and details, and close the call",
      "opener": "Hi, is this Ka Wai? This is Emma from Harbourfront Centre."
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hi, is this Ka Wai? This is Emma from Harbourfront Centre.",
        "zh": "你好，係咪 Ka Wai？我係 Harbourfront Centre 嘅 Emma。"
      },
      {
        "s": "Y",
        "en": "Speaking. Hi Emma, how are you?",
        "zh": "我就係。Emma，你好嗎？"
      },
      {
        "s": "T",
        "en": "Good, thanks. Are you available on the fourteenth for a conference?",
        "zh": "幾好，多謝。你 14 號得唔得閒做個會議？"
      },
      {
        "s": "Y",
        "en": "Let me check. Yes, I'm free that day. What time is load-in?",
        "zh": "等我睇吓。得，嗰日得閒。幾點 load-in？"
      },
      {
        "s": "T",
        "en": "Eight a.m. I'll email you the details.",
        "zh": "朝早八點。我會 email 詳情俾你。"
      },
      {
        "s": "Y",
        "en": "Perfect. Thanks for thinking of me!",
        "zh": "好。多謝你諗起我！"
      }
    ],
    "chunks": [
      {
        "en": "Are you available on the fourteenth?",
        "zh": "你 14 號得唔得閒？",
        "blank": "available"
      },
      {
        "en": "Let me check.",
        "zh": "等我睇吓。",
        "blank": "check"
      },
      {
        "en": "I'll email you the details.",
        "zh": "我 email 詳情俾你。",
        "blank": "details"
      },
      {
        "en": "Thanks for thinking of me!",
        "zh": "多謝你諗起我！",
        "blank": "thinking"
      }
    ],
    "grammar": {
      "title": "讀日期",
      "zh": "日期用序數：the 14th（the fourteenth）、the 1st、the 2nd、the 3rd、the 22nd。",
      "ex": [
        {
          "en": "Are you free on the twenty-first?",
          "zh": "你 21 號得唔得閒？"
        },
        {
          "en": "The show is on the third.",
          "zh": "Show 喺 3 號。"
        }
      ],
      "q": {
        "prompt": "How do you say “the 22nd”?",
        "options": [
          "the twenty-second",
          "the twenty-two",
          "the twenty-twoth"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "場地統籌 Emma 問你 14 號得唔得閒。你要接電話、查檔期、問 load-in 時間、多謝對方。",
        "turns": [
          {
            "s": "T",
            "en": "Hi, is this Ka Wai? This is Emma from Harbourfront Centre."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Good, thanks. Are you available on the fourteenth for a conference?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Eight a.m. I'll email you the details."
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "場地統籌 Emma 問你 14 號得唔得閒。你要接電話、查檔期、問 load-in 時間、多謝對方。（條件有少少唔同。）",
        "change": "日期由 14 號改做 21 號；load-in 由朝早 8 點改做朝早 9 點。",
        "turns": [
          {
            "s": "T",
            "en": "Hi, is this Ka Wai? This is Emma from Harbourfront Centre."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Good, thanks. Are you available on the twenty-first for a conference?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Nine a.m. I'll email you the details."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "answer",
        "zh": "接電話／打招呼",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "接電話",
            "any": [
              "speaking",
              "this is ka wai",
              "hi emma",
              "hello"
            ]
          }
        ]
      },
      {
        "id": "check",
        "zh": "話要睇吓／確認得閒",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "確認檔期",
            "any": [
              "let me check",
              "im free",
              "i am free",
              "available",
              "i can do",
              "yes"
            ]
          }
        ]
      },
      {
        "id": "details",
        "zh": "問時間／細節",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "問細節",
            "any": [
              "what time",
              "load-in",
              "load in",
              "when",
              "details"
            ]
          }
        ]
      },
      {
        "id": "thanks",
        "zh": "多謝對方諗起你",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "多謝",
            "any": [
              "thanks for thinking",
              "thank you for thinking",
              "thanks",
              "appreciate",
              "looking forward"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我就係。",
        "en": "Speaking.",
        "move": "answer"
      },
      {
        "zh": "等我睇吓。",
        "en": "Let me check.",
        "move": "check"
      },
      {
        "zh": "多謝你諗起我！",
        "en": "Thanks for thinking of me!",
        "move": "thanks"
      },
      {
        "zh": "你 14 號得唔得閒？",
        "en": "Are you available on the fourteenth?",
        "move": "details"
      },
      {
        "zh": "我 email 詳情俾你。",
        "en": "I'll email you the details.",
        "move": "answer"
      }
    ],
    "pass": 3
  },
  {
    "id": "day22",
    "day": 22,
    "zh": "TTC 延誤同陌生人傾兩句",
    "en": "TTC delays and small talk",
    "goal": "地鐵停咗，同隔籬乘客傾兩句，搵其他方法去。",
    "review": false,
    "who": "Passenger",
    "whoZh": "乘客",
    "place": "TTC 車廂",
    "role": {
      "ai": "a fellow passenger on a delayed TTC subway train",
      "you": "chat about the delay and suggest another way to go",
      "opener": "Ugh. Do you know what's going on? We haven't moved in ten minutes."
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Do you know what's going on? We haven't moved in ten minutes.",
        "zh": "你知唔知咩事？我哋十分鐘都冇郁過。"
      },
      {
        "s": "Y",
        "en": "They said there's a signal problem at St. George.",
        "zh": "佢哋話 St. George 有訊號問題。"
      },
      {
        "s": "T",
        "en": "Ugh, typical. I'm going to be late for work.",
        "zh": "唉，又係咁。我返工要遲到喇。"
      },
      {
        "s": "Y",
        "en": "Same here. Maybe take the shuttle bus?",
        "zh": "我都係。不如搭接駁巴士？"
      },
      {
        "s": "T",
        "en": "Good idea. Do you know where it stops?",
        "zh": "好主意。你知唔知喺邊度上車？"
      },
      {
        "s": "Y",
        "en": "I think it's right outside the station on Bloor.",
        "zh": "我諗係車站出面 Bloor 街。"
      }
    ],
    "chunks": [
      {
        "en": "Do you know what's going on?",
        "zh": "你知唔知發生咩事？",
        "blank": "going"
      },
      {
        "en": "There's a signal problem.",
        "zh": "有訊號問題。",
        "blank": "signal"
      },
      {
        "en": "Same here.",
        "zh": "我都係。",
        "blank": "Same"
      },
      {
        "en": "It's right outside the station.",
        "zh": "就喺車站出面。",
        "blank": "outside"
      }
    ],
    "grammar": {
      "title": "間接問句",
      "zh": "Do you know + where/what + 主語 + 動詞？唔使倒裝：Do you know where it stops?（唔係 where does it stop）。",
      "ex": [
        {
          "en": "Do you know when the next train comes?",
          "zh": "你知唔知下一班車幾時到？"
        },
        {
          "en": "Do you know where the elevator is?",
          "zh": "你知唔知 lift 喺邊？"
        }
      ],
      "q": {
        "prompt": "Do you know where ___?",
        "options": [
          "the bus stops",
          "does the bus stop",
          "stops the bus"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "地鐵停咗。同隔籬乘客講你聽到咩原因、同意會遲到、建議接駁巴士、講巴士大概喺邊。",
        "turns": [
          {
            "s": "T",
            "en": "Do you know what's going on? We haven't moved in ten minutes."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Ugh, typical. I'm going to be late for work."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Good idea. Do you know where it stops?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "地鐵停咗。同隔籬乘客講你聽到咩原因、同意會遲到、建議接駁巴士、講巴士大概喺邊。（條件有少少唔同。）",
        "change": "對方話要趕飛而唔係趕返工；原因仍然係訊號問題。",
        "turns": [
          {
            "s": "T",
            "en": "Do you know what's going on? We haven't moved in ten minutes."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Ugh, typical. I'm going to miss my flight."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Good idea. Do you know where it stops?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "reason",
        "zh": "講你聽到嘅原因",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "原因",
            "any": [
              "signal problem",
              "signal",
              "st george",
              "announcement",
              "they said",
              "delay"
            ]
          }
        ]
      },
      {
        "id": "empathy",
        "zh": "表示都係／明白",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "同感",
            "any": [
              "same here",
              "me too",
              "i know",
              "yeah",
              "right"
            ]
          }
        ]
      },
      {
        "id": "suggest",
        "zh": "建議其他方法",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "建議",
            "any": [
              "shuttle",
              "bus",
              "uber",
              "walk",
              "maybe",
              "take the"
            ]
          }
        ]
      },
      {
        "id": "where",
        "zh": "講巴士／出口大概位置",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "位置",
            "any": [
              "outside",
              "station",
              "bloor",
              "street",
              "exit",
              "right outside"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "有訊號問題。",
        "en": "There's a signal problem.",
        "move": "reason"
      },
      {
        "zh": "我都係。",
        "en": "Same here.",
        "move": "empathy"
      },
      {
        "zh": "就喺車站出面。",
        "en": "It's right outside the station.",
        "move": "where"
      },
      {
        "zh": "你知唔知發生咩事？",
        "en": "Do you know what's going on?",
        "move": "suggest"
      }
    ],
    "pass": 3
  },
  {
    "id": "day23",
    "day": 23,
    "zh": "打去藥房續藥",
    "en": "Calling the pharmacy for a refill",
    "goal": "打電話續處方藥，問幾時拎、保險包唔包。",
    "review": false,
    "who": "Pharmacist",
    "whoZh": "藥劑師",
    "place": "藥房",
    "role": {
      "ai": "a pharmacist at a drugstore",
      "you": "request a refill, ask when it will be ready and about the cost",
      "opener": "Pharmacy, this is Grace. How can I help you?"
    },
    "dialogue": [
      {
        "s": "Y",
        "en": "Hi, I'd like to request a refill for my prescription.",
        "zh": "你好，我想續處方藥。"
      },
      {
        "s": "T",
        "en": "Sure. What's your date of birth?",
        "zh": "好。你出世日期係？"
      },
      {
        "s": "Y",
        "en": "March third, 1988.",
        "zh": "1988 年 3 月 3 號。"
      },
      {
        "s": "T",
        "en": "Thanks. I see you have one refill left. It'll be ready after three.",
        "zh": "多謝。你仲有一次續藥，三點後可以拎。"
      },
      {
        "s": "Y",
        "en": "Great. Is it covered by my insurance?",
        "zh": "好。我保險包唔包？"
      },
      {
        "s": "T",
        "en": "Yes, you'll just pay the dispensing fee.",
        "zh": "包，你淨係俾配藥費。"
      }
    ],
    "chunks": [
      {
        "en": "I'd like to request a refill.",
        "zh": "我想續藥。",
        "blank": "refill"
      },
      {
        "en": "one refill left",
        "zh": "仲剩一次續藥",
        "blank": "left"
      },
      {
        "en": "It'll be ready after three.",
        "zh": "三點之後可以拎。",
        "blank": "ready"
      },
      {
        "en": "Is it covered by my insurance?",
        "zh": "我保險包唔包？",
        "blank": "covered"
      }
    ],
    "grammar": {
      "title": "be covered by",
      "zh": "be covered by = 由…支付／保障。問：Is it covered by…?",
      "ex": [
        {
          "en": "Is this covered by OHIP?",
          "zh": "OHIP 包唔包？"
        },
        {
          "en": "Dental isn't covered.",
          "zh": "牙科唔包。"
        }
      ],
      "q": {
        "prompt": "Is the visit ___ by OHIP?",
        "options": [
          "covered",
          "cover",
          "covering"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打去藥房續藥：講想 refill、講出世日期、問保險包唔包。",
        "turns": [
          {
            "s": "A",
            "en": "Pharmacy, this is Grace. How can I help you?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sure. What's your date of birth?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks. I see you have one refill left. It'll be ready after three."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Yes, you'll just pay the dispensing fee."
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打去藥房續藥：講想 refill、講出世日期、問保險包唔包。（條件有少少唔同。）",
        "change": "對方話三點後改做五點後先得；你仍然要問保險。",
        "turns": [
          {
            "s": "T",
            "en": "Sure. What's your date of birth?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks. I see you have one refill left. It'll be ready after five."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Yes, you'll just pay the dispensing fee."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "refill",
        "zh": "講想續藥",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "續藥",
            "any": [
              "request a refill",
              "refill",
              "prescription",
              "renew my"
            ]
          }
        ]
      },
      {
        "id": "dob",
        "zh": "講出世日期",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "出世日期",
            "any": [
              "march third",
              "march 3",
              "1988",
              "date of birth",
              "born"
            ]
          }
        ]
      },
      {
        "id": "insurance",
        "zh": "問保險包唔包",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "保險",
            "any": [
              "covered",
              "insurance",
              "how much",
              "cost",
              "price"
            ]
          }
        ]
      },
      {
        "id": "thanks",
        "zh": "確認／多謝",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "確認",
            "any": [
              "great",
              "thanks",
              "thank you",
              "okay",
              "perfect"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我想續處方藥。",
        "en": "I'd like to request a refill for my prescription.",
        "move": "refill"
      },
      {
        "zh": "1988 年 3 月 3 號。",
        "en": "March third, 1988.",
        "move": "dob"
      },
      {
        "zh": "我保險包唔包？",
        "en": "Is it covered by my insurance?",
        "move": "insurance"
      },
      {
        "zh": "我想續藥。",
        "en": "I'd like to request a refill.",
        "move": "thanks"
      },
      {
        "zh": "仲剩一次續藥",
        "en": "one refill left",
        "move": "refill"
      },
      {
        "zh": "三點之後可以拎。",
        "en": "It'll be ready after three.",
        "move": "refill"
      }
    ],
    "pass": 3
  },
  {
    "id": "day24",
    "day": 24,
    "zh": "打電話訂枱",
    "en": "Booking a table by phone",
    "goal": "打電話訂餐廳，講人數、時間，串個名。",
    "review": false,
    "who": "Host",
    "whoZh": "訂位員",
    "place": "餐廳訂位",
    "role": {
      "ai": "a host at a busy Toronto restaurant taking phone reservations",
      "you": "book a table for a group and spell your name",
      "opener": "Good evening, Terroni. How can I help?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Good evening, Terroni. How can I help?",
        "zh": "晚安，Terroni，有咩可以幫你？"
      },
      {
        "s": "Y",
        "en": "Hi, I'd like to make a reservation for four this Saturday.",
        "zh": "你好，我想訂今個星期六四位。"
      },
      {
        "s": "T",
        "en": "What time were you thinking?",
        "zh": "你諗住幾點？"
      },
      {
        "s": "Y",
        "en": "Around seven, if possible.",
        "zh": "七點左右，如果得嘅話。"
      },
      {
        "s": "T",
        "en": "We have six forty-five or eight fifteen.",
        "zh": "我哋有六點三刻或者八點十五。"
      },
      {
        "s": "Y",
        "en": "Six forty-five is great. It's under Wong, W-O-N-G.",
        "zh": "六點三刻好。用 Wong 個名，W-O-N-G。"
      }
    ],
    "chunks": [
      {
        "en": "I'd like to make a reservation for four.",
        "zh": "我想訂四位。",
        "blank": "reservation"
      },
      {
        "en": "What time were you thinking?",
        "zh": "你諗住幾點？",
        "blank": "thinking"
      },
      {
        "en": "if possible",
        "zh": "如果得嘅話",
        "blank": "possible"
      },
      {
        "en": "It's under Wong.",
        "zh": "用 Wong 個名訂。",
        "blank": "under"
      }
    ],
    "grammar": {
      "title": "讀時間",
      "zh": "6:45 = six forty-five／a quarter to seven；8:15 = eight fifteen／a quarter past eight；7:30 = seven thirty（北美最常講；half past seven 都聽得明）。",
      "ex": [
        {
          "en": "Let's meet at a quarter past seven.",
          "zh": "七點十五分見。"
        },
        {
          "en": "Is six thirty okay?",
          "zh": "六點半得唔得？"
        }
      ],
      "q": {
        "prompt": "Most people in Toronto say 7:30 as…",
        "options": [
          "seven thirty",
          "thirty seven",
          "seven half"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打去 Terroni 訂星期六四人枱：講人數日子、想要大約時間、揀時間、串 Wong。",
        "turns": [
          {
            "s": "T",
            "en": "Good evening, Terroni. How can I help?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "What time were you thinking?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "We have six forty-five or eight fifteen."
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打去 Terroni 訂星期六四人枱：講人數日子、想要大約時間、揀時間、串 Wong。（條件有少少唔同。）",
        "change": "人數由四人改做兩人；時間選項變成 6:30 或 8:00。",
        "turns": [
          {
            "s": "T",
            "en": "Good evening, Terroni. How can I help?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "What time were you thinking?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "We have six thirty or eight o'clock."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "book",
        "zh": "講想訂位、人數同日子",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "訂位",
            "any": [
              "reservation",
              "book a table",
              "table for",
              "for four",
              "for two",
              "saturday"
            ]
          }
        ]
      },
      {
        "id": "time",
        "zh": "講想要大約幾點",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "時間",
            "any": [
              "around seven",
              "seven",
              "if possible",
              "about",
              "o'clock",
              "pm"
            ]
          }
        ]
      },
      {
        "id": "pick",
        "zh": "揀一個時間",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "揀時間",
            "any": [
              "six forty",
              "six thirty",
              "eight",
              "great",
              "perfect",
              "well take",
              "we will take",
              "ill take"
            ]
          }
        ]
      },
      {
        "id": "name",
        "zh": "講名同／或串名",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "名",
            "any": [
              "wong",
              "under",
              "w-o-n-g",
              "spell",
              "my name"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我想訂今個星期六四位。",
        "en": "I'd like to make a reservation for four this Saturday.",
        "move": "book"
      },
      {
        "zh": "七點左右，如果得嘅話。",
        "en": "Around seven, if possible.",
        "move": "time"
      },
      {
        "zh": "用 Wong 個名，W-O-N-G。",
        "en": "It's under Wong, W-O-N-G.",
        "move": "name"
      },
      {
        "zh": "我想訂四位。",
        "en": "I'd like to make a reservation for four.",
        "move": "pick"
      },
      {
        "zh": "你諗住幾點？",
        "en": "What time were you thinking?",
        "move": "book"
      },
      {
        "zh": "如果得嘅話",
        "en": "if possible",
        "move": "book"
      },
      {
        "zh": "用 Wong 個名訂。",
        "en": "It's under Wong.",
        "move": "book"
      }
    ],
    "pass": 3
  },
  {
    "id": "day25",
    "day": 25,
    "zh": "打去 ServiceOntario 問嘢",
    "en": "Calling ServiceOntario",
    "goal": "打去政府熱線問 health card 續期要咩文件。",
    "review": false,
    "who": "Agent",
    "whoZh": "客服",
    "place": "ServiceOntario 熱線",
    "role": {
      "ai": "a ServiceOntario phone agent who gives general information only",
      "you": "ask how to renew your health card and what to bring",
      "opener": "ServiceOntario, how may I help you?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "ServiceOntario, how may I help you?",
        "zh": "ServiceOntario，有咩可以幫你？"
      },
      {
        "s": "Y",
        "en": "Hi, my health card expires next month. How do I renew it?",
        "zh": "你好，我嘅 health card 下個月到期，點樣續期？"
      },
      {
        "s": "T",
        "en": "You can renew online or in person at a ServiceOntario centre.",
        "zh": "你可以網上續，或者親身去 ServiceOntario 中心。"
      },
      {
        "s": "Y",
        "en": "What documents do I need to bring?",
        "zh": "要帶咩文件？"
      },
      {
        "s": "T",
        "en": "Your current card and proof of address, like a utility bill.",
        "zh": "你而家張卡同地址證明，例如水電單。"
      },
      {
        "s": "Y",
        "en": "Got it. Do I need to make an appointment?",
        "zh": "明白。使唔使預約？"
      }
    ],
    "chunks": [
      {
        "en": "My health card expires next month.",
        "zh": "我 health card 下個月到期。",
        "blank": "expires"
      },
      {
        "en": "How do I renew it?",
        "zh": "點樣續期？",
        "blank": "renew"
      },
      {
        "en": "What documents do I need?",
        "zh": "我要咩文件？",
        "blank": "documents"
      },
      {
        "en": "proof of address",
        "zh": "地址證明",
        "blank": "proof"
      }
    ],
    "grammar": {
      "title": "Do I need to…?",
      "zh": "Do I need to + 動詞？問「使唔使」。答 You need to… / You don't need to…",
      "ex": [
        {
          "en": "Do I need to book ahead?",
          "zh": "使唔使預先約？"
        },
        {
          "en": "You don't need an appointment.",
          "zh": "唔使預約。"
        }
      ],
      "q": {
        "prompt": "___ I need to bring my passport?",
        "options": [
          "Do",
          "Am",
          "Have"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打去 ServiceOntario 問 health card 續期：講到期、點續、要咩文件、使唔使預約。",
        "turns": [
          {
            "s": "T",
            "en": "ServiceOntario, how may I help you?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "You can renew online or in person at a ServiceOntario centre."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Your current card and proof of address, like a utility bill."
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打去 ServiceOntario 問 health card 續期：講到期、點續、要咩文件、使唔使預約。（條件有少少唔同。）",
        "change": "對方補一句可以帶駕駛執照做身份證明；你仍然要問文件同預約。",
        "turns": [
          {
            "s": "T",
            "en": "ServiceOntario, how may I help you?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "You can renew online or in person at a ServiceOntario centre."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Your current card and proof of address, like a utility bill. A driver's licence helps too."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "expire",
        "zh": "講 health card 快到期",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "到期",
            "any": [
              "expires",
              "expiring",
              "expire",
              "health card",
              "ohip"
            ]
          }
        ]
      },
      {
        "id": "how",
        "zh": "問點樣續期",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "點續",
            "any": [
              "how do i renew",
              "how can i renew",
              "renew it",
              "renewal"
            ]
          }
        ]
      },
      {
        "id": "docs",
        "zh": "問要咩文件",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "文件",
            "any": [
              "what documents",
              "what do i need",
              "proof of address",
              "bring",
              "documents"
            ]
          }
        ]
      },
      {
        "id": "appt",
        "zh": "問使唔使預約",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "預約",
            "any": [
              "appointment",
              "do i need to make",
              "walk in",
              "walk-in",
              "book"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我 health card 下個月到期。",
        "en": "My health card expires next month.",
        "move": "expire"
      },
      {
        "zh": "點樣續期？",
        "en": "How do I renew it?",
        "move": "how"
      },
      {
        "zh": "要帶咩文件？",
        "en": "What documents do I need to bring?",
        "move": "docs"
      },
      {
        "zh": "使唔使預約？",
        "en": "Do I need to make an appointment?",
        "move": "appt"
      },
      {
        "zh": "我要咩文件？",
        "en": "What documents do I need?",
        "move": "expire"
      },
      {
        "zh": "地址證明",
        "en": "proof of address",
        "move": "expire"
      }
    ],
    "pass": 3
  },
  {
    "id": "day26",
    "day": 26,
    "zh": "銀行熱線：張卡有問題",
    "en": "Bank helpline: card problem",
    "goal": "打去銀行講張卡俾人拒絕，核實身份（唔講 PIN）。",
    "review": false,
    "who": "Agent",
    "whoZh": "客服",
    "place": "銀行熱線",
    "role": {
      "ai": "a bank helpline agent",
      "you": "explain your card was declined, verify your identity and get it fixed (never share a real PIN)",
      "opener": "Thank you for calling. My name is Daniel. How can I help you today?"
    },
    "dialogue": [
      {
        "s": "Y",
        "en": "Hi, my debit card was declined at the store, but I have money in my account.",
        "zh": "你好，我張 debit card 喺舖頭俾人拒絕，但我戶口有錢。"
      },
      {
        "s": "T",
        "en": "I can help with that. Can you verify your identity first?",
        "zh": "我幫到你。可唔可以先核對你身份？"
      },
      {
        "s": "Y",
        "en": "Sure, what do you need?",
        "zh": "好，要乜資料？"
      },
      {
        "s": "T",
        "en": "Your full name and the last four digits of your card.",
        "zh": "全名同卡尾四個數字。"
      },
      {
        "s": "Y",
        "en": "Ka Wai Wong, and the last four are 2-2-7-1.",
        "zh": "Ka Wai Wong，卡尾四位係 2271。"
      },
      {
        "s": "T",
        "en": "Thanks. It looks like a security hold. I've removed it now.",
        "zh": "多謝。似乎係保安凍結，我已經解除咗。"
      }
    ],
    "chunks": [
      {
        "en": "My card was declined.",
        "zh": "我張卡俾人拒絕咗。",
        "blank": "declined"
      },
      {
        "en": "Can you verify your identity?",
        "zh": "可唔可以核實你身份？",
        "blank": "verify"
      },
      {
        "en": "the last four digits",
        "zh": "最後四個數字",
        "blank": "digits"
      },
      {
        "en": "It looks like a security hold.",
        "zh": "似乎係保安凍結。",
        "blank": "hold"
      }
    ],
    "grammar": {
      "title": "被動式 was + 過去分詞",
      "zh": "講「俾人…咗」：was declined, was charged, was locked。",
      "ex": [
        {
          "en": "I was charged twice.",
          "zh": "我俾人收咗兩次錢。"
        },
        {
          "en": "My account was locked.",
          "zh": "我戶口俾人鎖咗。"
        }
      ],
      "q": {
        "prompt": "My card ___ declined yesterday.",
        "options": [
          "was",
          "is being",
          "were"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "打去銀行：講 debit card 俾人拒絕但戶口有錢、配合核實身份（名＋卡尾四位，唔講 PIN）。",
        "turns": [
          {
            "s": "A",
            "en": "Thank you for calling. My name is Daniel. How can I help you today?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "I can help with that. Can you verify your identity first?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Your full name and the last four digits of your card."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks. It looks like a security hold. I've removed it now."
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "打去銀行：講 debit card 俾人拒絕但戶口有錢、配合核實身份（名＋卡尾四位，唔講 PIN）。（條件有少少唔同。）",
        "change": "卡尾四位情境照舊；對方話係 security hold。你唔好講 PIN。",
        "turns": [
          {
            "s": "T",
            "en": "I can help with that. Can you verify your identity first?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Your full name and the last four digits of your card."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Thanks. It looks like a security hold. I've removed it now."
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "problem",
        "zh": "講卡俾拒絕／有問題",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "卡問題",
            "any": [
              "declined",
              "card was declined",
              "debit card",
              "cant pay",
              "cannot pay",
              "not working"
            ]
          }
        ]
      },
      {
        "id": "balance",
        "zh": "講戶口其實有錢／唔明白",
        "model": [
          0
        ],
        "groups": [
          {
            "label": "有錢",
            "any": [
              "money in my account",
              "have money",
              "should work",
              "enough money",
              "funds"
            ]
          }
        ]
      },
      {
        "id": "verify",
        "zh": "配合核實（願意俾資料）",
        "model": [
          2
        ],
        "groups": [
          {
            "label": "配合",
            "any": [
              "sure",
              "what do you need",
              "okay",
              "yes"
            ]
          }
        ]
      },
      {
        "id": "id",
        "zh": "講全名同卡尾四位（唔講 PIN）",
        "model": [
          4
        ],
        "groups": [
          {
            "label": "身份資料",
            "any": [
              "ka wai",
              "wong",
              "last four",
              "2271",
              "two two seven one"
            ]
          }
        ],
        "forbid": [
          "pin",
          "my pin is",
          "password"
        ]
      }
    ],
    "drills": [
      {
        "zh": "我張卡俾人拒絕咗。",
        "en": "My card was declined.",
        "move": "problem"
      },
      {
        "zh": "好，要乜資料？",
        "en": "Sure, what do you need?",
        "move": "verify"
      },
      {
        "zh": "Ka Wai Wong，卡尾四位係 2271。",
        "en": "Ka Wai Wong, and the last four are 2-2-7-1.",
        "move": "id"
      },
      {
        "zh": "可唔可以核實你身份？",
        "en": "Can you verify your identity?",
        "move": "balance"
      },
      {
        "zh": "最後四個數字",
        "en": "the last four digits",
        "move": "problem"
      },
      {
        "zh": "似乎係保安凍結。",
        "en": "It looks like a security hold.",
        "move": "problem"
      }
    ],
    "pass": 3
  },
  {
    "id": "day27",
    "day": 27,
    "zh": "喺派對識新朋友",
    "en": "Meeting people at a party",
    "goal": "自我介紹、講點識主人家、講住喺多倫多嘅感受。",
    "review": false,
    "who": "Guest",
    "whoZh": "派對賓客",
    "place": "派對",
    "role": {
      "ai": "a guest at a friend's house party",
      "you": "introduce yourself, say how you know the host and chat about living in Toronto",
      "opener": "Hi, I'm Alex! How do you know Mei?"
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hi, I'm Alex. How do you know Mei?",
        "zh": "你好，我係 Alex。你點識 Mei 㗎？"
      },
      {
        "s": "Y",
        "en": "We used to work together. How about you?",
        "zh": "我哋以前一齊做嘢。你呢？"
      },
      {
        "s": "T",
        "en": "We play hockey together. Are you from Toronto?",
        "zh": "我哋一齊打冰球。你係咪多倫多人？"
      },
      {
        "s": "Y",
        "en": "I'm originally from Hong Kong, but I've been here for a few years.",
        "zh": "我本身係香港人，不過嚟咗幾年。"
      },
      {
        "s": "T",
        "en": "Oh nice! How are you finding the winters?",
        "zh": "好喎！你覺得呢度冬天點？"
      },
      {
        "s": "Y",
        "en": "Still getting used to it, to be honest!",
        "zh": "老實講，仲適應緊！"
      }
    ],
    "chunks": [
      {
        "en": "How do you know Mei?",
        "zh": "你點識 Mei？",
        "blank": "know"
      },
      {
        "en": "We used to work together.",
        "zh": "我哋以前一齊做嘢。",
        "blank": "used"
      },
      {
        "en": "I'm originally from Hong Kong.",
        "zh": "我本身係香港人。",
        "blank": "originally"
      },
      {
        "en": "Still getting used to it.",
        "zh": "仲適應緊。",
        "blank": "getting"
      }
    ],
    "grammar": {
      "title": "used to vs get used to",
      "zh": "used to + 動詞 = 以前會（而家唔係）；get used to + 名詞／-ing = 慢慢習慣。",
      "ex": [
        {
          "en": "I used to live in Hong Kong.",
          "zh": "我以前住香港。"
        },
        {
          "en": "I'm getting used to the cold.",
          "zh": "我慢慢習慣凍。"
        }
      ],
      "q": {
        "prompt": "I ___ work in Hong Kong.",
        "options": [
          "used to",
          "use to be",
          "am used"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "派對識新朋友：講點識主人家、自己背景、對多倫多冬天嘅感受。",
        "turns": [
          {
            "s": "T",
            "en": "Hi, I'm Alex. How do you know Mei?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "We play hockey together. Are you from Toronto?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh nice! How are you finding the winters?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "派對識新朋友：講點識主人家、自己背景、對多倫多冬天嘅感受。（條件有少少唔同。）",
        "change": "主人家名由 Mei 變成 Sam；對方打冰球改做打网球。",
        "turns": [
          {
            "s": "T",
            "en": "Hi, I'm Alex. How do you know Sam?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "We play tennis together. Are you from Toronto?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Oh nice! How are you finding the winters?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "howknow",
        "zh": "講點識主人家／反問",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "點識",
            "any": [
              "used to work",
              "work together",
              "friends with",
              "how about you",
              "through"
            ]
          }
        ]
      },
      {
        "id": "origin",
        "zh": "講自己背景",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "背景",
            "any": [
              "hong kong",
              "originally",
              "from",
              "been here",
              "years"
            ]
          }
        ]
      },
      {
        "id": "winter",
        "zh": "講對冬天／多倫多感受",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "感受",
            "any": [
              "getting used",
              "winter",
              "cold",
              "honest",
              "still"
            ]
          }
        ]
      },
      {
        "id": "ask",
        "zh": "反問對方一句",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "反問",
            "any": [
              "how about you",
              "what about you",
              "and you"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我哋以前一齊做嘢。你呢？",
        "en": "We used to work together. How about you?",
        "move": "howknow"
      },
      {
        "zh": "我本身係香港人。",
        "en": "I'm originally from Hong Kong.",
        "move": "origin"
      },
      {
        "zh": "老實講，仲適應緊！",
        "en": "Still getting used to it, to be honest!",
        "move": "winter"
      },
      {
        "zh": "你點識 Mei？",
        "en": "How do you know Mei?",
        "move": "ask"
      },
      {
        "zh": "我哋以前一齊做嘢。",
        "en": "We used to work together.",
        "move": "howknow"
      },
      {
        "zh": "仲適應緊。",
        "en": "Still getting used to it.",
        "move": "howknow"
      }
    ],
    "pass": 3
  },
  {
    "id": "day28",
    "day": 28,
    "zh": "四週總複習",
    "en": "Final review: phone and small talk",
    "goal": "總複習：覆電話、約朋友、訂位，用晒四個禮拜學過嘅嘢。",
    "review": true,
    "who": "Friend",
    "whoZh": "朋友",
    "place": "覆電話約週末",
    "role": {
      "ai": "a friend returning your missed call",
      "you": "make weekend plans and confirm the time",
      "opener": "Hey, it's Mei! Sorry I missed your call."
    },
    "dialogue": [
      {
        "s": "T",
        "en": "Hey, it's Mei! Sorry I missed your call.",
        "zh": "喂，我係 Mei！唔好意思，頭先聽唔到你電話。"
      },
      {
        "s": "Y",
        "en": "No worries. I was calling to ask if you're free this weekend.",
        "zh": "唔緊要。我想問你今個週末得唔得閒。"
      },
      {
        "s": "T",
        "en": "Saturday works. What did you have in mind?",
        "zh": "星期六得。你諗住做咩？"
      },
      {
        "s": "Y",
        "en": "Maybe brunch? I've been meaning to try that place on Queen.",
        "zh": "不如食 brunch？我一直想試 Queen 街嗰間。"
      },
      {
        "s": "T",
        "en": "Sounds great. Around eleven?",
        "zh": "好呀。十一點左右？"
      },
      {
        "s": "Y",
        "en": "Perfect. I'll make a reservation and text you.",
        "zh": "好。我訂位再 text 你。"
      }
    ],
    "chunks": [
      {
        "en": "Sorry I missed your call.",
        "zh": "唔好意思，頭先聽唔到你電話。",
        "blank": "missed"
      },
      {
        "en": "I've been meaning to try that place.",
        "zh": "我一直想試嗰間。",
        "blank": "meaning"
      },
      {
        "en": "I'll make a reservation and text you.",
        "zh": "我訂位再 text 你。",
        "blank": "reservation"
      },
      {
        "en": "Around eleven?",
        "zh": "十一點左右？",
        "blank": "Around"
      }
    ],
    "grammar": {
      "title": "have been meaning to",
      "zh": "have been meaning to + 動詞 = 一直想做（但未做）。",
      "ex": [
        {
          "en": "I've been meaning to call you.",
          "zh": "我一直想打俾你。"
        },
        {
          "en": "I've been meaning to fix that.",
          "zh": "我一直想整嗰樣嘢。"
        }
      ],
      "q": {
        "prompt": "I've been ___ to call my landlord.",
        "options": [
          "meaning",
          "mean",
          "meant to"
        ],
        "answer": 0
      }
    },
    "takes": [
      {
        "label": "第一次",
        "you": "朋友 Mei 覆電話。你約週末、提議 brunch、話會訂位再 text。",
        "turns": [
          {
            "s": "T",
            "en": "Hey, it's Mei! Sorry I missed your call."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Saturday works. What did you have in mind?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sounds great. Around eleven?"
          },
          {
            "s": "Y"
          }
        ]
      },
      {
        "label": "第二次（條件改咗）",
        "you": "朋友 Mei 覆電話。你約週末、提議 brunch、話會訂位再 text。（條件有少少唔同。）",
        "change": "對方改口星期日得閒而唔係星期六；時間變成大約十二點。",
        "turns": [
          {
            "s": "T",
            "en": "Hey, it's Mei! Sorry I missed your call."
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sunday works. What did you have in mind?"
          },
          {
            "s": "Y"
          },
          {
            "s": "T",
            "en": "Sounds great. Around twelve?"
          },
          {
            "s": "Y"
          }
        ]
      }
    ],
    "moves": [
      {
        "id": "free",
        "zh": "問對方週末得唔得閒",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "問得閒",
            "any": [
              "free this weekend",
              "free on",
              "are you free",
              "available"
            ]
          }
        ]
      },
      {
        "id": "idea",
        "zh": "提出計劃（brunch／去邊）",
        "model": [
          5
        ],
        "groups": [
          {
            "label": "提議",
            "any": [
              "brunch",
              "lunch",
              "maybe",
              "try",
              "queen",
              "that place"
            ]
          }
        ]
      },
      {
        "id": "confirm",
        "zh": "確認安排",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "確認",
            "any": [
              "perfect",
              "sounds",
              "great",
              "okay",
              "yes"
            ]
          }
        ]
      },
      {
        "id": "follow",
        "zh": "講會訂位／text",
        "model": [
          1
        ],
        "groups": [
          {
            "label": "跟進",
            "any": [
              "reservation",
              "text you",
              "ill make",
              "i will make",
              "book"
            ]
          }
        ]
      }
    ],
    "drills": [
      {
        "zh": "我想問你今個週末得唔得閒。",
        "en": "I was calling to ask if you're free this weekend.",
        "move": "free"
      },
      {
        "zh": "不如食 brunch？",
        "en": "Maybe brunch?",
        "move": "idea"
      },
      {
        "zh": "我訂位再 text 你。",
        "en": "I'll make a reservation and text you.",
        "move": "follow"
      },
      {
        "zh": "唔好意思，頭先聽唔到你電話。",
        "en": "Sorry I missed your call.",
        "move": "confirm"
      },
      {
        "zh": "我一直想試嗰間。",
        "en": "I've been meaning to try that place.",
        "move": "free"
      },
      {
        "zh": "十一點左右？",
        "en": "Around eleven?",
        "move": "free"
      }
    ],
    "pass": 3
  }
];
