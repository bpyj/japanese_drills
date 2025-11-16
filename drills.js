// drills.js

// Group drills into named sets (units)
window.DRILL_SETS = {
  basics: [
    {
      en: "Sir, do you open today?",
      romaji: "Sumimasen, kyō wa aite imasu ka?",
      answers: [
        "今日は開いていますか",
        "きょうはあいていますか",
        "すみません、今日は開いていますか",
        "すみません。今日は開いていますか",
        "すみません今日は開いていますか",
        "本日は開いていますか",
        "ほんじつはあいていますか",
      ],
    },
    {
      en: "How do we get to the cake shop?",
      romaji: "Kēki-ya made dō yatte ikimasu ka?",
      answers: [
        "ケーキやまでどうやって行きますか",
        "ケーキ屋までどうやって行きますか",
      ],
    },
    {
      en: "I took the bus from Shibuya.",
      romaji: "Shibuya kara basu ni norimashita.",
      answers: [
        "しぶやからバスにのりました。",
        "渋谷からバスに乗りました。",
        "渋谷からバスにのりました。",
      ],
    },
    {
      en: "It takes about fifteen minutes from the cake shop to the station.",
      romaji: "Kēki-ya kara eki made jūgofun gurai kakarimasu.",
      answers: [
        "ケーキやから駅まで十五分ぐらいかかります。",
        "ケーキ屋から駅まで十五分ぐらいかかります。",
        "ケーキ屋から駅まで十五分くらいかかります。",
        "ケーキ屋から駅まで15分くらいかかります。",
        "ケーキ屋から駅まで15分ぐらいかかります。",
      ],
    },
    {
      en: "After this, we should go to the bar!",
      romaji: "Kono ato, bā ni ikimashō!",
      answers: [
        "このあと、バーに行きましょう！",
        "このあとバーに行きましょう！",
        "この後、バーに行きましょう！",
        "この後バーに行きましょう！",
      ],
    },
  ],

  travel: [
    {
      en: "Where is the station?",
      romaji: "Eki wa doko desu ka?",
      answers: [
        "駅はどこですか",
        "えきはどこですか",
      ],
    },
    {
      en: "Which platform is for the Shinkansen to Tokyo?",
      romaji: "Tōkyō yuki no shinkansen wa nani-bansen desu ka?",
      answers: [
        "東京行きの新幹線は何番線ですか",
        "とうきょういきのしんかんせんはなんばんせんですか",
      ],
    },
    {
      en: "How long does it take to get to Shinjuku?",
      romaji: "Shinjuku made dono kurai kakarimasu ka?",
      answers: [
        "新宿までどのくらいかかりますか",
        "新宿までどれくらいかかりますか",
        "しんじゅくまでどのくらいかかりますか",
        "しんじゅくまでどれくらいかかりますか",
      ],
    },
    {
      en: "I have a reservation under Pang.",
      romaji: "Pang no namae de yoyaku shite imasu.",
      answers: [
        "Pangの名前で予約しています",
        "Ｐａｎｇの名前で予約しています",
        "パンの名前で予約しています",   // in case they say パン
        "PANGの名前で予約しています",
      ],
    },
    {
      en: "Can I pay by credit card?",
      romaji: "Kādo de shiharatte mo ii desu ka?",
      answers: [
        "カードで支払ってもいいですか",
        "カードで払ってもいいですか",
        "カードで支払ってもよろしいですか",
      ],
    },
  ],
};

// Which unit to load first
window.DEFAULT_UNIT = "basics";
