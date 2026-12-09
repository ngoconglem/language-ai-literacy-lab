import { useState } from "react";
import { useResources, FEATURE_BY_KEY } from "../lib/data";
import { Highlight } from "../components/Highlight";

const SPECIMEN = { learner: "ELL-02B36EBD5C66", model: "LLM-DL-02" };

type Lens = "hedges" | "boosters" | "connectives" | "selfMention" | "offList";

const LENSES: { key: Lens; label: string; plain: string }[] = [
  { key: "offList", label: "Beyond the 2,000 most common words", plain: "Highlights less common words: those outside the 2,000 most frequent words of English." },
  { key: "connectives", label: "Connectives", plain: "Highlights signpost words that link ideas, such as however, therefore and for example." },
  { key: "hedges", label: "Hedges", plain: "Highlights words that soften a claim, such as may, might and I think." },
  { key: "boosters", label: "Boosters", plain: "Highlights words that strengthen a claim, such as clearly, really and must." },
  { key: "selfMention", label: "Self-mention", plain: "Highlights first-person words: I, me, my, we, our, us." },
];

function excerpt(text: string, maxWords = 115): string {
  const paras = text.split(/\n\s*\n/);
  let out = "";
  for (const p of paras) {
    const next = out ? `${out} ${p}` : p;
    if (next.split(/\s+/).length > maxWords && out) break;
    out = next;
    if (out.split(/\s+/).length > maxWords * 0.7) break;
  }
  return out.trim();
}

export default function Home() {
  const { data, error } = useResources();
  const [lens, setLens] = useState<Lens>("offList");

  return (
    <>
      <section className="hero">
        <h1>Can you tell a student's essay from an AI's?</h1>
        <p className="lede">
          This site compares essays written by teenagers who are learning English with essays written by an AI chatbot on the same topics. It
          uses simple language analysis that anyone can check, to ask three questions about language, fairness and AI.
        </p>

        <div className="panel prose" style={{ marginTop: 18 }}>
          <h2 style={{ marginTop: 0 }}>The study in 30 seconds</h2>
          <ul>
            <li>
              <strong>60 student essays.</strong> Written by US high-school students (grades 10 to 12) who are learning English, taken from a public
              research collection called ELLIPSE. They range from lower to higher proficiency.
            </li>
            <li>
              <strong>24 AI essays.</strong> Written by an AI chatbot (Claude) in November 2026, answering the same two essay questions. Some were
              written with a plain request, and some with extra instructions, such as “write it as a 10th-grade student would”.
            </li>
            <li>
              <strong>The two essay questions.</strong> Should students be able to attend classes from home? And is technology good or bad for
              people's lives?
            </li>
          </ul>
          <p style={{ marginBottom: 0 }}>
            <a className="button" href="#start">
              Take the 3-minute tour
            </a>
          </p>
        </div>

        <h2>Try it: highlight words in two essays</h2>
        <p className="small muted" style={{ marginTop: 0 }}>
          Left: a student. Right: the AI. Choose a button to highlight one kind of word in both.
        </p>

        <div className="specimen" aria-live="polite">
          <div className="specimen-head">
            <div className="chips" role="group" aria-label="Choose what to highlight">
              {LENSES.map((l) => (
                <button key={l.key} className="chip" aria-pressed={lens === l.key} onClick={() => setLens(l.key)}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>
          <p className="small muted" style={{ margin: "0 0 12px" }}>{LENSES.find((l) => l.key === lens)!.plain}</p>
          {error && <p className="error">{error}</p>}
          {data && (
            <div className="specimen-cols">
              {(["learner", "model"] as const).map((side) => {
                const essay = data.essays.essays.find((e) => e.id === SPECIMEN[side])!;
                const p = data.profiles.get(essay.id)!;
                const value = lens === "offList" ? p.offListPct : p[lens];
                const unit = lens === "offList" ? "% of words" : "per 1,000 words";
                return (
                  <div className="specimen-col" key={side}>
                    <h3>
                      <span className="swatch" style={{ background: side === "learner" ? "var(--learner)" : "var(--model)" }} />
                      {side === "learner" ? "Student learning English" : "AI chatbot"}
                    </h3>
                    <p className="specimen-text">
                      <Highlight
                        text={excerpt(essay.text)}
                        markers={lens === "offList" ? undefined : data.markers[lens]}
                        offList={lens === "offList" ? data.wordlist : undefined}
                      />
                    </p>
                    <div className="readout">
                      <strong>{value.toFixed(1)}</strong> {unit} across the whole essay ({p.tokens} words).{" "}
                      {lens !== "offList" && <span className="muted">{FEATURE_BY_KEY[lens].caution}</span>}
                      {lens === "offList" && <span className="muted">{FEATURE_BY_KEY.offListPct.caution}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <h2>Three questions to explore</h2>
      <ul className="index">
        <li>
          <a href="#compare">
            <span className="index-title">1. How is AI writing different from student writing?</span>
            <span className="index-desc">
              Compare the two groups on word choice, sentence length and how writers soften or strengthen their claims. Each dot is one essay.
            </span>
          </a>
        </li>
        <li>
          <a href="#detection">
            <span className="index-title">2. Can software reliably spot AI writing?</span>
            <span className="index-desc">
              Universities use “AI detectors” to check student work. Test a simple one on these essays and see which students it wrongly accuses.
            </span>
          </a>
        </li>
        <li>
          <a href="#lab-5">
            <span className="index-title">3. Do AI tools treat every language equally?</span>
            <span className="index-desc">
              AI tools cut text into pieces called tokens. See why the same sentence costs up to five times more in Vietnamese than in English.
            </span>
          </a>
        </li>
      </ul>
      <p className="small muted">
        More: <a href="#labs">hands-on labs</a> on corpus methods and authorship, <a href="#glossary">glossary</a> and{" "}
        <a href="#about">where the data comes from</a>.
      </p>
    </>
  );
}
