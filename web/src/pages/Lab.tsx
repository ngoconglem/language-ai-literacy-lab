import { useMemo, useState } from "react";
import { Highlight } from "../components/Highlight";
import { ESSAY_MEASURES, useCorpora, type Measure, type Writing } from "../lib/corpus";
import { markerSpans, mattr, tokens, type Markers } from "../lib/text";

const GROUP_COLOR: Record<string, string> = {
  A2_0: "#9fd6d0", B1_1: "#5fbab1", B1_2: "#23a196", B2_0: "#00756d", ENS: "#2f6f9f", openai: "#e2b85a", anthropic: "#c79424", gemini: "#9a6c05",
};
const YOU = "#c0392b";

const EXAMPLE = `Some people say that university students should not work while they study, but I disagree. In my country, many students come from the countryside and their parents are farmers, so the family cannot pay all the costs. When I was in my second year I worked in a coffee shop three evenings a week. At first it was hard and I was tired in class, maybe my marks went down a little. However, I learned how to plan my time and how to talk with customers who were angry or in a hurry. I think these skills are not taught in the lecture room.

Of course, a job should not be too long. If students work every night they will have no time to read or sleep. So I believe a part-time job is important, but only around ten hours a week, and the university should help students to find jobs that relate to their major.`;

const LENGTH: Measure = { key: "length", label: "Essay length", plain: "Number of words. The essays in the system were asked for 200–300 words.", unit: "words", framework: "corpus", frameworkName: "Register (Biber)", value: () => 0 };

function compute(text: string, markers: Markers, wordlist: Set<string>): Record<string, number> {
  const toks = tokens(text);
  const n = toks.length || 1;
  const perK = (items: string[]) => (1000 * markerSpans(toks, items).length) / n;
  return {
    hedges: perK(markers.hedges),
    boosters: perK(markers.boosters),
    selfMention: perK(markers.selfMention),
    connectives: perK(markers.connectives),
    rare: (100 * toks.filter((w) => !wordlist.has(w)).length) / n,
    mattr: mattr(toks),
    length: toks.length,
  };
}

/** Where a value falls in a group: below p25, middle half, above p75. */
function place(v: number, q: number[]): "below" | "within" | "above" {
  return v < q[1] ? "below" : v > q[3] ? "above" : "within";
}

export default function Lab() {
  const { writing, markers, wordlist, error } = useCorpora();
  const [text, setText] = useState("");
  const [task, setTask] = useState<"all" | "PTJ" | "SMK">("all");
  const [lens, setLens] = useState("selfMention");

  if (error) return <p className="error">{error}</p>;
  if (!writing || !markers || !wordlist) return <p className="muted">Loading the comparison data…</p>;

  const measures = [...ESSAY_MEASURES(wordlist), LENGTH];
  const nWords = tokens(text).length;

  return (
    <>
      <section className="hero" style={{ paddingBottom: 4 }}>
        <h1 style={{ fontSize: "clamp(2.2rem, 4.2vw, 3.2rem)" }}>Lab: test your own writing</h1>
        <p className="lede">
          Paste an essay, yours or any other, and see how its language compares with 5,600 human essays and 600 AI essays on the same kind of
          task. Everything runs in your browser: your text is not sent or saved anywhere.
        </p>
      </section>

      <div className="panel prose" style={{ marginTop: 6 }}>
        <p style={{ margin: 0 }}>
          <strong>Suggested task.</strong> Write 200–300 words on one of these, without a dictionary or AI: “{writing.prompts.PTJ}” or “{writing.prompts.SMK}”
          Do you agree or disagree? Then paste it below. You can also paste an AI essay and compare the two.
        </p>
      </div>

      <label htmlFor="labtext" style={{ display: "block", fontWeight: 600, margin: "16px 0 6px" }}>
        Your text
      </label>
      <textarea id="labtext" value={text} onChange={(e) => setText(e.target.value)} rows={10} style={{ width: "100%", font: "inherit", padding: 12, borderRadius: 8, border: "1px solid var(--rule)" }} placeholder="Paste or type an essay here…" />
      <div className="chips" style={{ margin: "8px 0", alignItems: "center" }}>
        <span className="small muted">{nWords.toLocaleString()} words</span>
        <button className="chip" onClick={() => setText(EXAMPLE)}>Try an example</button>
        {text && <button className="chip" onClick={() => setText("")}>Clear</button>}
        <span className="small muted" style={{ marginLeft: 12 }}>Compare with essays on:</span>
        {(
          [
            ["all", "Both questions"],
            ["PTJ", "Part-time job"],
            ["SMK", "Smoking ban"],
          ] as const
        ).map(([k, l]) => (
          <button key={k} className="chip" aria-pressed={task === k} onClick={() => setTask(k)}>
            {l}
          </button>
        ))}
      </div>

      {nWords < 50 ? (
        <p className="muted">Paste at least 50 words to see results. Rates are unstable on very short texts; 200 words or more works best.</p>
      ) : (
        <Results text={text} writing={writing} measures={measures} markers={markers} wordlist={wordlist} task={task} lens={lens} setLens={setLens} />
      )}
    </>
  );
}

