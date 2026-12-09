// The frameworks map: one storyline from the words on the page to the people who learn them.
// Each stage zooms out one level. Keep entries short and plain: key idea, key terms, one example.

export interface Framework {
  id: string;
  name: string;
  who: string;
  year: number;
  idea: string;
  terms: string[];
  example: string;
  links?: { id: string; why: string }[];
}

export interface Stage {
  id: string;
  n: number;
  title: string;
  question: string;
  field: string;
  intro: string;
  items: Framework[];
}

export const STAGES: Stage[] = [
  {
    id: "text",
    n: 1,
    title: "Words and texts",
    question: "What choices does a language offer, and what do a writer's choices reveal?",
    field: "Discourse analysis",
    intro:
      "Every sentence is a choice among alternatives. These lenses look closely at the words on the page and ask what each choice does.",
    items: [
      {
        id: "sfl",
        year: 1985,
        name: "Systemic Functional Linguistics",
        who: "M.A.K. Halliday",
        idea: "Language is a set of choices for making meaning. Every clause does three jobs at once: it describes what is happening, it builds a relationship with the reader, and it organises the message.",
        terms: ["ideational meaning", "interpersonal meaning", "textual meaning", "register: field, tenor, mode", "transitivity"],
        example: "“Police shot protester” and “Protester shot” report the same event, but the second hides who did the shooting.",
        links: [
          { id: "cda", why: "Fairclough uses SFL as his toolkit for the text level" },
          { id: "stance", why: "the interpersonal job is where stance lives" },
        ],
      },
      {
        id: "stance",
        year: 2005,
        name: "Stance and metadiscourse",
        who: "Ken Hyland (2005)",
        idea: "Writers constantly signal how sure they are and how they want readers to respond. Small words carry that work.",
        terms: ["hedges", "boosters", "attitude markers", "self-mention", "engagement"],
        example: "“This may suggest a link” (hedge) against “This clearly proves a link” (booster).",
        links: [
          { id: "politeness", why: "hedging is also a way of protecting face" },
          { id: "corpus", why: "stance words can be counted across many texts" },
        ],
      },
      {
        id: "corpus",
        year: 1988,
        name: "Register and corpus linguistics",
        who: "Douglas Biber (1988); John Sinclair",
        idea: "Patterns invisible in one text appear across thousands. Different situations (conversation, news, academic prose) favour different bundles of features.",
        terms: ["register", "frequency", "keyness", "collocation", "concordance"],
        example: "Conversation is full of “I”, “you” and contractions. Academic prose is full of nouns, passives and long noun phrases.",
        links: [{ id: "cda", why: "corpus-assisted discourse studies combine counts with critical reading" }],
      },
    ],
  },
  {
    id: "interaction",
    n: 2,
    title: "Talk and interaction",
    question: "How do people do things with words, and keep a conversation going?",
    field: "Pragmatics and conversation analysis",
    intro: "Meaning is not only in the words. It depends on what the speaker is trying to do, what the listener can infer, and how turns fit together.",
    items: [
      {
        id: "speech-acts",
        year: 1962,
        name: "Speech act theory",
        who: "J.L. Austin (1962); John Searle (1969)",
        idea: "Saying something is doing something: requesting, promising, apologising. The same words can perform different acts.",
        terms: ["locution", "illocution (illocutionary force)", "perlocution", "direct and indirect speech acts"],
        example: "“It's cold in here” can be a request to close the window.",
        links: [{ id: "politeness", why: "indirect requests are often a politeness strategy" }],
      },
      {
        id: "grice",
        year: 1975,
        name: "Cooperative principle",
        who: "Paul Grice (1975)",
        idea: "Listeners assume speakers are being informative, truthful, relevant and clear. When a speaker seems to break one of these maxims, listeners infer an extra meaning.",
        terms: ["maxims: quantity, quality, relation, manner", "implicature"],
        example: "Asked “Was the talk good?”, replying “The coffee was nice” implies the talk was not.",
      },
      {
        id: "ca",
        year: 1974,
        name: "Conversation analysis",
        who: "Harvey Sacks, Emanuel Schegloff and Gail Jefferson (1974)",
        idea: "Everyday talk is highly orderly. Speakers take turns, pair questions with answers, signal they are listening, and fix problems as they go.",
        terms: ["turn-taking", "adjacency pairs", "repair", "backchannels (continuers)", "overlap"],
        example: "“So, you, you've only known the dog, wh-, how long did you say.” The speaker drops one question and starts another: self-repair. (From the phone call on the Sample analysis page.)",
        links: [{ id: "interaction-hyp", why: "negotiation of meaning in language learning is repair in action" }],
      },
      {
        id: "politeness",
        year: 1987,
        name: "Politeness theory",
        who: "Penelope Brown and Stephen Levinson (1987)",
        idea: "People protect each other's public self-image, or face. Requests, criticism and refusals threaten face, so speakers soften them.",
        terms: ["positive face", "negative face", "face-threatening acts", "politeness strategies"],
        example: "“Could you possibly send it by Friday?” softens “Send it by Friday.”",
        links: [{ id: "rapport", why: "Spencer-Oatey widens politeness beyond face" }],
      },
    ],
  },
  {
    id: "culture",
    n: 3,
    title: "Culture, power and identity",
    question: "How do language and culture shape each other, and who gets to define “culture”?",
    field: "Intercultural communication and critical discourse studies",
    intro:
      "Zoom out from conversations to communities. The field has moved from comparing national cultures to studying how people build and negotiate culture in interaction.",
    items: [
      {
        id: "cda",
        year: 1989,
        name: "Critical Discourse Analysis",
        who: "Norman Fairclough; also Ruth Wodak and Teun van Dijk",
        idea: "Discourse both reflects and shapes power. Analyse a text at three levels: the text, how it is produced and read, and the social practice around it.",
        terms: ["three-dimensional model", "ideology", "naturalisation", "representation"],
        example: "Calling people “illegals” rather than “asylum seekers” frames a policy debate before it starts.",
      },
      {
        id: "dimensions",
        year: 1980,
        name: "Cultural dimensions, and their critics",
        who: "Geert Hofstede; Edward T. Hall. Critique: Brendan McSweeney (2002)",
        idea: "Classic models compare nations on dimensions such as power distance, individualism or high- and low-context communication. They are useful starting points but treat a nation as one culture.",
        terms: ["power distance", "individualism–collectivism", "high- and low-context", "essentialism"],
        example: "“Vietnamese students are quiet in class” explains nothing about the student in front of you.",
        links: [{ id: "small-cultures", why: "Holliday's response to national-culture thinking" }],
      },
      {
        id: "small-cultures",
        year: 1999,
        name: "Small cultures and critical intercultural communication",
        who: "Adrian Holliday (1999); Ingrid Piller (2017)",
        idea: "Culture is something people do in groups of any size, such as a classroom or a workplace, not something nations have. Ask who invokes “culture”, and why.",
        terms: ["small cultures", "non-essentialism", "othering", "cultural chauvinism"],
        example: "A misunderstanding blamed on “culture” may really be about language proficiency or unequal power.",
      },
      {
        id: "icc",
        year: 1997,
        name: "Intercultural communicative competence",
        who: "Michael Byram (1997); Darla Deardorff (2006)",
        idea: "Language learners need more than grammar: attitudes, knowledge and skills for interpreting and relating across cultures, plus critical awareness of their own.",
        terms: ["savoirs", "intercultural speaker", "critical cultural awareness", "process model"],
        example: "A student interviews someone from another background and analyses a moment of misunderstanding, including their own assumptions.",
        links: [{ id: "translanguaging", why: "both see the learner as a multilingual mediator, not a failed native speaker" }],
      },
      {
        id: "rapport",
        year: 2000,
        name: "Rapport management",
        who: "Helen Spencer-Oatey (2008)",
        idea: "Relationships are managed through face, sociality rights (what we feel entitled to) and interaction goals. Norms for these differ between groups and situations.",
        terms: ["face", "sociality rights", "interactional goals", "rapport orientation"],
        example: "An email that opens straight with a request may feel efficient to one reader and rude to another.",
      },
    ],
  },
  {
    id: "learning",
    n: 4,
    title: "Learning a language",
    question: "How do people learn a new language, and become someone new in it?",
    field: "Second language acquisition",
    intro: "The last lens turns to the learner. Theories have moved from what goes into the mind, to interaction, to the social world and identity.",
    items: [
      {
        id: "input",
        year: 1985,
        name: "Input hypothesis",
        who: "Stephen Krashen (1985)",
        idea: "We acquire language by understanding messages slightly beyond our current level. Anxiety can block input from getting through.",
        terms: ["comprehensible input (i + 1)", "acquisition vs learning", "affective filter"],
        example: "Extensive reading of graded books builds vocabulary without explicit teaching.",
        links: [{ id: "interaction-hyp", why: "Long and Swain added interaction and output" }],
      },
      {
        id: "interaction-hyp",
        year: 1996,
        name: "Interaction, output and noticing",
        who: "Michael Long (1996); Merrill Swain (1985); Richard Schmidt (1990)",
        idea: "Learners progress when they negotiate meaning, are pushed to speak and write, and notice the gap between what they say and what others say.",
        terms: ["negotiation of meaning", "recasts", "pushed output", "noticing"],
        example: "Learner: “He go yesterday.” Teacher: “Oh, he went yesterday?” The recast lets the learner notice the past tense.",
      },
      {
        id: "sociocultural",
        year: 1978,
        name: "Sociocultural theory",
        who: "Lev Vygotsky; James Lantolf",
        idea: "Learning happens first between people, through tools and support, then inside the learner. Emotion and experience shape what is learned.",
        terms: ["zone of proximal development", "scaffolding", "mediation", "perezhivanie", "agency"],
        example: "A peer helps a classmate find the right word, then the classmate uses it alone next week.",
        links: [{ id: "identity", why: "both place learning in social life" }],
      },
      {
        id: "identity",
        year: 2000,
        name: "Identity and investment",
        who: "Bonny Norton (2000, 2013)",
        idea: "Learners invest in a language when it gives them access to the people and futures they want. Power relations decide who gets to speak.",
        terms: ["investment", "imagined communities", "right to speak"],
        example: "A migrant who rarely speaks at work may be fluent at home. The issue is access, not motivation.",
      },
      {
        id: "translanguaging",
        year: 2014,
        name: "Translanguaging",
        who: "Ofelia García and Li Wei (2014)",
        idea: "Multilingual people draw on one integrated repertoire rather than switching between separate languages. Classrooms can use that repertoire as a resource.",
        terms: ["linguistic repertoire", "translanguaging space", "multilingual practice"],
        example: "A Vietnamese student plans an English essay in Vietnamese notes, then writes it in English.",
      },
    ],
  },
];

