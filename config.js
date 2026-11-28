// ============================================================
// 🎂 PERSONALIZATION CONFIG — Bhagyashree Rathore (Made by Rajat)
// ============================================================
// Edit anything below to customize the website easily!
// To add real photos, place them inside the `img/` folder
// matching the filenames below (or update the paths here).

const BIRTHDAY_CONFIG = {
  fullName: "Bhagyashree Rathore",
  firstName: "Bhagyashree",
  senderName: "Rajat",

  // 🔐 SECRET BIRTHDATE PASSWORD (Sirf Bhagyashree hi open kar payegi!)
  // Birthdate: 24 Nov 2006 — koi bhi natural format accept hoga!
  passcode: {
    enabled: true,
    accepted: [
      "2411",
      "24112006",
      "241106",
      "24nov",
      "24nov2006",
      "24nov06",
      "24november",
      "24november2006"
    ],
    hint: "Enter your birth date (DD/MM/YYYY)"
  },

  // Bhagyashree's exact birth date & time (Live Age Counter in Hero)
  birthDate: "2006-11-24T00:00:00",

  // 🎵 Default Background Song
  defaultSong: {
    title: "Voh Dekhnay Mein 💖",
    src: "audio/Voh%20Dekhnay%20Mein.mp3"
  },

  heroSubtitle:
    "Some people make the world softer, brighter, and infinitely better just by existing — and you, Bhagyashree, are one of those rare souls. Today is all about celebrating you.",

  letter: {
    greeting: "Dear Bhagyashree,",
    paragraphs: [
      "Happy Birthday, Bhagyashree! Today isn't just another date on the calendar — it's the day someone truly extraordinary came into this world. I wanted to build a little space just for you, something that reminds you how deeply you are valued, admired, and cherished.",
      "There is something effortlessly rare about you — the warmth in your smile, the kindness you carry without ever expecting anything back, and the quiet way you make everyone around you feel safe, heard, and happier. Even on ordinary days, your presence turns simple moments into memories I never want to forget.",
      "I know life gets busy and I might not always say these things out loud, so let me say it today: thank you for being so real, so grounded, and so wonderfully yourself. We may not live in a city of gems, yet knowing you feels like finding the rarest one.",
      "May this new year of your life be gentle with your heart, bold with your dreams, and overflowing with laughter, peace, and every bit of magic you deserve. No matter where life takes us, I'll always be cheering the loudest for you."
    ],
    signOff: "Always rooting for your happiness,"
  },

  // Interactive Flip Cards: "Things Rajat Wishes You Always Remember"
  heartfeltCards: [
    {
      frontEmoji: "🌷",
      frontTitle: "Tap to Open #1",
      backTitle: "Your Smile Changes Everything",
      backText:
        "Whenever you smile, the whole mood in the room shifts. Please never let the world dim that light — it's honestly one of the prettiest things about you."
    },
    {
      frontEmoji: "✨",
      frontTitle: "Tap to Open #2",
      backTitle: "You Are Enough, Always",
      backText:
        "Even on the quiet, tiring days when you doubt yourself, remember how strong, graceful, and genuinely inspiring you are to the people who truly see you."
    },
    {
      frontEmoji: "🌙",
      frontTitle: "Tap to Open #3",
      backTitle: "Every Moment Matters",
      backText:
        "Whether it's a long conversation, a small laugh, or just knowing you're around — the little memories with you mean far more to me than I usually show."
    },
    {
      frontEmoji: "🤍",
      frontTitle: "Tap to Open #4",
      backTitle: "A Quiet Promise From Rajat",
      backText:
        "Through every high, every low, and every dream you chase next — you'll always have someone in your corner wishing you the absolute best. Always."
    }
  ],

  timeline: [
    {
      title: "The Day Our Story Began",
      date: "Chapter 01",
      story:
        "Some people walk into your life quietly and end up becoming one of the brightest parts of it. I'm genuinely grateful our paths crossed — it changed my days for the better.",
      image: "img/img1.png",
      emoji: "🌸",
      accent: "from-pink-200 via-rose-100 to-amber-100"
    },
    {
      title: "Unforgettable Laughs & Little Moments",
      date: "Chapter 02",
      story:
        "From conversations that felt too short to tiny moments that turned ordinary days into my favorite memories — every moment spent around you feels warm and effortless.",
      image: "img/img2.png",
      emoji: "✨",
      accent: "from-violet-200 via-pink-100 to-rose-100"
    },
    {
      title: "Always Kind, Always Real",
      date: "Chapter 03",
      story:
        "Watching how thoughtfully you care for the people around you is truly inspiring. You bring calm, grace, and warmth wherever you go without even trying.",
      image: "img/img3.png",
      emoji: "🦋",
      accent: "from-sky-200 via-indigo-100 to-pink-100"
    },
    {
      title: "To All the Beautiful Chapters Ahead",
      date: "Chapter 04",
      story:
        "The best part of your story is still ahead of you, Bhagyashree. Wishing you big milestones, peaceful mornings, dreams coming true, and endless reasons to smile.",
      image: "img/img4.png",
      emoji: "🌟",
      accent: "from-amber-200 via-rose-100 to-pink-200"
    }
  ],

  hallOfFame: [
    {
      title: "The Brightest Smile",
      caption: "Lights up every single room without even trying.",
      image: "img/image1.png",
      emoji: "😊",
      accent: "from-rose-200 to-amber-100"
    },
    {
      title: "Heart of Gold",
      caption: "Always thoughtful, always gentle, always genuine.",
      image: "img/image2.png",
      emoji: "💛",
      accent: "from-amber-200 to-pink-100"
    },
    {
      title: "Effortless Grace",
      caption: "Warm, confident, and unapologetically herself.",
      image: "img/image3.png",
      emoji: "👑",
      accent: "from-fuchsia-200 to-rose-100"
    },
    {
      title: "Purest Vibe",
      caption: "Being around you feels like calm after a long day.",
      image: "img/image4.png",
      emoji: "🌷",
      accent: "from-pink-200 to-sky-100"
    },
    {
      title: "A Real Gem",
      caption: "Rare to find, impossible to ever replace.",
      image: "img/image5.png",
      emoji: "💎",
      accent: "from-sky-200 to-violet-100"
    },
    {
      title: "Dreamer & Shining Star",
      caption: "Destined for beautiful places and big happiness.",
      image: "img/image6.png",
      emoji: "🚀",
      accent: "from-violet-200 to-amber-100"
    }
  ],

  gallery: [
    { src: "img/1.png", caption: "Golden Hour Vibes", emoji: "🌅" },
    { src: "img/2.png", caption: "Best Smiles Only", emoji: "🌸" },
    { src: "img/3.png", caption: "Sweetest Memories", emoji: "🎀" },
    { src: "img/4.png", caption: "Always Iconic", emoji: "✨" },
    { src: "img/5.png", caption: "Pure Happiness", emoji: "🦋" },
    { src: "img/6.png", caption: "Good Times Together", emoji: "🎉" },
    { src: "img/7.png", caption: "Unmatched Grace", emoji: "🌷" },
    { src: "img/8.png", caption: "Forever Cherished", emoji: "💫" }
  ],

  wishJarNotes: [
    "Whenever you feel low, open this page and remember: Rajat built this just to see you smile, Bhagyashree. 🌸💖",
    "May your days always be lighter, your heart always be peaceful, and your smile never fade! ✨",
    "Never forget how deeply appreciated you are — you make life feel warmer just by being in it. 🤍",
    "May every silent prayer and every dream you carry quietly in your heart come true this year! 🌟",
    "Here's to midnight laughs, cozy mornings, and memories we'll still smile about years from now! 🌙",
    "You deserve all the gentleness, kindness, and love you so freely give to everyone around you. 🦋",
    "If I could wrap peace, laughter, and endless happiness in a gift box for you, I would. Happy Birthday! 🎁",
    "Stay rooted, stay radiant, and never stop being the wonderful person you are, Bhagyashree. — Rajat 💎",
    "No matter how many birthdays come and go, I'll always be genuinely happy that I met you. 🎉💛",
    "May your life read like the most beautiful story — full of warmth, wonder, and people who treasure you. 📖✨"
  ]
};
