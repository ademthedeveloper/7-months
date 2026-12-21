/* ============================================================
   SEVEN. — editable content
   ------------------------------------------------------------
   Everything personal lives here: photographs, captions, dates,
   messages, the letter and the music. Change it in this file or
   through the private admin panel (#/admin). No component needs
   to be edited to make the collection yours.
   ============================================================ */

export interface Photograph {
  id: string;
  src: string;
  caption: string;
  date: string;
  aspect: string;
  /* desktop collage layout — percentages of the collage area */
  x: number; y: number; w: number; rotate: number; z: number;
  /* mobile collage layout */
  mx: number; my: number; mw: number; mrotate: number;
}

export interface Memory {
  id: string;
  num: string;
  title: string;
  date: string;
  caption: string;
  message: string;
  src: string;
  aspect: string;
}

export interface LittleThing {
  id: string;
  phrase: string;
  meaning: string;
  note: string;
}

export interface Cinema {
  title: string;
  date: string;
  film: string;
  seat: string;
  ticketNo: string;
  description: string;
  src: string;
}

export interface Letter {
  greeting: string;
  paragraphs: string[];
  signoff: string;
}

export interface ChapterFlags {
  littleThings: boolean;
  cinema: boolean;
}

export interface Content {
  musicUrl: string;
  musicTitle: string;
  chapters: ChapterFlags;
  photographs: Photograph[];
  memories: Memory[];
  cinema: Cinema;
  littleThings: LittleThing[];
  letter: Letter;
  flowerMessage: string;
  aboutText: string;
}

