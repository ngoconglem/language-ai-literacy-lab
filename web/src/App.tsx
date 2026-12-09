import { useEffect, useState } from "react";
import Frameworks from "./pages/Frameworks";
import Analysis from "./pages/Analysis";
import Lab from "./pages/Lab";
import Compare from "./pages/Compare";
import Detection from "./pages/Detection";
import Labs from "./pages/Labs";
import About from "./pages/About";
import Glossary from "./pages/Glossary";
import Start from "./pages/Start";
import { GuideProvider, GuideToggle } from "./components/Guide";
import { REPO_URL } from "./config";

function useRoute(): string[] {
  // Plain #name routes (#compare, #lab-3) so links work on static hosts and inside embedded previews.
  const parse = () => {
    const h = window.location.hash.replace(/^#\/?/, "");
    const lab = h.match(/^lab-?(\d)$/) ?? h.match(/^labs\/(\d)$/);
    if (lab) return ["labs", lab[1]];
    if (h === "compare-own") return ["compare", "own"];
    return h.split("/").filter(Boolean);
  };
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => {
      setRoute(parse());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

const NAV = [
  { href: "#", key: "", label: "Frameworks" },
  { href: "#analysis", key: "analysis", label: "Sample analysis" },
  { href: "#lab", key: "lab", label: "Lab" },
  { href: "#about", key: "about", label: "About the data" },
];

export default function App() {
  const route = useRoute();
  const page = route[0] ?? "";

  useEffect(() => {
    const titles: Record<string, string> = {
      start: "3-minute tour",
      compare: "Compare",
      detection: "Can software spot AI?",
      labs: "Labs",
      glossary: "Glossary",
      about: "About & data",
      analysis: "Sample analysis",
      lab: "Lab: test your own writing",
    };
    document.title = titles[page] ? `${titles[page]} · Language & AI Literacy Lab` : "Language & AI Literacy Lab: frameworks and corpus analysis of human and AI language";
  }, [page]);

  return (
    <GuideProvider>
      <header className="topbar">
        <div className="shell">
          <a className="wordmark" href="#">
            Language &amp; <span>AI Literacy</span> Lab
          </a>
          <nav className="nav" aria-label="Main">
            {NAV.map((n) => (
              <a key={n.key} href={n.href} aria-current={page === n.key || (n.key === "" && page === "fw") ? "page" : undefined}>
                {n.label}
              </a>
            ))}
          </nav>
          <GuideToggle />
        </div>
      </header>
      <main>
        <div className="shell">
          {page === "compare" && <Compare key={route[1] ?? "builtin"} initialMode={route[1] === "own" ? "own" : "builtin"} />}
          {page === "start" && <Start />}
          {page === "detection" && <Detection />}
          {page === "labs" && <Labs lab={route[1]} />}
          {page === "about" && <About />}
          {page === "glossary" && <Glossary key={route[1] ?? ""} focus={route[1]} />}
          {page === "analysis" && <Analysis />}
          {page === "lab" && <Lab />}
          {!["start", "compare", "detection", "labs", "about", "glossary", "analysis", "lab"].includes(page) && <Frameworks key={route[1] ?? ""} focus={page === "fw" ? route[1] : undefined} />}
        </div>
      </main>
      <footer>
        <div className="shell">
          <span>
            Language &amp; AI Literacy Lab, an open resource by{" "}
            <a href="https://research.monash.edu/en/persons/cong-ngo/">Dr Cong Ngo</a>. Code MIT; data under their own licences.
          </span>
          <span>
            Earlier labs: <a href="#compare">compare</a>, <a href="#detection">AI detector test</a>,{" "}
            <a href="#lab-5">tokens in 22 languages</a>, <a href="#labs">all labs</a> · <a href={REPO_URL}>Source code</a>
          </span>
        </div>
      </footer>
    </GuideProvider>
  );
}
