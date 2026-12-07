"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ToolUIProps } from "@/components/tool-registry";

/* ─── Bidirectional Nepali Unicode <-> Preeti Engine ────────────── */

const UNICODE_TO_PREETI_DIGITS: Record<string, string> = {
  "०": ")",
  "१": "!",
  "२": "@",
  "३": "#",
  "४": "$",
  "५": "%",
  "६": "^",
  "७": "&",
  "८": "*",
  "९": "(",
};

const UNICODE_TO_PREETI_CONJUNCTS: Array<[string, string]> = [
  ["क्ष्", "I"],
  ["क्ष", "If"],
  ["त्र्", "Q"],
  ["त्र", "q"],
  ["ज्ञ्", "1"],
  ["ज्ञ", "1"],
  ["श्र", ">"],
  ["त्त", "Q"],
  ["द्ध", "¢"],
  ["द्व", "å"],
  ["द्य", "B"],
  ["हृ", "x["],
  ["रु", "?"],
  ["रू", "¿"],
  ["ङ्ग", "ª\\u"],
  ["ङ्क", "ª\\s"],
];

const UNICODE_TO_PREETI_HALF: Record<string, string> = {
  क: "S",
  ख: "V",
  ग: "U",
  घ: "£",
  ङ: "ª\\",
  च: "R",
  छ: "5\\",
  ज: "H",
  झ: "Em",
  ञ: "~",
  ट: "6\\",
  ठ: "7\\",
  ड: "8\\",
  ढ: "9\\",
  ण: "0",
  त: "T",
  थ: "Y",
  द: "b\\",
  ध: "W",
  न: "G",
  प: "K",
  फ: "Km",
  ब: "A",
  भ: "E",
  म: "D",
  य: "O",
  र: "|",
  ल: "N",
  व: "J",
  श: "Z",
  ष: "I",
  स: ":",
  ह: "X",
};

const UNICODE_TO_PREETI_FULL: Record<string, string> = {
  अ: "c",
  आ: "cf",
  इ: "O",
  ई: "O{",
  उ: "p",
  ऊ: "pm",
  ऋ: "C",
  ए: "P",
  ऐ: "P]",
  ओ: "cf]",
  औ: "cf}",
  क: "s",
  ख: "v",
  ग: "u",
  घ: "3",
  ङ: "ª",
  च: "r",
  छ: "5",
  ज: "h",
  झ: "em",
  ञ: "`",
  ट: "6",
  ठ: "7",
  ड: "8",
  ढ: "9",
  ण: "0f",
  त: "t",
  थ: "y",
  द: "b",
  ध: "w",
  न: "g",
  प: "k",
  फ: "km",
  ब: "a",
  भ: "e",
  म: "d",
  य: "o",
  र: "/",
  ल: "n",
  व: "j",
  श: "z",
  ष: "if",
  स: ";",
  ह: "x",
  "ा": "f",
  "ी": "L",
  "ु": "'",
  "ू": '"',
  "ृ": "[",
  "े": "]",
  "ै": "}",
  "ो": "f]",
  "ौ": "f}",
  "ं": "+",
  "ँ": "F",
  "ः": "M",
  "्": "\\",
  "।": ".",
  "॥": "..",
};

const DEV_CONSONANT_RE = /[\u0915-\u0939]/;
const DEV_MATRA_RE = /[\u093E-\u094D\u0901-\u0903]/;

