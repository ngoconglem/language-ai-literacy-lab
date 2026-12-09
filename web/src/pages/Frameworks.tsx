import { useMemo, useState } from "react";
import { STAGES, FRAMEWORK_BY_ID, EDGES, type EdgeKind } from "../content/frameworks";

const W = 780;
const BAND_Y = [62, 172, 282, 392];
const H = 452;
const STAGE_COLOR = ["#2f6f9f", "#008f86", "#b07d12", "#9a4d8f"];
const KIND_LABEL: Record<EdgeKind, string> = { builds: "builds on", challenges: "challenges", relates: "connects with" };
const KIND_DASH: Record<EdgeKind, string | undefined> = { builds: undefined, challenges: "7 5", relates: "2 5" };
const YEAR0 = 1958;
const YEAR1 = 2018;

type View = "map" | "timeline";
const FIELD_SHORT = ["Discourse", "Pragmatics", "Intercultural", "Language learning"];

export default function Frameworks({ focus: initial }: { focus?: string }) {
  const [view, setView] = useState<View>("map");
  const [sel, setSel] = useState<string>(initial && FRAMEWORK_BY_ID[initial] ? initial : "sfl");
  const [hover, setHover] = useState<string | null>(null);
  const [field, setField] = useState<number | null>(null);

  const pos = useMemo(() => {
    const out: Record<string, { x: number; y: number }> = {};
    STAGES.forEach((s, si) => {
      const n = s.items.length;
      s.items.forEach((f, i) => {
        const x = view === "map" ? 70 + ((W - 140) * (i + 0.5)) / n + (si % 2 ? 20 : -20) : 50 + ((W - 100) * (f.year - YEAR0)) / (YEAR1 - YEAR0);
        out[f.id] = { x, y: BAND_Y[si] + (view === "timeline" && i % 2 ? 26 : 0) };
      });
    });
    return out;
  }, [view]);

  const focus = hover ?? sel;
  const neighbours = new Set(EDGES.filter((e) => e.from === focus || e.to === focus).flatMap((e) => [e.from, e.to]));
  const stageOf = (id: string) => STAGES.findIndex((s) => s.items.some((f) => f.id === id));
  const visible = (id: string) => field === null || stageOf(id) === field;
  const f = FRAMEWORK_BY_ID[sel];
  const links = EDGES.filter((e) => e.from === sel || e.to === sel);

  return (
    <>
      <section className="hero" style={{ paddingBottom: 8 }}>
        <h1 style={{ fontSize: "clamp(2.2rem, 4.2vw, 3.2rem)" }}>A map of language and culture frameworks</h1>
        <p className="lede">
          The main theories in discourse analysis, pragmatics, intercultural communication and second language acquisition, as one connected map.
          Each band zooms out a level, from the words on a page to the people who learn a language. Select any theory to read its key idea.
        </p>
      </section>

      <div className="fw-toolbar">
        <div className="chips" role="group" aria-label="View">
          <button className="chip" aria-pressed={view === "map"} onClick={() => setView("map")}>
            Connections
          </button>
          <button className="chip" aria-pressed={view === "timeline"} onClick={() => setView("timeline")}>
            Timeline
          </button>
        </div>
        <div className="chips" role="group" aria-label="Filter by field">
          <button className="chip" aria-pressed={field === null} onClick={() => setField(null)}>
            All fields
          </button>
          {STAGES.map((s, i) => (
            <button key={s.id} className="chip" aria-pressed={field === i} onClick={() => setField(field === i ? null : i)}>
              <span className="swatch" style={{ background: STAGE_COLOR[i] }} /> {FIELD_SHORT[i]}
            </button>
          ))}
        </div>
      </div>

      <div className="fw-layout">
        <div className="fw-canvas">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Network of language and culture frameworks">
            {STAGES.map((s, i) => (
              <g key={s.id}>
                <rect x={0} y={BAND_Y[i] - 48} width={W} height={110} fill={i % 2 ? "#f7f9fa" : "#ffffff"} />
                <text x={10} y={BAND_Y[i] - 32} className="fw-band-label" fill={STAGE_COLOR[i]}>
                  {s.n}. {s.title.toUpperCase()}
                </text>
              </g>
            ))}
            {view === "timeline" &&
              [1960, 1970, 1980, 1990, 2000, 2010].map((y) => {
                const x = 50 + ((W - 100) * (y - YEAR0)) / (YEAR1 - YEAR0);
                return (
                  <g key={y}>
                    <line x1={x} x2={x} y1={20} y2={H - 14} stroke="#d5dde1" strokeDasharray="2 4" />
                    <text x={x} y={H - 2} textAnchor="middle" className="fw-axis">
                      {y}s
                    </text>
                  </g>
                );
              })}
            {EDGES.map((e) => {
              const a = pos[e.from];
              const b = pos[e.to];
              const on = e.from === focus || e.to === focus;
              const show = visible(e.from) || visible(e.to);
              const mx = (a.x + b.x) / 2;
              const my = (a.y + b.y) / 2 - (a.y === b.y ? 34 : 0);
              return (
                <path
                  key={`${e.from}-${e.to}`}
                  d={`M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`}
                  fill="none"
                  stroke={on ? "#1c2b3a" : "#9fb0bb"}
                  strokeWidth={on ? 2.2 : 1.2}
                  strokeDasharray={KIND_DASH[e.kind]}
                  opacity={show ? (on ? 1 : 0.6) : 0.08}
                  style={{ transition: "d 0.6s ease, opacity 0.3s" }}
                />
              );
            })}
            {STAGES.flatMap((s, si) =>
              s.items.map((fw) => {
                const p = pos[fw.id];
                const dim = !visible(fw.id) || (focus && fw.id !== focus && !neighbours.has(fw.id) && hover !== null);
                return (
                  <g
                    key={fw.id}
                    className="fw-node"
                    transform={`translate(${p.x},${p.y})`}
                    style={{ transition: "transform 0.6s ease", opacity: dim ? 0.25 : 1, cursor: "pointer" }}
                    onClick={() => setSel(fw.id)}
                    onMouseEnter={() => setHover(fw.id)}
                    onMouseLeave={() => setHover(null)}
                    tabIndex={0}
                    role="button"
                    aria-label={fw.name}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setSel(fw.id)}
                  >
                    <circle r={fw.id === sel ? 13 : 9} fill={STAGE_COLOR[si]} stroke="#fff" strokeWidth={3} />
                    <text y={28} textAnchor="middle" className="fw-node-label">
                      {short(fw.name)}
                    </text>
                    {view === "timeline" && (
                      <text y={-16} textAnchor="middle" className="fw-axis">
                        {fw.year}
                      </text>
                    )}
                  </g>
                );
              }),
            )}
          </svg>
          <p className="small muted fw-legend">
            <span>━ builds on</span> <span>╍ challenges</span> <span>┈ connects with</span> · Hover to light up a theory's connections; select it
            to read more.
          </p>
        </div>

        <aside className="fw-card" aria-live="polite">
          <p className="fw-kicker" style={{ color: STAGE_COLOR[stageOf(sel)] }}>
            {f.stage.n}. {f.stage.title} · {f.stage.field}
          </p>
          <h3>{f.name}</h3>
          <p className="fw-who">
            {f.who}{/\(\d{4}\)/.test(f.who) ? "" : ` · ${f.year}`}
          </p>
          <p>{f.idea}</p>
          <p className="fw-terms">
            {f.terms.map((t) => (
              <span key={t} className="fw-term">
                {t}
              </span>
            ))}
          </p>
          <p className="fw-example">
            <strong>Example.</strong> {f.example}
          </p>
          {links.length > 0 && (
            <div className="fw-links">
              <strong>Connections</strong>
              <ul>
                {links.map((e) => {
                  const other = e.from === sel ? e.to : e.from;
                  const verb = e.from === sel ? (e.kind === "builds" ? "is the basis for" : e.kind === "challenges" ? "is challenged by" : "connects with") : KIND_LABEL[e.kind];
                  return (
                    <li key={other}>
                      <span className="muted">{verb}</span>{" "}
                      <button className="linkish" onClick={() => setSel(other)}>
                        {FRAMEWORK_BY_ID[other].name}
                      </button>
                      <span className="muted">: {e.why}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <section className="panel prose" style={{ marginTop: 32 }}>
        <h2 style={{ marginTop: 0 }}>Reading the map</h2>
        <p>
          The four bands answer one question at different distances. Discourse analysis shows <em>what</em> a writer chose. Pragmatics and
          conversation analysis show <em>what those choices do</em> between people. Intercultural communication asks <em>whose norms</em> make a
          choice seem natural or odd. Second language acquisition asks <em>how people learn to make those choices</em> in a new language, and who
          they become in it.
        </p>
        <p>
          The timeline shows two shifts. Ideas move from the sentence to the social world, and from fixed categories (a national culture, an input
          and an output) to people negotiating meaning and identity.
        </p>
        <p style={{ marginBottom: 0 }}>
          <a href="#analysis">Sample analysis</a> puts these lenses to work on corpora of student, human and AI texts.
        </p>
      </section>
    </>
  );
}

function short(name: string): string {
  const map: Record<string, string> = {
    "Systemic Functional Linguistics": "Systemic Functional Ling.",
    "Register and corpus linguistics": "Register & corpus",
    "Stance and metadiscourse": "Stance",
    "Speech act theory": "Speech acts",
    "Cooperative principle": "Grice's maxims",
    "Conversation analysis": "Conversation analysis",
    "Politeness theory": "Politeness",
    "Critical Discourse Analysis": "Critical discourse",
    "Cultural dimensions, and their critics": "Cultural dimensions",
    "Small cultures and critical intercultural communication": "Small cultures",
    "Intercultural communicative competence": "Intercultural comp.",
    "Rapport management": "Rapport",
    "Input hypothesis": "Input",
    "Interaction, output and noticing": "Interaction & output",
    "Sociocultural theory": "Sociocultural",
    "Identity and investment": "Identity",
    Translanguaging: "Translanguaging",
  };
  return map[name] ?? name;
}
