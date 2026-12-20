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
      id: "p1", src: px(30271474), caption: "plate 01", date: "", aspect: "4 / 5",
      x: 4, y: 5, w: 15, rotate: -4, z: 2,
      mx: 3, my: 1, mw: 34, mrotate: -4,
    },
    {
      id: "p2", src: px(6317946), caption: "plate 02", date: "", aspect: "4 / 3",
      x: 26, y: 3, w: 24, rotate: 2, z: 1,
      mx: 46, my: 3, mw: 50, mrotate: 2,
    },
    {
      id: "p3", src: px(40161920), caption: "plate 03", date: "", aspect: "4 / 5",
      x: 64, y: 7, w: 14, rotate: 3, z: 3,
      mx: 5, my: 32, mw: 32, mrotate: 3,
    },
    {
      id: "p4", src: px(5177803), caption: "plate 04", date: "", aspect: "4 / 3",
      x: 10, y: 38, w: 22, rotate: -2, z: 4,
      mx: 48, my: 35, mw: 48, mrotate: -2,
    },
    {
      id: "p5", src: px(17461285), caption: "plate 05", date: "", aspect: "4 / 5",
      x: 40, y: 34, w: 15, rotate: 5, z: 2,
      mx: 3, my: 62, mw: 34, mrotate: 5,
    },
    {
      id: "p6", src: px(5910735), caption: "plate 06", date: "", aspect: "4 / 5",
      x: 72, y: 40, w: 14, rotate: -3, z: 5,
      mx: 46, my: 65, mw: 36, mrotate: -3,
    },
    {
      id: "p7", src: px(30794941), caption: "plate 07", date: "", aspect: "4 / 3",
      x: 22, y: 66, w: 24, rotate: 1.5, z: 3,
      mx: 5, my: 94, mw: 50, mrotate: 1.5,
    },
    {
      id: "p8", src: px(20479940), caption: "plate 08", date: "", aspect: "4 / 5",
      x: 56, y: 62, w: 15, rotate: -5, z: 4,
      mx: 50, my: 98, mw: 36, mrotate: -5,
    },
  ],

  /* ---------------- Chapter 02 — Seven Chapters ----------------
     captions, dates and messages are blank on purpose: write them
     yourself in the admin panel. Nothing here is invented.        */
  memories: [
    { id: "m1", num: "01", title: "Month One", date: "", caption: "", message: "", src: px(30871573), aspect: "4 / 5" },
    { id: "m2", num: "02", title: "Month Two", date: "", caption: "", message: "", src: px(20479952), aspect: "4 / 5" },
    { id: "m3", num: "03", title: "Month Three", date: "", caption: "", message: "", src: px(11381917), aspect: "4 / 5" },
    { id: "m4", num: "04", title: "Month Four", date: "", caption: "", message: "", src: px(33247309), aspect: "4 / 5" },
    { id: "m5", num: "05", title: "Month Five", date: "", caption: "", message: "", src: px(8231103), aspect: "4 / 3" },
    { id: "m6", num: "06", title: "Month Six", date: "", caption: "", message: "", src: px(32745237), aspect: "4 / 5" },
    { id: "m7", num: "07", title: "Month Seven", date: "", caption: "", message: "", src: px(27205393), aspect: "4 / 5" },
  ],

  /* ---------------- Chapter — Cinema Day (optional) ---------------- */
  cinema: {
    title: "CINEMA DAY",
    date: "",
    film: "",
    seat: "F · 07",
    ticketNo: "007",
    description: "",
    src: px(8272138),
  },

  /* ---------------- Chapter — Little Things (optional) ---------------- */
  littleThings: [
    { id: "lt1", phrase: "kangalim piramitim", meaning: "", note: "" },
    { id: "lt2", phrase: "the nickname", meaning: "", note: "" },
    { id: "lt3", phrase: "the phrase we use", meaning: "", note: "" },
    { id: "lt4", phrase: "the song", meaning: "", note: "" },
    { id: "lt5", phrase: "the look", meaning: "", note: "" },
  ],

  /* ---------------- The Letter ---------------- */
  letter: {
    greeting: "hey Asya,",
    paragraphs: [
      "I made this because I kept losing the little things — the way a certain song comes on and you light up, the photos I never got around to printing, the dates I didn't want to forget.",
      "Seven months isn't everything, but it's the part I have so far, and I wanted it in one place instead of scattered across my phone.",
      "So this is us, slowly. Come back to it whenever you like.",
    ],
    signoff: "—",
  },

  /* ---------------- The Flower ---------------- */
  flowerMessage: "seven months, written down.",

  /* ---------------- About ---------------- */
  aboutText:
    "Seven months with Asya, kept in one place — photographs, numbers, a few words. Made for one person.",
};