export function unicodeToPreeti(input: string): string {
  if (!input) return "";

  // 1. Pre-normalize common Nepali Unicode sequences:
  // Move hraswo eekar (ि) before consonant cluster, and repha (र्) after consonant+matra
  let text = input;

  // Handle रु / रू before generic र
  text = text.replace(/रु/g, "?").replace(/रू/g, "¿");

  // Reorder Repha: र् + cluster + optional matras -> cluster + matras + {
  text = text.replace(
    /र्((?:[\u0915-\u0939]्)*[\u0915-\u0939][\u093E-\u094C\u0901-\u0903]*)/g,
    "$1{"
  );

  // Reorder hraswo eekar (ि): (cluster) + ि -> l + (cluster)
  text = text.replace(
    /((?:[\u0915-\u0939]्)*[\u0915-\u0939])ि/g,
    "l$1"
  );

  // Post-consonant र (् + र): e.g. प्र -> k| , क्र -> s|
  text = text.replace(/([\u0915-\u0939])्र/g, "$1|");

  let out = "";
  let i = 0;
  while (i < text.length) {
    // Check multi-char conjuncts first
    let matched = false;
    for (const [uni, pre] of UNICODE_TO_PREETI_CONJUNCTS) {
      if (text.startsWith(uni, i)) {
        out += pre;
        i += uni.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    const ch = text[i];
    const next = text[i + 1];

    // Consonant + Virama (्) -> half form if followed by another consonant or at word end
    if (DEV_CONSONANT_RE.test(ch) && next === "्") {
      if (UNICODE_TO_PREETI_HALF[ch]) {
        out += UNICODE_TO_PREETI_HALF[ch];
        i += 2;
        continue;
      }
    }

    if (UNICODE_TO_PREETI_DIGITS[ch]) {
      out += UNICODE_TO_PREETI_DIGITS[ch];
      i += 1;
      continue;
    }

    if (UNICODE_TO_PREETI_FULL[ch]) {
      out += UNICODE_TO_PREETI_FULL[ch];
      i += 1;
      continue;
    }

    // Keep spaces, Latin chars, newlines, and already-mapped tokens (l, {, |, ?, ¿)
    out += ch;
    i += 1;
  }

  return out;
}

const PREETI_TO_UNICODE_MULTI: Array<[string, string]> = [
  ["cf]", "ओ"],
  ["cf}", "औ"],
  ["cf", "आ"],
  ["O{", "ई"],
  ["pm", "ऊ"],
  ["P]", "ऐ"],
  ["c+", "अं"],
  ["cM", "अः"],
  ["f]", "ो"],
  ["f}", "ौ"],
  ["If", "क्ष"],
  ["0f", "ण"],
  ["em", "झ"],
  ["km", "फ"],
  ["if", "ष"],
  ["Em", "झ्"],
  ["Km", "फ्"],
  ["x[", "हृ"],
  ["..", "॥"],
];

const PREETI_TO_UNICODE_SINGLE: Record<string, string> = {
  c: "अ",
  O: "इ",
  p: "उ",
  C: "ऋ",
  P: "ए",
  s: "क",
  v: "ख",
  u: "ग",
  "3": "घ",
  "ª": "ङ",
  r: "च",
  "5": "छ",
  h: "ज",
  "`": "ञ",
  "6": "ट",
  "7": "ठ",
  "8": "ड",
  "9": "ढ",
  t: "त",
  y: "थ",
  b: "द",
  w: "ध",
  g: "न",
  k: "प",
  a: "ब",
  e: "भ",
  d: "म",
  o: "य",
  "/": "र",
  n: "ल",
  j: "व",
  z: "श",
  ";": "स",
  x: "ह",
  q: "त्र",
  "1": "ज्ञ",
  ">": "श्र",
  Q: "त्त",
  "¢": "द्ध",
  "å": "द्व",
  B: "द्य",
  "?": "रु",
  "¿": "रू",
  S: "क्",
  V: "ख्",
  U: "ग्",
  "£": "घ्",
  R: "च्",
  H: "ज्",
  "~": "ञ्",
  "0": "ण्",
  T: "त्",
  Y: "थ्",
  W: "ध्",
  G: "न्",
  K: "प्",
  A: "ब्",
  E: "भ्",
  D: "म्",
  I: "ष्",
  ":": "स्",
  N: "ल्",
  J: "व्",
  Z: "श्",
  X: "ह्",
  f: "ा",
  L: "ी",
  "'": "ु",
  '"': "ू",
  "[": "ृ",
  "]": "े",
  "}": "ै",
  "+": "ं",
  F: "ँ",
  M: "ः",
  "\\": "्",
  "|": "्र",
  ".": "।",
  ")": "०",
  "!": "१",
  "@": "२",
  "#": "३",
  $: "४",
  "%": "५",
  "^": "६",
  "&": "७",
  "*": "८",
  "(": "९",
};

export function preetiToUnicode(input: string): string {
  if (!input) return "";

  let raw = "";
  let i = 0;
  while (i < input.length) {
    let matched = false;
    for (const [pre, uni] of PREETI_TO_UNICODE_MULTI) {
      if (input.startsWith(pre, i)) {
        raw += uni;
        i += pre.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;

    const ch = input[i];
    if (ch === "l") {
      raw += "\uE001"; // temporary marker for hraswo eekar (ि)
      i += 1;
      continue;
    }
    if (ch === "{") {
      raw += "\uE002"; // temporary marker for repha (र्)
      i += 1;
      continue;
    }
    raw += PREETI_TO_UNICODE_SINGLE[ch] ?? ch;
    i += 1;
  }

  // Reorder hraswo eekar marker (\uE001) after consonant cluster
  raw = raw.replace(
    /\uE001((?:[\u0915-\u0939]्)*[\u0915-\u0939])/g,
    "$1ि"
  );
  raw = raw.replace(/\uE001/g, "ि");

  // Reorder repha marker (\uE002) before consonant cluster
  raw = raw.replace(
    /((?:[\u0915-\u0939]्)*[\u0915-\u0939][\u093E-\u094C\u0901-\u0903]*)\uE002/g,
    "र्$1"
  );
  raw = raw.replace(/\uE002/g, "र्");

  // Clean up accidental double virama + matra edge cases
  void DEV_MATRA_RE;
  return raw;
}

const STORAGE_KEY = "fileswow-unicode-preeti-state";

/* ─── Romanized Nepali Transliteration & Suggestion Engine ─────── */

const NEPALI_ROMAN_DICT: Record<string, string[]> = {
  nepali: ["नेपाली", "नेपली", "नेपलि", "नेफलि", "नेपालि"],
  nepal: ["नेपाल", "नेपल", "नेफाल"],
  namaste: ["नमस्ते", "नमश्ते"],
  namaskar: ["नमस्कार"],
  janak: ["जनक"],
  sanjel: ["सन्जेल", "सञ्जेल"],
  kathmandu: ["काठमाडौं", "काठमाण्डौ"],
  pokhara: ["पोखरा"],
  lalitpur: ["ललितपुर"],
  bhaktapur: ["भक्तपुर"],
  biratnagar: ["विराटनगर"],
  dhanyabad: ["धन्यवाद", "धन्यबाद"],
  kripaya: ["कृपया"],
  subha: ["शुभ"],
  shubha: ["शुभ"],
  mero: ["मेरो"],
  hamro: ["हाम्रो"],
  timro: ["तिम्रो"],
  tapai: ["तपाईं", "तपाई"],
  tapaiko: ["तपाईंको", "तपाईको"],
  desh: ["देश"],
  ghar: ["घर"],
  pani: ["पानी", "पनि"],
  khana: ["खाना"],
  ramro: ["राम्रो"],
  thulo: ["ठूलो", "ठुलो"],
  sano: ["सानो"],
  manche: ["मान्छे"],
  sathi: ["साथी"],
  maya: ["माया"],
  samaya: ["समय"],
  kaam: ["काम"],
  kam: ["काम", "कम"],
  bikas: ["विकास", "बिकास"],
  sarkar: ["सरकार"],
  janata: ["जनता"],
  shiksha: ["शिक्षा"],
  swasthya: ["स्वास्थ्य"],
  bhasha: ["भाषा"],
  sanskriti: ["संस्कृति"],
  pradesh: ["प्रदेश"],
  jilla: ["जिल्ला"],
  nagar: ["नगर"],
  gaun: ["गाउँ"],
  sagarmatha: ["सगरमाथा"],
  himal: ["हिमाल"],
  nadi: ["नदी"],
  bato: ["बाटो"],
  kitab: ["किताब"],
  kalam: ["कलम"],
  chha: ["छ"],
  cha: ["छ", "च"],
  chhan: ["छन्"],
  ho: ["हो"],
  hoina: ["होइन"],
  hunchha: ["हुन्छ"],
  huncha: ["हुन्छ"],
  garnu: ["गर्नु"],
  garne: ["गर्ने"],
  bhayo: ["भयो"],
  thiyo: ["थियो"],
  aaja: ["आज"],
  bholi: ["भोलि"],
  hijo: ["हिजो"],
  bihana: ["बिहान"],
  beluka: ["बेलुका"],
  raati: ["राति"],
  din: ["दिन"],
  mahina: ["महिना"],
  barsa: ["वर्ष", "बर्ष"],
  shri: ["श्री"],
  shree: ["श्री"],
  khabar: ["खबर"],
  sanchai: ["सन्चै"],
  ke: ["के"],
  kina: ["किन"],
  kaha: ["कहाँ", "कहा"],
  kahile: ["कहिले"],
  kasari: ["कसरी"],
  ko: ["को"],
  ma: ["म", "मा"],
  ta: ["त"],
  ni: ["नि"],
  ra: ["र"],
  wa: ["वा"],
  ki: ["कि", "की"],
  ek: ["एक"],
  dui: ["दुई"],
  tin: ["तीन"],
  char: ["चार"],
  panch: ["पाँच"],
  sundar: ["सुन्दर"],
  rajdhani: ["राजधानी"],
  nepaliko: ["नेपालीको"],
  nepalko: ["नेपालको"],
  nivedan: ["निवेदन", "निबेदन"],
  shriman: ["श्रीमान्", "श्रीमान"],
  mahodaya: ["महोदय"],
  bishaya: ["विषय"],
  sambandha: ["सम्बन्धमा", "सम्बन्ध"],
  karyalaya: ["कार्यालय"],
  pramukh: ["प्रमुख"],
  adhyaksha: ["अध्यक्ष"],
  suchana: ["सूचना"],
  jankari: ["जानकारी"],
  anurodh: ["अनुरोध"],
  sifaris: ["सिफारिस"],
  pramanpatra: ["प्रमाणपत्र"],
  nagarikta: ["नागरिकता"],
  hastakshar: ["हस्ताक्षर"],
  miti: ["मिति"],
  thegana: ["ठेगाना"],
  samparka: ["सम्पर्क"],
  mobile: ["मोबाइल"],
  vyapar: ["व्यापार"],
  company: ["कम्पनी"],
  bank: ["बैंक"],
  khata: ["खाता"],
  rakam: ["रकम"],
  bhuktani: ["भुक्तानी"],
  birgunj: ["वीरगन्ज"],
  butwal: ["बुटवल"],
  dharan: ["धरान"],
  chitwan: ["चितवन"],
  janakpur: ["जनकपुर"],
  nepalgunj: ["नेपालगन्ज"],
  nagarpalika: ["नगरपालिका"],
  gaunpalika: ["गाउँपालिका"],
  wada: ["वडा"],
  swagatham: ["स्वागतम्"],
  shubhakamana: ["शुभकामना"],
  badhai: ["बधाई"],
  hardik: ["हार्दिक"],
  atyanta: ["अत्यन्त"],
  jaruri: ["जरुरी"],
  aawashyak: ["आवश्यक"],
  karwahi: ["कारवाही"],
  garchhu: ["गर्दछु", "गर्छु"],
  gardachhu: ["गर्दछु"],
  garnuhos: ["गर्नुहोस्"],
  aaunuhos: ["आउनुहोस्"],
  jaanuhos: ["जानुहोस्"],
  pathaunuhos: ["पठाउनुहोस्"],
  linuhos: ["लिनुहोस्"],
  dinuhos: ["दिनुहोस्"],
  ahile: ["अहिले"],
  sadhai: ["सधैं"],
  dherai: ["धेरै"],
  naya: ["नयाँ"],
  purano: ["पुरानो"],
  sabai: ["सबै"],
  sambandhit: ["सम्बन्धित"],
  vyakti: ["व्यक्ति"],
  byakti: ["व्यक्ति"],
  pragati: ["प्रगति"],
  uttarottar: ["उत्तरोत्तर"],
  vyakta: ["व्यक्त"],
};

const EXTRA_NEPALI_WORDS = [
  "नमस्ते", "नमस्कार", "नेपाल", "नेपाली", "नेपालको", "नेपालीको", "काठमाडौं", "पोखरा", "ललितपुर",
  "भक्तपुर", "विराटनगर", "वीरगन्ज", "बुटवल", "धरान", "चितवन", "जनकपुर", "नेपालगन्ज", "सगरमाथा",
  "धन्यवाद", "कृपया", "स्वागतम्", "हार्दिक", "बधाई", "शुभकामना", "उत्तरोत्तर", "प्रगतिको",
  "श्रीमान्", "महोदय", "विषय", "निवेदन", "कार्यालय", "प्रमुख", "अध्यक्ष", "सूचना", "जानकारी",
  "अनुरोध", "सिफारिस", "प्रमाणपत्र", "नागरिकता", "हस्ताक्षर", "मिति", "ठेगाना", "सम्पर्क",
  "नगरपालिका", "गाउँपालिका", "प्रदेश", "जिल्ला", "वडा", "सरकार", "जनता", "विकास", "शिक्षा",
  "स्वास्थ्य", "भाषा", "संस्कृति", "राजधानी", "सुन्दर", "हिमाली", "देश", "परिवार", "साथी",
  "मेरो", "हाम्रो", "तपाईं", "तपाईंको", "आज", "भोलि", "हिजो", "अहिले", "सधैं", "धेरै", "राम्रो",
  "गर्नुहोस्", "आउनुहोस्", "जानुहोस्", "पठाउनुहोस्", "लिनुहोस्", "दिनुहोस्", "गर्दछु", "हुन्छ", "छैन",
  "सम्बन्धमा", "आवश्यक", "कारवाही", "गरिपाऊँ", "अत्यन्त", "जरुरी", "सबै", "सम्बन्धित",
];

const NEPALI_UNICODE_VOCAB: string[] = Array.from(
  new Set([...EXTRA_NEPALI_WORDS, ...Object.values(NEPALI_ROMAN_DICT).flat()])
);

const NEPALI_NEXT_WORD: Record<string, string[]> = {
  "नेपाल": ["सरकार", "एक", "देश", "राष्ट्", "को"],
  "नेपाली": ["भाषा", "जनता", "नागरिक", "संस्कृति", "रुपैयाँ"],
  "मेरो": ["नाम", "घर", "देश", "साथी", "निवेदन"],
  "हाम्रो": ["देश", "नेपाल", "कार्यालय", "परिवार", "कम्पनी"],
  "तपाईंको": ["नाम", "ठेगाना", "सहयोग", "स्वास्थ्य", "सम्पर्क"],
  "श्रीमान्": ["प्रमुख", "अध्यक्ष", "महोदय", "ज्यू", "सचिव"],
  "हार्दिक": ["बधाई", "शुभकामना", "स्वागतम्", "आभार", "धन्यवाद"],
  "अत्यन्त": ["जरुरी", "सुन्दर", "राम्रो", "महत्वपूर्ण"],
  "आवश्यक": ["कारवाही", "जानकारी", "कागजात", "सहयोग"],
  "उपरोक्त": ["सम्बन्धमा", "विषयमा", "बमोजिम"],
  "काठमाडौं": ["नेपालको", "महानगरपालिका", "जिल्ला", "उपत्यका"],
  "धन्यवाद": ["व्यक्त", "सहित", "छ"],
};

function getUnicodeAutocompleteCandidates(prefix: string): string[] {
  if (!prefix || prefix.length < 1) return [];
  const matches = NEPALI_UNICODE_VOCAB.filter((w) => w.startsWith(prefix) && w !== prefix);
  return matches.slice(0, 5);
}

const ROMAN_CONS: Array<[string, string]> = [
  ["ksh", "क्ष"],
  ["chh", "छ"],
  ["shr", "श्र"],
  ["gy", "ज्ञ"],
  ["kh", "ख"],
  ["gh", "घ"],
  ["ng", "ङ"],
  ["ch", "च"],
  ["jh", "झ"],
  ["ny", "ञ"],
  ["th", "थ"],
  ["dh", "ध"],
  ["ph", "फ"],
  ["bh", "भ"],
  ["sh", "श"],
  ["tr", "त्र"],
  ["Th", "ठ"],
  ["Dh", "ढ"],
  ["k", "क"],
  ["g", "ग"],
  ["c", "च"],
  ["j", "ज"],
  ["T", "ट"],
  ["D", "ड"],
  ["N", "ण"],
  ["t", "त"],
  ["d", "द"],
  ["n", "न"],
  ["p", "प"],
  ["f", "फ"],
  ["b", "ब"],
  ["m", "म"],
  ["y", "य"],
  ["r", "र"],
  ["l", "ल"],
  ["w", "व"],
  ["v", "व"],
  ["s", "स"],
  ["h", "ह"],
  ["x", "क्ष"],
];

const ROMAN_VOWELS_INDEP: Array<[string, string]> = [
  ["aa", "आ"],
  ["ee", "ई"],
  ["ii", "ई"],
  ["oo", "ऊ"],
  ["uu", "ऊ"],
  ["ai", "ऐ"],
  ["au", "औ"],
  ["ou", "औ"],
  ["ri", "ऋ"],
  ["a", "अ"],
  ["i", "इ"],
  ["u", "उ"],
  ["e", "ए"],
  ["o", "ओ"],
];

const ROMAN_MATRAS: Array<[string, string]> = [
  ["aa", "ा"],
  ["ee", "ी"],
  ["ii", "ी"],
  ["oo", "ू"],
  ["uu", "ू"],
  ["ai", "ै"],
  ["au", "ौ"],
  ["ou", "ौ"],
  ["ri", "ृ"],
  ["a", ""],
  ["i", "ि"],
  ["u", "ु"],
  ["e", "े"],
  ["o", "ो"],
];

function romanToDevanagariCore(word: string, longI = false, longA = false): string {
  const w = word.trim();
  if (!w) return "";
  let out = "";
  let i = 0;

  while (i < w.length) {
    // Check consonant
    let cons: string | null = null;
    let consLen = 0;
    for (const [rom, dev] of ROMAN_CONS) {
      if (w.slice(i, i + rom.length).toLowerCase() === rom.toLowerCase() &&
          (rom === "T" || rom === "D" || rom === "N" || rom === "Th" || rom === "Dh"
            ? w.startsWith(rom, i)
            : true)) {
        cons = dev;
        consLen = rom.length;
        break;
      }
    }

    if (cons) {
      i += consLen;
      // Check vowel matra after consonant
      let matra: string | null = null;
      let matraLen = 0;
      for (const [vRom, vMatra] of ROMAN_MATRAS) {
        if (w.slice(i, i + vRom.length).toLowerCase() === vRom) {
          matra = vMatra;
          matraLen = vRom.length;
          // Handle longA / longI variants
          if (vRom === "a" && longA && i + 1 < w.length) matra = "ा";
          if (vRom === "i" && longI) matra = "ी";
          break;
        }
      }

      if (matra !== null) {
        out += cons + matra;
        i += matraLen;
      } else {
        // Consonant followed by another consonant or end of word
        const nextIsCons = i < w.length && ROMAN_CONS.some(([r]) => w.slice(i, i + r.length).toLowerCase() === r.toLowerCase());
        out += nextIsCons ? `${cons}्` : cons;
      }
      continue;
    }

    // Independent vowel
    let vowel: string | null = null;
    let vLen = 0;
    for (const [vRom, vDev] of ROMAN_VOWELS_INDEP) {
      if (w.slice(i, i + vRom.length).toLowerCase() === vRom) {
        vowel = vDev;
        vLen = vRom.length;
        break;
      }
    }
    if (vowel) {
      out += vowel;
      i += vLen;
      continue;
    }

    out += w[i];
    i += 1;
  }

  return out;
}

export function getRomanNepaliCandidates(word: string): string[] {
  const lower = word.toLowerCase();
  if (!lower || !/^[a-z]+$/i.test(lower)) return [];

  const set = new Set<string>();
  if (NEPALI_ROMAN_DICT[lower]) {
    for (const item of NEPALI_ROMAN_DICT[lower]) set.add(item);
  }

  // Generate phonetic variants
  set.add(romanToDevanagariCore(word, false, false));
  set.add(romanToDevanagariCore(word, true, true));
  set.add(romanToDevanagariCore(word, true, false));
  set.add(romanToDevanagariCore(word, false, true));

  // Prefix matches from dictionary if fewer than 5
  if (set.size < 5 && lower.length >= 2) {
    for (const [k, vals] of Object.entries(NEPALI_ROMAN_DICT)) {
      if (k.startsWith(lower) && k !== lower) {
        set.add(vals[0]);
        if (set.size >= 5) break;
      }
    }
  }

  return Array.from(set).filter(Boolean).slice(0, 5);
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function UnicodeToPreetiTool({ onError }: ToolUIProps) {
  const [direction, setDirection] = useState<"uni2preeti" | "preeti2uni">("uni2preeti");
  const [inputText, setInputText] = useState("");
  const [copied, setCopied] = useState(false);
  const [wordMenuOpen, setWordMenuOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [downloadingDocx, setDownloadingDocx] = useState(false);
  const [romanTyping, setRomanTyping] = useState(true);
  const [showRawPreeti, setShowRawPreeti] = useState(false);
  const [fontSizePx, setFontSizePx] = useState(19);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [cursorPos, setCursorPos] = useState(0);
  const [activeCandIdx, setActiveCandIdx] = useState(0);
  const [dismissedWord, setDismissedWord] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const inputTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const txtInputRef = useRef<HTMLInputElement | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Restore saved text on mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { text?: string; direction?: "uni2preeti" | "preeti2uni"; fontSizePx?: number };
        if (typeof parsed.text === "string") setInputText(parsed.text);
        if (parsed.direction === "uni2preeti" || parsed.direction === "preeti2uni") {
          setDirection(parsed.direction);
        }
        if (typeof parsed.fontSizePx === "number") setFontSizePx(parsed.fontSizePx);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  // Auto-save text locally (only after hydrated state commits)
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ text: inputText, direction, fontSizePx }));
    } catch {
      // Ignore
    }
  }, [hydrated, inputText, direction, fontSizePx]);

  // Close Word dropdown on outside click
  useEffect(() => {
    if (!wordMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setWordMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onDown);
    return () => window.removeEventListener("mousedown", onDown);
  }, [wordMenuOpen]);

  // Lock body scroll in fullscreen and support Escape to exit
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onEsc);
    };
  }, [isFullscreen]);

  const outputText = useMemo(() => {
    return direction === "uni2preeti" ? unicodeToPreeti(inputText) : preetiToUnicode(inputText);
  }, [inputText, direction]);

  const unicodeContent = direction === "uni2preeti" ? inputText : outputText;
  const preetiContent = direction === "uni2preeti" ? outputText : inputText;

  const handleSwap = () => {
    const nextInput = outputText;
    setDirection((d) => (d === "uni2preeti" ? "preeti2uni" : "uni2preeti"));
    setInputText(nextInput);
  };

  const handleCopy = async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onError?.("Clipboard copy failed. Please select and copy manually.");
    }
  };

  const toggleVoiceTyping = () => {
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      onError?.("Nepali voice typing requires Chrome, Edge, or a browser with Web Speech API support.");
      return;
    }
    try {
      const rec = new Rec();
      rec.lang = "ne-NP";
      rec.continuous = true;
      rec.interimResults = false;
      rec.onresult = (ev) => {
        let added = "";
        for (let i = 0; i < ev.results.length; i++) {
          const item = ev.results[i];
          if (item && item[0]) {
            added += (added ? " " : "") + item[0].transcript;
          }
        }
        if (added.trim()) {
          setDirection("uni2preeti");
          setInputText((prev) => (prev.trim() ? `${prev.trim()} ${added.trim()}` : added.trim()));
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
      onError?.("Could not start microphone for Nepali voice typing.");
    }
  };

  const downloadWordDoc = async (variant: "unicode" | "preeti") => {
    const content = variant === "unicode" ? unicodeContent : preetiContent;
    if (!content.trim()) {
      onError?.("Please enter some text before downloading.");
      return;
    }
    setWordMenuOpen(false);
    setDownloadingDocx(true);
    try {
      const { Document, Packer, Paragraph, TextRun } = await import("docx");
      const lines = content.split(/\r?\n/);
      const doc = new Document({
        sections: [
          {
            children: lines.map(
              (line) =>
                new Paragraph({
                  children: [
                    new TextRun({
                      text: line,
                      font: variant === "preeti" ? "Preeti" : "Nirmala UI",
                      size: 28, // 14pt
                    }),
                  ],
                })
            ),
          },
        ],
      });
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = variant === "unicode" ? "nepali-unicode.docx" : "nepali-preeti.docx";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : "Failed to generate Word (.docx) file.");
    } finally {
      setDownloadingDocx(false);
    }
  };

  const downloadTxt = (variant: "unicode" | "preeti") => {
    const content = variant === "unicode" ? unicodeContent : preetiContent;
    if (!content.trim()) {
      onError?.("Please enter some text before downloading.");
      return;
    }
    setWordMenuOpen(false);
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = variant === "unicode" ? "nepali-unicode.txt" : "nepali-preeti.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const insertAtCursor = (char: string) => {
    const pos = inputTextareaRef.current?.selectionStart ?? cursorPos;
    const next = inputText.slice(0, pos) + char + inputText.slice(pos);
    const nextPos = pos + char.length;
    setInputText(next);
    setCursorPos(nextPos);
    requestAnimationFrame(() => {
      if (inputTextareaRef.current) {
        inputTextareaRef.current.focus();
        inputTextareaRef.current.setSelectionRange(nextPos, nextPos);
      }
    });
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;

  // Detect active Roman word, Devanagari prefix, OR next-word prediction at cursor
  const activeSuggestion = useMemo(() => {
    if (direction !== "uni2preeti" || !romanTyping) return null;
    const before = inputText.slice(0, cursorPos);

    // 1. Romanized English word at cursor
    const romanMatch = before.match(/([a-zA-Z]+)$/);
    if (romanMatch) {
      const word = romanMatch[1];
      if (dismissedWord === word) return null;
      const candidates = getRomanNepaliCandidates(word);
      if (candidates.length === 0) return null;
      return {
        mode: "roman" as const,
        label: word,
        start: cursorPos - word.length,
        end: cursorPos,
        candidates,
      };
    }

    // 2. Direct Devanagari Unicode word prefix autocomplete
    const devMatch = before.match(/([\u0900-\u097F]+)$/);
    if (devMatch) {
      const word = devMatch[1];
      if (dismissedWord === word) return null;
      const candidates = getUnicodeAutocompleteCandidates(word);
      if (candidates.length === 0) return null;
      return {
        mode: "unicode" as const,
        label: word,
        start: cursorPos - word.length,
        end: cursorPos,
        candidates,
      };
    }

    // 3. Next-word prediction right after a space following a Devanagari word
    const nextMatch = before.match(/([\u0900-\u097F]+)\s$/);
    if (nextMatch) {
      const prevWord = nextMatch[1];
      if (dismissedWord === `__next__${prevWord}`) return null;
      const candidates = NEPALI_NEXT_WORD[prevWord];
      if (!candidates || candidates.length === 0) return null;
      return {
        mode: "next" as const,
        label: `Next after "${prevWord}"`,
        start: cursorPos,
        end: cursorPos,
        candidates,
      };
    }

    return null;
  }, [direction, romanTyping, inputText, cursorPos, dismissedWord]);

  const safeCandIdx = activeSuggestion
    ? Math.min(activeCandIdx, activeSuggestion.candidates.length - 1)
    : 0;

  const commitCandidate = (candidate: string, appendSpace: boolean) => {
    if (!activeSuggestion) return;
    const insert = appendSpace ? `${candidate} ` : candidate;
    const next =
      inputText.slice(0, activeSuggestion.start) +
      insert +
      inputText.slice(activeSuggestion.end);
    const nextCaret = activeSuggestion.start + insert.length;
    setInputText(next);
    setActiveCandIdx(0);
    setDismissedWord(null);
    requestAnimationFrame(() => {
      if (inputTextareaRef.current) {
        inputTextareaRef.current.focus();
        inputTextareaRef.current.setSelectionRange(nextCaret, nextCaret);
        setCursorPos(nextCaret);
      }
    });
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!activeSuggestion) return;
    const count = activeSuggestion.candidates.length;
    if (e.key === "Escape") {
      e.preventDefault();
      setDismissedWord(
        activeSuggestion.mode === "next" ? `__next__${activeSuggestion.label}` : activeSuggestion.label
      );
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveCandIdx((i) => (i + 1) % count);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveCandIdx((i) => (i - 1 + count) % count);
      return;
    }
    if (e.key === "Tab" || e.key === "Enter" || (e.key === " " && activeSuggestion.mode !== "next")) {
      e.preventDefault();
      commitCandidate(activeSuggestion.candidates[safeCandIdx], e.key === " " || e.key === "Tab");
      return;
    }
    if (/^[1-5]$/.test(e.key)) {
      const idx = Number(e.key) - 1;
      if (idx < count) {
        e.preventDefault();
        commitCandidate(activeSuggestion.candidates[idx], true);
      }
    }
  };

  return (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[9990] w-screen max-w-full box-border bg-bg-base p-2.5 sm:p-4 flex flex-col gap-3 overflow-y-auto"
          : "space-y-4"
      }
    >
      <style>{`
        @font-face {
          font-family: 'PreetiWeb';
          src: url('/fonts/preeti.ttf') format('truetype');
          font-weight: normal;
          font-style: normal;
          font-display: swap;
        }
      `}</style>
      <input
        ref={txtInputRef}
        type="file"
        accept=".txt,text/plain"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const txt = await f.text();
          setInputText(txt);
          e.target.value = "";
        }}
      />

      {/* Pro Nepali Studio Utility Bar */}
      <div className="px-3 py-2 rounded-xs border-2 border-border-strong bg-bg-warm flex flex-wrap items-center justify-between gap-2 shadow-[2px_2px_0px_var(--shadow-color)]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-text-tertiary mr-1">
            Templates:
          </span>
          {(
            [
              ["Sample", "नेपाल एक सुन्दर हिमाली देश हो। काठमाडौं नेपालको राजधानी हो।"],
              ["निवेदन", "श्रीमान् प्रमुख ज्यू,\nविषयः आवश्यक कारवाही गरिपाऊँ।\n\nमहोदय,\nउपरोक्त सम्बन्धमा मेरो निवेदन पेश गर्दछु।"],
              ["सूचना", "अत्यन्त जरुरी सूचना !\nसबै सम्बन्धित व्यक्तिहरूलाई जानकारी गराइन्छ कि..."],
              ["शुभकामना", "हार्दिक बधाई तथा उत्तरोत्तर प्रगतिको शुभकामना व्यक्त गर्दछु।"],
            ] as const
          ).map(([lbl, txt]) => (
            <button
              key={lbl}
              type="button"
              onClick={() => {
                setDirection("uni2preeti");
                setInputText(txt);
              }}
              className="px-2 py-1 rounded-xs border border-border-strong bg-bg-surface hover:bg-bg-elevated text-[11px] font-semibold text-text-primary cursor-pointer"
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => txtInputRef.current?.click()}
            className="px-2.5 py-1 rounded-xs border border-border-strong bg-bg-surface hover:bg-bg-elevated text-[11px] font-mono font-bold uppercase cursor-pointer"
          >
            ↑ Upload .txt
          </button>
          <div className="inline-flex items-center border border-border-strong rounded-xs bg-bg-surface overflow-hidden">
            <button
              type="button"
              onClick={() => setFontSizePx((s) => Math.max(14, s - 2))}
              title="Decrease font size"
              className="px-2 py-1 text-[11px] font-mono font-bold hover:bg-bg-warm cursor-pointer"
            >
              A-
            </button>
            <span className="px-1.5 text-[10.5px] font-mono text-text-tertiary border-x border-border-base">
              {fontSizePx}
            </span>
            <button
              type="button"
              onClick={() => setFontSizePx((s) => Math.min(32, s + 2))}
              title="Increase font size"
              className="px-2 py-1 text-[11px] font-mono font-bold hover:bg-bg-warm cursor-pointer"
            >
              A+
            </button>
          </div>
          <button
            type="button"
            onClick={() => setShowGuide((v) => !v)}
            className={`px-2.5 py-1 rounded-xs border border-border-strong text-[11px] font-mono font-bold uppercase cursor-pointer ${
              showGuide ? "bg-text-primary text-bg-surface" : "bg-bg-surface text-text-primary hover:bg-bg-elevated"
            }`}
          >
            Typing Guide
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            title={isFullscreen ? "Exit Fullscreen (Esc)" : "Fullscreen Mode"}
            className={`px-2.5 py-1 rounded-xs border border-border-strong text-[11px] font-mono font-bold uppercase cursor-pointer ${
              isFullscreen ? "bg-text-primary text-bg-surface" : "bg-bg-surface text-text-primary hover:bg-bg-elevated"
            }`}
          >
            {isFullscreen ? "Exit Full" : "Fullscreen"}
          </button>
        </div>
      </div>

      {/* Main Two-Pane Converter Card */}
      <div
        className={`rounded-xs border-2 border-border-strong bg-bg-surface shadow-[4px_4px_0px_var(--shadow-color)] overflow-visible ${
          isFullscreen ? "flex-1 flex flex-col min-h-0" : ""
        }`}
      >
        <div
          className={`relative grid grid-cols-1 md:grid-cols-2 divide-y-2 md:divide-y-0 md:divide-x-2 divide-border-strong ${
            isFullscreen ? "flex-1 min-h-0" : ""
          }`}
        >
          {/* Center Swap Button */}
          <button
            type="button"
            onClick={handleSwap}
            title="Swap Unicode ↔ Preeti"
            aria-label="Swap conversion direction"
            className="hidden md:flex absolute left-1/2 top-4 -translate-x-1/2 z-10 w-8 h-8 rounded-full border-2 border-border-strong bg-bg-surface hover:bg-bg-warm items-center justify-center text-text-primary shadow-[2px_2px_0px_var(--shadow-color)] cursor-pointer transition-transform hover:scale-105"
          >
            ⇄
          </button>

          {/* Left Pane: Input */}
          <div className={`flex flex-col ${isFullscreen ? "min-h-0" : "min-h-[280px] sm:min-h-[340px]"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-bg-surface border-b border-border-base">
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-sm text-text-primary">
                  {direction === "uni2preeti" ? "Unicode text" : "Preeti text"}
                </span>
                {direction === "uni2preeti" && (
                  <button
                    type="button"
                    onClick={toggleVoiceTyping}
                    title={listening ? "Stop Nepali voice typing" : "Nepali Voice Typing (ne-NP)"}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm cursor-pointer transition-all ${
                      listening
                        ? "bg-danger text-white animate-pulse"
                        : "bg-[#dc2626] text-white hover:opacity-90"
                    }`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                      <line x1="12" y1="19" x2="12" y2="23" />
                      <line x1="8" y1="23" x2="16" y2="23" />
                    </svg>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {direction === "uni2preeti" && (
                  <button
                    type="button"
                    onClick={() => setRomanTyping((v) => !v)}
                    title="Toggle Romanized Nepali typing suggestions"
                    className={`px-2 py-1 rounded-xs border border-border-base text-[11px] font-mono font-semibold cursor-pointer ${
                      romanTyping
                        ? "bg-[#087CF5]/10 text-[#087CF5] border-[#087CF5]/40"
                        : "bg-bg-base text-text-tertiary"
                    }`}
                  >
                    {romanTyping ? "Roman: ON" : "Roman: OFF"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSwap}
                  className="md:hidden px-2 py-1 rounded-xs border border-border-base bg-bg-base text-[11px] font-mono font-bold cursor-pointer"
                >
                  ⇄ Swap
                </button>
                {inputText && (
                  <button
                    type="button"
                    onClick={() => setInputText("")}
                    className="px-2 py-1 rounded-xs border border-border-base bg-bg-base hover:text-danger text-[11px] font-mono font-bold uppercase cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="relative flex-1 flex flex-col">
              <textarea
                ref={inputTextareaRef}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  setCursorPos(e.target.selectionStart ?? e.target.value.length);
                  setActiveCandIdx(0);
                  setDismissedWord(null);
                }}
                onClick={(e) => setCursorPos(e.currentTarget.selectionStart ?? 0)}
                onKeyUp={(e) => setCursorPos(e.currentTarget.selectionStart ?? 0)}
                onKeyDown={handleTextareaKeyDown}
                placeholder={
                  direction === "uni2preeti"
                    ? "यहाँ नेपाली टाइप वा पेस्ट गर्नुहोस् (जस्तै: namaste वा नमस्ते)..."
                    : "यहाँ Preeti फन्ट टेक्स्ट पेस्ट गर्नुहोस् (जस्तै: g]kfn)..."
                }
                style={{ fontSize: `${fontSizePx}px` }}
                className="flex-1 w-full p-4 bg-bg-surface text-text-primary leading-relaxed resize-none focus:outline-none"
              />

              {/* Pro Nepali Autocomplete & Transliteration Popup */}
              {activeSuggestion && (
                <div className="absolute left-4 top-14 z-30 w-64 rounded-xs border-2 border-border-strong bg-bg-surface shadow-[4px_4px_0px_var(--shadow-color)] overflow-hidden">
                  <div className="px-3 py-1.5 border-b border-border-base bg-bg-warm/60 flex items-center justify-between text-xs gap-2">
                    <span className="font-mono font-semibold text-text-primary truncate">
                      {activeSuggestion.label}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDismissedWord(
                          activeSuggestion.mode === "next"
                            ? `__next__${activeSuggestion.label}`
                            : activeSuggestion.label
                        )
                      }
                      className="font-mono text-[10px] font-bold text-text-tertiary hover:text-text-primary cursor-pointer shrink-0"
                    >
                      ESC
                    </button>
                  </div>
                  <div className="py-1">
                    {activeSuggestion.candidates.map((cand, idx) => {
                      const active = idx === safeCandIdx;
                      return (
                        <button
                          key={cand + idx}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            commitCandidate(cand, true);
                          }}
                          className={`w-full px-3 py-1.5 text-left text-sm flex items-center justify-between cursor-pointer ${
                            active
                              ? "bg-[#087CF5]/12 text-text-primary font-semibold"
                              : "text-text-secondary hover:bg-bg-warm"
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <span className="font-mono text-[11px] text-text-tertiary w-3">
                              {idx + 1}.
                            </span>
                            <span className="text-[15px] text-text-primary">{cand}</span>
                          </span>
                          {active && (
                            <span className="px-1.5 py-0.5 rounded bg-[#087CF5]/15 text-[#087CF5] font-mono text-[10px] font-bold">
                              {activeSuggestion.mode === "next" ? "Tab" : "Space"}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <div className="px-3 py-1 border-t border-border-base bg-bg-warm/40 flex items-center justify-between text-[11px] font-mono text-text-tertiary">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setActiveCandIdx((i) => (i - 1 + activeSuggestion.candidates.length) % activeSuggestion.candidates.length);
                        }}
                        className="hover:text-text-primary cursor-pointer"
                      >
                        ^
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setActiveCandIdx((i) => (i + 1) % activeSuggestion.candidates.length);
                        }}
                        className="hover:text-text-primary cursor-pointer"
                      >
                        v
                      </button>
                    </div>
                    <span>
                      {activeSuggestion.mode === "roman"
                        ? "Roman → नेपाली"
                        : activeSuggestion.mode === "unicode"
                        ? "Unicode Complete"
                        : "Next Word"} · {safeCandIdx + 1}/{activeSuggestion.candidates.length}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Nepali Special Characters Bar */}
            {direction === "uni2preeti" && (
              <div className="px-3 py-1.5 border-t border-border-base bg-bg-warm/20 flex items-center gap-1 overflow-x-auto">
                {["।", "॥", "ॐ", "०", "१", "२", "३", "४", "५", "६", "७", "८", "९", "ँ", "ं", "ः", "्", "रु", "रू", "क्ष", "त्र", "ज्ञ", "श्र"].map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      insertAtCursor(ch);
                    }}
                    className="px-1.5 py-0.5 rounded-xs border border-border-base bg-bg-surface hover:border-accent text-xs font-medium text-text-primary shrink-0 cursor-pointer"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            )}

            <div className="px-4 py-2 border-t border-border-base bg-bg-warm/40 flex items-center justify-between text-[11px] font-mono text-text-tertiary">
              <span>{wordCount} words · {inputText.length} chars</span>
              <span>{listening ? "🎙 Listening (ne-NP)..." : "Auto-saved locally"}</span>
            </div>
          </div>

          {/* Right Pane: Output */}
          <div className={`flex flex-col ${isFullscreen ? "min-h-0" : "min-h-[280px] sm:min-h-[340px]"}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-bg-surface border-b border-border-base md:pl-7">
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm text-text-primary">
                  {direction === "uni2preeti" ? "Preeti text" : "Unicode text"}
                </span>
                <button
                  type="button"
                  disabled={!outputText}
                  onClick={handleCopy}
                  title="Copy converted output"
                  className="p-1.5 rounded-xs text-text-secondary hover:text-text-primary hover:bg-bg-warm disabled:opacity-40 cursor-pointer inline-flex items-center gap-1"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  {copied && <span className="text-[11px] font-mono font-bold text-success">Copied</span>}
                </button>
                {direction === "uni2preeti" && outputText && (
                  <button
                    type="button"
                    onClick={() => setShowRawPreeti((v) => !v)}
                    title="Switch between Preeti font preview and raw ASCII code"
                    className="px-2 py-0.5 rounded-xs border border-border-base bg-bg-base text-[10px] font-mono font-bold text-text-secondary hover:text-text-primary cursor-pointer"
                  >
                    {showRawPreeti ? "Preeti Font" : "Raw Code"}
                  </button>
                )}
              </div>

              {/* Download Word (.docx) Dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  disabled={downloadingDocx || !outputText.trim()}
                  onClick={() => setWordMenuOpen((v) => !v)}
                  className="px-2.5 py-1 rounded-xs border border-border-base bg-bg-surface hover:bg-bg-warm text-xs font-semibold text-text-primary disabled:opacity-45 cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-[2px] bg-[#185abd] text-white text-[9px] font-bold">
                    W
                  </span>
                  <span>{downloadingDocx ? "Exporting..." : "Download Word"}</span>
                  <span className="text-[10px]">▾</span>
                </button>

                {wordMenuOpen && (
                  <div className="absolute right-0 mt-1.5 w-60 rounded-xs border-2 border-border-strong bg-bg-surface shadow-[4px_4px_0px_var(--shadow-color)] z-30 py-1.5">
                    <div className="px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                      EXPORT AS WORD DOC
                    </div>
                    <button
                      type="button"
                      onClick={() => void downloadWordDoc("unicode")}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-text-primary hover:bg-bg-warm flex items-center gap-2 cursor-pointer"
                    >
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-[2px] bg-[#185abd] text-white text-[9px] font-bold">
                        W
                      </span>
                      <span>Download Unicode (.docx)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void downloadWordDoc("preeti")}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-text-primary hover:bg-bg-warm flex items-center gap-2 cursor-pointer"
                    >
                      <span className="inline-flex items-center justify-center w-4 h-4 rounded-[2px] bg-[#185abd] text-white text-[9px] font-bold">
                        W
                      </span>
                      <span>Download Preeti (.docx)</span>
                    </button>
                    <div className="my-1 border-t border-border-base" />
                    <div className="px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
                      EXPORT PLAIN TEXT
                    </div>
                    <button
                      type="button"
                      onClick={() => downloadTxt("unicode")}
                      className="w-full px-3 py-1.5 text-left text-xs font-semibold text-text-primary hover:bg-bg-warm cursor-pointer"
                    >
                      Download Unicode (.txt)
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadTxt("preeti")}
                      className="w-full px-3 py-1.5 text-left text-xs font-semibold text-text-primary hover:bg-bg-warm cursor-pointer"
                    >
                      Download Preeti (.txt)
                    </button>
                  </div>
                )}
              </div>
            </div>

            <textarea
              readOnly
              value={outputText}
              placeholder={
                direction === "uni2preeti"
                  ? "रूपान्तरित प्रीती टेक्स्ट यहाँ देखिनेछ..."
                  : "रूपान्तरित युनिकोड टेक्स्ट यहाँ देखिनेछ..."
              }
              style={{
                fontFamily:
                  direction === "uni2preeti" && outputText && !showRawPreeti
                    ? "'PreetiWeb', 'Preeti', sans-serif"
                    : undefined,
                fontSize:
                  direction === "uni2preeti" && outputText && !showRawPreeti
                    ? `${fontSizePx + 4}px`
                    : `${fontSizePx}px`,
              }}
              className={`flex-1 w-full p-4 bg-bg-surface text-text-primary leading-relaxed resize-none focus:outline-none ${
                direction === "uni2preeti" && outputText && !showRawPreeti ? "" : "font-mono"
              }`}
            />

            <div className="px-4 py-2 border-t border-border-base bg-bg-warm/40 flex items-center justify-between text-[11px] font-mono text-text-tertiary">
              <span>{outputText.length} chars</span>
              <span>
                {direction === "uni2preeti" ? "Ready for Preeti font (Word / Photoshop)" : "Standard Devanagari UTF-8"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Romanized Nepali Typing Guide */}
      {showGuide && (
        <div className="shrink-0 p-4 rounded-xs border-2 border-border-strong bg-bg-surface shadow-[3px_3px_0px_var(--shadow-color)] space-y-2.5 max-h-[34vh] overflow-y-auto">
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-text-primary">
              Romanized Nepali Typing Guide (Type English → Press Space)
            </h3>
            <button type="button" onClick={() => setShowGuide(false)} className="text-xs font-mono font-bold text-text-tertiary hover:text-text-primary cursor-pointer">
              ✕ Close
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5 text-xs">
            {[
              ["k → क", "kh → ख"],
              ["g → ग", "gh → घ"],
              ["ch → च", "chh → छ"],
              ["j → ज", "jh → झ"],
              ["t → त", "th → थ"],
              ["d → द", "dh → ध"],
              ["T → ट", "Th → ठ"],
              ["D → ड", "Dh → ढ"],
              ["n → न", "p → प"],
              ["ph / f → फ", "b → ब"],
              ["bh → भ", "m → म"],
              ["y → य", "r → र"],
              ["l → ल", "w / v → व"],
              ["sh → श", "s → स"],
              ["h → ह", "ksh → क्ष"],
              ["tr → त्र", "gy → ज्ञ"],
              ["aa → आ / ा", "i / ee → इ / ई"],
              ["u / oo → उ / ऊ", "e / ai → ए / ऐ"],
            ].flat().map((item) => (
              <div key={item} className="px-2 py-1 rounded-xs bg-bg-warm border border-border-base font-mono text-[11px] text-text-primary">
                {item}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
