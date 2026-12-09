// Corpus-level measures for the Sample analysis page.
import { useEffect, useState } from "react";
import { markerSpans, mattr, tokens, type Markers } from "./text";

export interface DialogueDoc { id: string; group: "human" | "ai"; topic: string; turns: [string, string][] }
export interface Corpora { dialogues: DialogueDoc[] }

/** Precomputed essay corpora (scripts/prepare_writing.py). ICNALE texts are not redistributed. */
export interface WritingGroup { key: string; label: string; kind: "learner" | "l1" | "ai"; n: number; words: number }
export type KeyTuple = [word: string, fHuman: number, fAI: number, ll: number, logRatio: number];
export type KwicTuple = [left: string, node: string, right: string, doc: string];
export interface Writing {
  prompts: Record<string, string>;
  groups: WritingGroup[];
  /** task -> measure -> group -> [p10, p25, median, p75, p90] */
  stats: Record<string, Record<string, Record<string, number[]>>>;
  /** measure -> group -> item -> raw count */
  items: Record<string, Record<string, Record<string, number>>>;
  keyness: Record<string, { human: KeyTuple[]; ai: KeyTuple[] }>;
  kwic: Record<string, Record<string, KwicTuple[]>>;
}

const getJSON = (f: string) => fetch(`./data/${f}`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Could not load ${f}`))));

let cache: Promise<{ corpora: Corpora; writing: Writing; markers: Markers; wordlist: Set<string> }> | null = null;
export function useCorpora() {
  const [state, setState] = useState<{ corpora?: Corpora; writing?: Writing; markers?: Markers; wordlist?: Set<string>; error?: string }>({});
  useEffect(() => {
    if (!cache) {
      cache = Promise.all([getJSON("corpora.json"), getJSON("writing.json"), getJSON("markers.json"), getJSON("wordlist.json")]).then(([corpora, writing, markers, words]) => ({
        corpora,
        writing,
        markers,
        wordlist: new Set(words as string[]),
      }));
    }
    let live = true;
    cache.then((d) => live && setState(d)).catch((e: Error) => live && setState({ error: e.message }));
    return () => {
      live = false;
    };
  }, []);
  return state;
}

export const POLITENESS = ["please", "thank you", "thanks", "sorry", "excuse me", "could you", "would you", "would you mind", "if you don't mind", "i'm afraid", "pardon"];
export const PRAISE = [
  "absolutely", "exactly", "definitely", "totally", "wonderful", "lovely", "amazing", "fantastic", "i agree", "i completely agree",
  "great point", "good point", "fair point", "that's great", "sounds great", "sounds lovely", "sounds wonderful", "sounds amazing",
];
export const FILLERS = ["uh", "um", "er", "hmm"];
const BACKCHANNEL_WORDS = new Set(["uh", "huh", "yeah", "okay", "oh", "right", "mm", "hmm", "yes", "sure", "really", "wow", "i", "see", "yep"]);

export const per1000 = (n: number, words: number) => (words ? (1000 * n) / words : 0);

/** Fillers, excluding the "uh" of "uh-huh". */
export function countFillers(toks: string[]): number {
  let n = 0;
  toks.forEach((w, i) => {
    if (FILLERS.includes(w) && !(w === "uh" && toks[i + 1] === "huh")) n++;
  });
  return n;
}

/** Self-repair: cut-off words ("wh-,") and immediate repeats ("the, the"). */
export const REPAIR_RE = /\b[a-z]+-(?=[\s,.]|$)|\b([a-z']+),? \1\b/gi;
export function countRepairs(text: string): number {
  return (text.match(REPAIR_RE) ?? []).length;
}

export function isBackchannel(turn: string): boolean {
  const t = tokens(turn);
  return t.length > 0 && t.length <= 4 && t.every((w) => BACKCHANNEL_WORDS.has(w));
}

export interface Measure {
  key: string;
  label: string;
  plain: string;
  unit: string;
  framework: string;
  frameworkName: string;
  /** Per-document value and the counts behind it. */
  value: (d: DocStats) => number;
  /** Words or phrases to list in the drill-down; omitted for measures without a word list. */
  items?: (m: Markers) => string[];
}

export interface DocStats { id: string; toks: string[]; text: string; turns?: [string, string][] }

export const ESSAY_MEASURES = (wordlist: Set<string>): Measure[] => [
  { key: "hedges", label: "Hedges", plain: "Words that soften a claim: may, might, perhaps, I think.", unit: "per 1,000 words", framework: "stance", frameworkName: "Stance (Hyland)", value: () => 0, items: (m) => m.hedges },
  { key: "boosters", label: "Boosters", plain: "Words that strengthen a claim: clearly, definitely, must.", unit: "per 1,000 words", framework: "stance", frameworkName: "Stance (Hyland)", value: () => 0, items: (m) => m.boosters },
  { key: "selfMention", label: "Self-mention", plain: "I, me, my, we, our: how visible the writer is.", unit: "per 1,000 words", framework: "stance", frameworkName: "Stance (Hyland)", value: () => 0, items: (m) => m.selfMention },
  { key: "connectives", label: "Connectives", plain: "Signposts that link ideas: however, therefore, for example.", unit: "per 1,000 words", framework: "sfl", frameworkName: "Textual meaning (Halliday)", value: () => 0, items: (m) => m.connectives },
  {
    key: "rare", label: "Rare words", plain: "Share of words outside the 2,000 most common English words.", unit: "% of words", framework: "corpus", frameworkName: "Register (Biber)",
    value: (d) => (d.toks.length ? (100 * d.toks.filter((w) => !wordlist.has(w)).length) / d.toks.length : 0),
  },
  { key: "mattr", label: "Lexical diversity", plain: "How varied the vocabulary is (MATTR, 0 to 1). Higher means fewer repeated words.", unit: "MATTR", framework: "input", frameworkName: "Vocabulary growth (input)", value: (d) => mattr(d.toks) },
];

export const DIALOGUE_MEASURES: Measure[] = [
  { key: "fillers", label: "Fillers", plain: "uh, um, er: speakers planning what to say next.", unit: "per 1,000 words", framework: "ca", frameworkName: "Conversation analysis", value: (d) => per1000(countFillers(d.toks), d.toks.length), items: () => FILLERS },
  { key: "repairs", label: "Self-repair", plain: "Cut-off words and restarts (wh-, how long) and repeated words (the, the).", unit: "per 1,000 words", framework: "ca", frameworkName: "Conversation analysis", value: (d) => per1000(countRepairs(d.text), d.toks.length) },
  { key: "backchannels", label: "Backchannel turns", plain: "Turns that only show listening: uh-huh, yeah, okay, oh.", unit: "% of turns", framework: "ca", frameworkName: "Conversation analysis", value: (d) => (d.turns!.length ? (100 * d.turns!.filter(([, t]) => isBackchannel(t)).length) / d.turns!.length : 0) },
  { key: "turnLength", label: "Words per turn", plain: "Average length of a turn. Real talk mixes very short and very long turns.", unit: "words", framework: "ca", frameworkName: "Conversation analysis", value: (d) => (d.turns!.length ? d.toks.length / d.turns!.length : 0) },
  { key: "hedges", label: "Hedges", plain: "Softeners: I guess, maybe, I think, probably.", unit: "per 1,000 words", framework: "politeness", frameworkName: "Politeness and stance", value: () => 0, items: (m) => m.hedges },
  { key: "praise", label: "Agreement and praise", plain: "absolutely, exactly, that's wonderful, great point: enthusiastic support for the other speaker.", unit: "per 1,000 words", framework: "politeness", frameworkName: "Politeness (positive face)", value: () => 0, items: () => PRAISE },
  { key: "politeness", label: "Politeness formulas", plain: "please, thank you, sorry, could you.", unit: "per 1,000 words", framework: "politeness", frameworkName: "Politeness (Brown and Levinson)", value: () => 0, items: () => POLITENESS },
  { key: "questions", label: "Questions", plain: "Question marks per 1,000 words: how much speakers invite the other to talk.", unit: "per 1,000 words", framework: "speech-acts", frameworkName: "Speech acts", value: (d) => per1000((d.text.match(/\?/g) ?? []).length, d.toks.length) },
];

/** Fill in marker-based measures. */
export function measureValue(m: Measure, d: DocStats, markers: Markers): number {
  if (m.items && m.value(d) === 0 && m.key !== "fillers") return per1000(markerSpans(d.toks, m.items(markers)).length, d.toks.length);
  return m.value(d);
}

export function quantile(xs: number[], q: number): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

export function itemCounts(docs: DocStats[], items: string[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const it of items) {
    const parts = [it];
    let n = 0;
    for (const d of docs) n += markerSpans(d.toks, parts).length;
    if (n) out.set(it, n);
  }
  return out;
}
