import type { SurveyStep, SurveyValues } from "./survey-types";

/** Product shots shown as a carousel on the “Initial thoughts?” Luupa intro question. */
const LUUPA_PRODUCT_GALLERY = [
  "/survey/product-01.png",
  "/survey/product-02.png",
  "/survey/product-03.png",
  "/survey/product-04.png",
  "/survey/product-05.png",
  "/survey/product-06.png",
  "/survey/product-07.png",
  "/survey/product-08.png",
] as const;

export const SURVEY_STEPS: SurveyStep[] = [
  {
    kind: "section",
    id: "section-why-survey",
    eyebrow: "Why we ask",
    title: "We’re building around you",
    subtitle:
      "A few honest answers help us understand what you actually need — not what we assume — so we can shape Luupa around real habits and priorities.",
  },
  {
    kind: "section",
    id: "section-vibe-check",
    title: "The Vibe Check 🤳✨",
    subtitle: "Routine & habits — quick and honest.",
  },
  {
    kind: "question",
    id: "q-reapply-vibe",
    field: "reapplyVibe",
    title:
      "On a typical day out (Uni, Work, Hanging out), how many times are you reaching for your lip balm/gloss?",
    input: "single_choice",
    options: [
      { value: "once_twice", label: "Once or twice", letter: "A" },
      {
        value: "phone_obsessed",
        label: 'Every time I check my phone (Obsessed)',
        letter: "B",
      },
      {
        value: "desert_only",
        label: "Only when my lips feel like a desert",
        letter: "C",
      },
      {
        value: "rarely_forget",
        label: "Rarely / I forget I have it",
        letter: "D",
      },
    ],
  },
  {
    kind: "question",
    id: "q-lip-language",
    field: "lipLanguage",
    title: 'What is your "Lip Language"? (What\'s in your bag right now?)',
    input: "single_choice",
    options: [
      {
        value: "classic_stick",
        label: "The classic stick (Chapstick / Labello)",
        letter: "A",
      },
      {
        value: "fancy_jar",
        label: 'The "fancy" jar / pot (Vaseline / Laneige)',
        letter: "B",
      },
      {
        value: "gloss_wand",
        label: "Gloss with a wand (The sticky life)",
        letter: "C",
      },
      { value: "liquid_lipstick", label: "Liquid lipstick", letter: "D" },
      {
        value: "five_floating",
        label: "I have 5 different ones floating at the bottom of my bag",
        letter: "E",
      },
    ],
  },
  {
    kind: "question",
    id: "q-lip-spend",
    field: "lipSpendMonthly",
    title:
      'Quick math: How much do you spend on your "Lip Collection" in a month? (EGP)',
    input: "single_choice",
    options: [
      { value: "under_200", label: "Under 200", letter: "A" },
      { value: "200_500", label: "200 – 500", letter: "B" },
      { value: "500_900", label: "500 – 900", letter: "C" },
      { value: "over_900", label: "900+", letter: "D" },
    ],
  },
  {
    kind: "section",
    id: "section-ick",
    title: 'The "Ick" Factor 🦠🥴',
    subtitle: "Identifying the pain — we’ve all been there.",
  },
  {
    kind: "question",
    id: "q-bag-dig",
    field: "bagDigScale",
    title:
      'Be honest — how many minutes a week do you spend "digging" through your bag to find your balm?',
    input: "scale_5",
    scaleLabels: {
      min: "1 → I'm organized",
      max: "5 → My bag is a black hole",
    },
  },
  {
    kind: "question",
    id: "q-finger-hygiene",
    field: "fingerHygienePublic",
    title:
      "Let's talk hygiene: Have you ever had to use your finger to apply balm in public and felt… a bit gross?",
    input: "single_choice",
    options: [
      { value: "yes_hate", label: "Yes, and I hate it.", letter: "A" },
      {
        value: "yes_ignore",
        label: "Yes, but I try not to think about it.",
        letter: "B",
      },
      {
        value: "no_sticks_wands",
        label: "No, I only use sticks / wands.",
        letter: "C",
      },
    ],
  },
  {
    kind: "question",
    id: "q-clip-outside",
    field: "clipOutsideScale",
    title:
      'If you could "clip" your favorite balm to the outside of your bag and apply it without ever touching it with your hands, would that change your life?',
    input: "scale_5",
    scaleLabels: {
      min: "1 → Not really",
      max: "5 → Absolute game changer",
    },
  },
  {
    kind: "section",
    id: "section-meet-luupa",
    title: "Meet Luupa 🔑💖",
    subtitle: "The validation — tell us what you think.",
  },
  {
    kind: "question",
    id: "q-initial-thoughts",
    field: "luupaInitialThoughts",
    title:
      'This is Luupa: A keychain that holds your balm and has a "magic spoon" built into the lid. Initial thoughts?',
    input: "text",
    placeholder: "Type your thoughts here…",
    gallery: [...LUUPA_PRODUCT_GALLERY],
  },
  {
    kind: "question",
    id: "q-luupa-logic",
    field: "luupaLogicAppeal",
    title: 'Which "Luupa Logic" appeals to you most?',
    input: "single_choice",
    options: [
      {
        value: "tool_spoon",
        label: "The Tool: The spoon means I never use my fingers again.",
        letter: "A",
      },
      {
        value: "accessory_charm",
        label:
          "The Accessory: It looks like a cute bag charm / luxury keychain.",
        letter: "B",
      },
      {
        value: "organization_keys",
        label: "The Organization: No more digging; it's always on my keys.",
        letter: "C",
      },
    ],
  },
  {
    kind: "question",
    id: "q-ready-diy",
    field: "readyVsDiy",
    title:
      'Would you rather buy Luupa "Ready-to-Glow" (Pre-filled) or "DIY" (Empty to fill with your own Dior / Summer Fridays / Vaseline)?',
    input: "single_choice",
    options: [
      {
        value: "pre_filled",
        label: "Pre-filled (Keep it simple)",
        letter: "A",
      },
      {
        value: "empty_loyal",
        label: "Empty (I'm loyal to my brand)",
        letter: "B",
      },
      {
        value: "bundle_both",
        label: "I want a bundle with both!",
        letter: "C",
      },
    ],
  },
  {
    kind: "question",
    id: "q-empty-charm",
    field: "emptyCharmBuy",
    title:
      'If Luupa was just an "Empty" charm (no balm, just an accessory), would you still buy it to hang on your bag?',
    input: "yes_no",
  },
  {
    kind: "section",
    id: "section-design",
    title: "Design & objections 🎨🤔",
    subtitle: "Help us nail the first drop.",
  },
  {
    kind: "question",
    id: "q-first-drop-vibe",
    field: "firstDropVibe",
    title: 'What "Vibe" should the first drop be?',
    input: "single_choice",
    options: [
      {
        value: "clean_girl",
        label: "Clean Girl: Soft pastels & matte finish",
        letter: "A",
      },
      {
        value: "cyber_y2k",
        label: "Cyber-Y2K: Electric pinks & high gloss",
        letter: "B",
      },
      {
        value: "old_money",
        label: "Old Money: Neutrals & gold hardware",
        letter: "C",
      },
    ],
  },
  {
    kind: "question",
    id: "q-biggest-concern",
    field: "biggestConcern",
    title: 'What is your biggest "Wait, let me think" concern about Luupa?',
    input: "single_choice",
    options: [
      { value: "pop_open", label: "Will it pop open in my bag?", letter: "A" },
      {
        value: "too_bulky",
        label: 'Is it too "bulky" for my keys?',
        letter: "B",
      },
      {
        value: "spoon_clean",
        label: "Is the spoon easy to clean?",
        letter: "C",
      },
      {
        value: "looks_cheap",
        label: 'Will it look "cheap" after a month?',
        letter: "D",
      },
    ],
  },
  {
    kind: "section",
    id: "section-price-lead",
    title: "The Price & The Lead 💸🎯",
    subtitle: "The business part — then we’re almost done.",
  },
  {
    kind: "question",
    id: "q-price-steal",
    field: "priceStealEgp",
    title:
      'At what price (EGP) would you think Luupa is a "steal" and buy it immediately?',
    input: "text",
    placeholder: "e.g. 450",
  },
  {
    kind: "question",
    id: "q-price-too-cheap",
    field: "priceTooCheapEgp",
    title:
      "At what price (EGP) would you start to doubt the quality (Too cheap)?",
    input: "text",
    placeholder: "e.g. 150",
  },
  {
    kind: "question",
    id: "q-price-think-twice",
    field: "priceThinkTwiceEgp",
    title:
      'At what price (EGP) does it become "Expensive — I\'d have to think about it"?',
    input: "text",
    placeholder: "e.g. 800",
  },
  {
    kind: "question",
    id: "q-waitlist",
    field: "waitlistLikely",
    title:
      'How likely are you to join the "Batch 01" waitlist (Only 50 units)?',
    input: "scale_5",
    scaleLabels: {
      min: "1 → Just browsing",
      max: "5 → Take my money!",
    },
  },
  {
    kind: "question",
    id: "q-city",
    field: "city",
    title: "Where do you live, bestie?",
    input: "single_choice",
    options: [
      { value: "cairo", label: "Cairo", letter: "A" },
      { value: "alexandria", label: "Alexandria", letter: "B" },
      { value: "other_specify", label: "Other — specify", letter: "C" },
    ],
    conditionalText: {
      showWhen: "other_specify",
      secondaryField: "cityOther",
      placeholder: "Your city…",
      label: "Specify your city",
    },
  },
  {
    kind: "question",
    id: "q-age",
    field: "ageRange",
    title: "Your age?",
    input: "single_choice",
    options: [
      { value: "16_22", label: "16–22", letter: "A" },
      { value: "23_30", label: "23–30", letter: "B" },
      { value: "30_plus", label: "30+", letter: "C" },
    ],
  },
];

export const initialSurveyValues = (): SurveyValues => ({
  reapplyVibe: "",
  lipLanguage: "",
  lipSpendMonthly: "",
  bagDigScale: "",
  fingerHygienePublic: "",
  clipOutsideScale: "",
  luupaInitialThoughts: "",
  luupaLogicAppeal: "",
  readyVsDiy: "",
  emptyCharmBuy: "",
  firstDropVibe: "",
  biggestConcern: "",
  priceStealEgp: "",
  priceTooCheapEgp: "",
  priceThinkTwiceEgp: "",
  waitlistLikely: "",
  city: "",
  cityOther: "",
  ageRange: "",
});
