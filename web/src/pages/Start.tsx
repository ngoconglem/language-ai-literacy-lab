const STEPS = [
  {
    title: "See the difference",
    time: "1 minute",
    href: "#",
    link: "Open the two essays",
    doIt: "On the home page, press “Beyond the 2,000 most common words”. Rare words light up in both essays.",
    notice: "The AI uses far more rare words. Is that better writing, or just different writing?",
  },
  {
    title: "Test an AI detector",
    time: "1 minute",
    href: "#detection",
    link: "Open the detector test",
    doIt: "Press “Catch every AI essay” and read the three numbers at the top.",
    notice: "To catch AI essays written “as a student”, the detector also accuses most real students.",
  },
  {
    title: "See how AI reads your language",
    time: "1 minute",
    href: "#lab-5",
    link: "Open Languages and AI",
    doIt: "Choose Vietnamese, or any language you know, and compare its token count with English.",
    notice: "The same text costs several times more to process in many languages, so AI tools are cheaper and often better in English.",
  },
];

export default function Start() {
  return (
    <article>
      <h1>A 3-minute tour</h1>
      <p className="lede">
        Three steps, one minute each. No background in linguistics, statistics or programming is needed.
      </p>
      <ol className="tour">
        {STEPS.map((s) => (
          <li key={s.title}>
            <h2>
              {s.title} <span className="tour-time">{s.time}</span>
            </h2>
            <p>
              <strong>Do:</strong> {s.doIt}
            </p>
            <p>
              <strong>Notice:</strong> {s.notice}
            </p>
            <a className="button" href={s.href}>
              {s.link}
            </a>
          </li>
        ))}
      </ol>
      <p className="small muted">
        Want more? <a href="#compare">Compare</a> shows the two groups side by side, and you can load your own texts there. Nothing you paste leaves
        your browser.
      </p>
    </article>
  );
}