const px = (id: number, w = 940) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=${w}`;

export const defaultContent: Content = {
  /* A YouTube link works as background music (audio only, hidden player).
     TikTok links cannot be played directly — use an mp3/m4a URL or upload. */
  musicUrl: "https://www.youtube.com/watch?v=9hIi-VPoYbs",
  musicTitle: "our song",

  /* optional chapters — switch them on in the admin panel */
  chapters: { littleThings: true, cinema: false },

  /* ---------------- Chapter 01 — The Archive ---------------- */
  photographs: [
    {
      id: "p1", src: px(30271474), caption: "a moment to keep", date: "A little memory", aspect: "4 / 5",
      x: 4, y: 5, w: 15, rotate: -4, z: 2,
      mx: 3, my: 1, mw: 34, mrotate: -4,
    },
    {
      id: "p2", src: px(6317946), caption: "side by side", date: "A little memory", aspect: "4 / 3",
      x: 26, y: 3, w: 24, rotate: 2, z: 1,
      mx: 46, my: 3, mw: 50, mrotate: 2,
    },
    {
      id: "p3", src: px(40161920), caption: "one of my favorites", date: "A little memory", aspect: "4 / 5",
      x: 64, y: 7, w: 14, rotate: 3, z: 3,
      mx: 5, my: 32, mw: 32, mrotate: 3,
    },
    {
      id: "p4", src: px(5177803), caption: "just us", date: "A little memory", aspect: "4 / 3",
      x: 10, y: 38, w: 22, rotate: -2, z: 4,
      mx: 48, my: 35, mw: 48, mrotate: -2,
    },
    {
      id: "p5", src: px(17461285), caption: "the best kind of day", date: "A little memory", aspect: "4 / 5",
      x: 40, y: 34, w: 15, rotate: 5, z: 2,
      mx: 3, my: 62, mw: 34, mrotate: 5,
    },
    {
      id: "p6", src: px(5910735), caption: "a little piece of us", date: "A little memory", aspect: "4 / 5",
      x: 72, y: 40, w: 14, rotate: -3, z: 5,
      mx: 46, my: 65, mw: 36, mrotate: -3,
    },
    {
      id: "p7", src: px(30794941), caption: "another favorite", date: "A little memory", aspect: "4 / 3",
      x: 22, y: 66, w: 24, rotate: 1.5, z: 3,
      mx: 5, my: 94, mw: 50, mrotate: 1.5,
    },
    {
      id: "p8", src: px(20479940), caption: "always worth remembering", date: "A little memory", aspect: "4 / 5",
      x: 56, y: 62, w: 15, rotate: -5, z: 4,
      mx: 50, my: 98, mw: 36, mrotate: -5,
    },
  ],

  /* ---------------- Chapter 02 — Seven Chapters ---------------- */
  memories: [
    { id: "m1", num: "01", title: "Month One", date: "Our beginning", caption: "The start of something lovely", message: "The first chapter of us, and the beginning of so many little things to love.", src: px(30871573), aspect: "4 / 5" },
    { id: "m2", num: "02", title: "Month Two", date: "Growing closer", caption: "More reasons to smile", message: "Every message, laugh, and shared moment made being together feel a little more special.", src: px(20479952), aspect: "4 / 5" },
    { id: "m3", num: "03", title: "Month Three", date: "Finding our rhythm", caption: "The little things add up", message: "Somewhere along the way, your voice, your smile, and all your random things became my favorites.", src: px(11381917), aspect: "4 / 5" },
    { id: "m4", num: "04", title: "Month Four", date: "More memories", caption: "A favorite kind of feeling", message: "I love how ordinary moments feel special when they are shared with you.", src: px(33247309), aspect: "4 / 5" },
    { id: "m5", num: "05", title: "Month Five", date: "Closer still", caption: "Time well spent", message: "Each day gives me another reason to be grateful for the little world we share.", src: px(8231103), aspect: "4 / 3" },
    { id: "m6", num: "06", title: "Month Six", date: "Half a year of us", caption: "Still choosing you", message: "Six months in, and I still get butterflies thinking about you and everything we have ahead.", src: px(32745237), aspect: "4 / 5" },
    { id: "m7", num: "07", title: "Month Seven", date: "Here we are", caption: "My favorite person", message: "Seven months later, I would choose you all over again without thinking twice. Happy seven months, my love.", src: px(27205393), aspect: "4 / 5" },
  ],

  /* ---------------- Chapter — Cinema Day (optional) ---------------- */
  cinema: {
    title: "A NIGHT TO REMEMBER",
    date: "A date night together",
    film: "Our favorite story",
    seat: "F · 07",
    ticketNo: "007",
    description: "The best part of the evening was getting to share it with you.",
    src: px(8272138),
  },

  /* ---------------- Chapter — Little Things (optional) ---------------- */
  littleThings: [
    { id: "lt1", phrase: "kangalim piramitim", meaning: "A little phrase that feels like ours.", note: "Some words become special just because they belong to us." },
    { id: "lt2", phrase: "Your voice", meaning: "One of my favorite sounds.", note: "Even a little hello can make my day better." },
    { id: "lt3", phrase: "Your smile", meaning: "The kind of thing that gives me butterflies.", note: "I hope I get to see it a million more times." },
    { id: "lt4", phrase: "Your messages", meaning: "A little piece of you in the middle of my day.", note: "I love seeing your name pop up on my screen." },
    { id: "lt5", phrase: "The random things you say", meaning: "Unexpected, completely you, and always a favorite.", note: "I hope you never stop making me laugh." },
  ],

  /* ---------------- The Letter ---------------- */
  letter: {
    greeting: "To my favorite person,",
    paragraphs: [
      "I dont even know where to start because how am i supposed to fit 7 months of feelings into one little letter",
      "But here we are 7 months later and i still get butterflies because of you. its the little things that make me realize how much you mean to me. your messages your voice your smile and even the random things you say. somehow everything about you has become my favorite.",
      "Sometimes i wish i could pause time whenever im with you because i never want those moments to end. I hope you know that no matter how many days pass or how much things change i will always find a reason to choose you again.",
      "And if i had to do these 7 months all over again i would still choose you without thinking twice.",
    ],
    signoff: "happy 7 months my lovee. here's to us and everything thats still waiting for us ❤️",
  },

  /* ---------------- The Flower ---------------- */
  flowerMessage: "seven months, written down.",

  /* ---------------- About ---------------- */
  aboutText:
    "Seven months with Asya, kept in one place — photographs, numbers, a few words. Made for one person.",
};