export const FRAMEWORK_BY_ID: Record<string, Framework & { stage: Stage }> = Object.fromEntries(
  STAGES.flatMap((s) => s.items.map((f) => [f.id, { ...f, stage: s }])),
);

export type EdgeKind = "builds" | "challenges" | "relates";

// Directed where it matters: from the earlier or source idea to the one that uses or answers it.
export const EDGES: { from: string; to: string; kind: EdgeKind; why: string }[] = [
  { from: "sfl", to: "stance", kind: "builds", why: "stance sits in Halliday's interpersonal meaning" },
  { from: "sfl", to: "cda", kind: "builds", why: "Fairclough uses SFL as his toolkit for the text level" },
  { from: "corpus", to: "cda", kind: "relates", why: "corpus-assisted discourse studies combine counts with critical reading" },
  { from: "corpus", to: "stance", kind: "relates", why: "stance markers can be counted across thousands of texts" },
  { from: "stance", to: "politeness", kind: "relates", why: "hedging is also a way of protecting face" },
  { from: "speech-acts", to: "grice", kind: "relates", why: "both explain meaning beyond the literal words" },
  { from: "speech-acts", to: "politeness", kind: "builds", why: "politeness strategies soften face-threatening acts" },
  { from: "grice", to: "politeness", kind: "builds", why: "Brown and Levinson treat politeness as a reason to depart from Grice's maxims" },
  { from: "politeness", to: "rapport", kind: "challenges", why: "Spencer-Oatey argues face is not enough and norms differ between groups" },
  { from: "ca", to: "interaction-hyp", kind: "relates", why: "negotiation of meaning is repair in action" },
  { from: "ca", to: "rapport", kind: "relates", why: "rapport is managed turn by turn" },
  { from: "dimensions", to: "small-cultures", kind: "challenges", why: "Holliday rejects treating a nation as one culture" },
  { from: "cda", to: "small-cultures", kind: "relates", why: "both ask who defines culture and in whose interest" },
  { from: "small-cultures", to: "icc", kind: "relates", why: "competence is built in small cultures, not national ones" },
  { from: "rapport", to: "icc", kind: "relates", why: "managing rapport across norms is an intercultural skill" },
  { from: "icc", to: "translanguaging", kind: "relates", why: "both see the learner as a multilingual mediator, not a failed native speaker" },
  { from: "input", to: "interaction-hyp", kind: "builds", why: "Long and Swain add interaction and output to input" },
  { from: "interaction-hyp", to: "sociocultural", kind: "challenges", why: "cognitive vs social views of how learning happens" },
  { from: "sociocultural", to: "identity", kind: "builds", why: "both place learning in social life and power" },
  { from: "identity", to: "translanguaging", kind: "relates", why: "using the whole repertoire affirms who learners are" },
  { from: "small-cultures", to: "identity", kind: "relates", why: "identity is negotiated within groups, not given by nationality" },
];