function Results({ text, writing, measures, markers, wordlist, task, lens, setLens }: { text: string; writing: Writing; measures: Measure[]; markers: Markers; wordlist: Set<string>; task: string; lens: string; setLens: (k: string) => void }) {
  const you = useMemo(() => compute(text, markers, wordlist), [text, markers, wordlist]);
  const stats = writing.stats[task];
  const G = writing.groups;
  const ai = ["openai", "anthropic", "gemini"];
  const human = ["A2_0", "B1_1", "B1_2", "B2_0", "ENS"];

  // Per measure: nearest group by median, and whether the text sits nearer to human or AI medians.
  const summary = measures.map((m) => {
    const v = you[m.key];
    const rows = G.map((g) => ({ g, q: stats[m.key][g.key] }));
    const nearest = rows.slice().sort((a, b) => Math.abs(a.q[2] - v) - Math.abs(b.q[2] - v))[0].g;
    const med = (keys: string[]) => keys.map((k) => stats[m.key][k][2]).sort((a, b) => a - b)[Math.floor(keys.length / 2)];
    const side = Math.abs(v - med(ai)) < Math.abs(v - med(human)) ? "AI" : "human";
    return { m, v, rows, nearest, side };
  });
  const aiLike = summary.filter((s) => s.m.key !== "length" && s.side === "AI").length;
  const total = summary.filter((s) => s.m.key !== "length").length;

  const lenses: [string, string, string[] | undefined, boolean][] = [
    ["selfMention", "Self-mention", markers.selfMention, false],
    ["hedges", "Hedges", markers.hedges, false],
    ["boosters", "Boosters", markers.boosters, false],
    ["connectives", "Connectives", markers.connectives, false],
    ["rare", "Rare words", undefined, true],
  ];
  const cur = lenses.find((l) => l[0] === lens)!;

  return (
    <>
      <h2>Your profile</h2>
      <div className="panel prose">
        <p style={{ margin: 0 }}>
          On <strong>{aiLike} of {total}</strong> measures your text sits closer to the typical AI essay than to the typical human essay.{" "}
          {aiLike >= 4
            ? "Its style resembles the AI essays in the system: fewer personal references, more signposting or less common vocabulary."
            : aiLike <= 2
              ? "Its style resembles the human essays in the system."
              : "It mixes features of both."}
        </p>
        <p className="small muted" style={{ marginBottom: 0 }}>
          This describes style, not authorship. Skilled human writers can look “AI-like” and edited AI text can look human, so these numbers cannot
          tell who wrote a text. See <a href="#detection">Can software spot AI?</a>
        </p>
      </div>

      <p className="small muted">
        Each row is a group of writers. Bar: the middle half of their essays; thin line: 10th to 90th percentile; black tick: their median.
        <span style={{ color: YOU, fontWeight: 600 }}> Red line: your text.</span>
      </p>
      <div className="measure-grid">
        {summary.map(({ m, v, rows, nearest }) => {
          const max = Math.max(v, ...rows.map((r) => r.q[4])) * 1.08 || 1;
          const pct = (x: number) => `${(100 * Math.max(0, x)) / max}%`;
          const dp = m.unit === "MATTR" ? 2 : m.unit === "words" ? 0 : 1;
          return (
            <div key={m.key} className="measure-card" style={{ cursor: "default" }}>
              <span className="measure-head">
                <strong>{m.label}</strong> <span className="muted small">{m.unit}</span>
              </span>
              <span className="small" style={{ color: YOU, fontWeight: 600 }}>
                You: {v.toFixed(dp)} · closest to {nearest.label}
              </span>
              {rows.map(({ g, q }) => {
                const p = place(v, q);
                return (
                  <span key={g.key} className={`mrow${g.key === "ENS" || g.key === "openai" ? " mrow-gap" : ""}`}>
                    <span className="mlabel" title={p === "within" ? "Your value is in this group's middle half" : `Your value is ${p} this group's middle half`}>
                      {g.label}
                      {p === "within" ? " ●" : ""}
                    </span>
                    <span className="mtrack">
                      <span className="mwhisk" style={{ left: pct(q[0]), width: pct(q[4] - q[0]) }} />
                      <span className="miqr" style={{ left: pct(q[1]), width: `max(2px, ${pct(q[3] - q[1])})`, background: GROUP_COLOR[g.key] }} />
                      <span className="mmed" style={{ left: pct(q[2]) }} />
                      <span className="mmed" style={{ left: pct(v), background: YOU, width: 3 }} />
                    </span>
                    <span className="mval">{q[2].toFixed(dp)}</span>
                  </span>
                );
              })}
              <span className="small muted" style={{ marginTop: 6, display: "block" }}>
                {m.plain} <a href={`#fw/${m.framework}`}>{m.frameworkName}</a>
              </span>
            </div>
          );
        })}
      </div>
      <p className="small muted">● marks the groups whose middle half includes your text.</p>

      <h2>See the features in your text</h2>
      <div className="chips" role="group" aria-label="Highlight">
        {lenses.map(([k, l]) => (
          <button key={k} className="chip" aria-pressed={lens === k} onClick={() => setLens(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="panel" style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, marginTop: 10 }}>
        <Highlight text={text} markers={cur[2]} offList={cur[3] ? wordlist : undefined} />
      </div>

      <h2>Questions to discuss</h2>
      <ul className="prose">
        <li>Where do you use I, my or we? What does being visible add to your argument? AI essays rarely do it (<a href="#fw/stance">stance</a>).</li>
        <li>Count your connectives. Do “Firstly… Additionally… In conclusion” help the reader here, or do they feel mechanical?</li>
        <li>Which of your rare words are precise, and which could be plainer? More rare words is not always better writing.</li>
        <li>Rewrite one paragraph to sound more like you, then paste it again. What changed in the numbers?</li>
      </ul>
    </>
  );
}
