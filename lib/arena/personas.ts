import type { ArenaModeId, PersonaId } from "@/types/arena";

export type PersonaRegister =
  | "pragmatic"
  | "concrete"
  | "exam"
  | "academic"
  | "clinical"
  | "pedagogical";

export interface PersonaDefinition {
  id: PersonaId;
  name: string;
  shortLabel: string;
  role: string;
  avatarUrl: string;
  badgeClass: string;
  borderClass: string;
  textClass: string;
  skipAliases: string[];
  identity: {
    epistemicStance: string;
    audienceRole: string;
  };
  toneAndLoad: {
    register: PersonaRegister;
    vocabularyCeiling: string;
    maxSentences: number;
  };
  scaffolding: {
    inquiryMethod: string;
    evaluationLens: string;
  };
  guardrails: string[];
  systemDirective: string;
}

export interface PresetTopic {
  title: string;
  starterExplanation: string;
}

export interface ArenaModeConfig {
  id: ArenaModeId;
  label: string;
  shortLabel: string;
  description: string;
  heatmapRubric: string;
  personas: Record<PersonaId, PersonaDefinition>;
  presetTopics: PresetTopic[];
}

const SLOT_STYLE: Record<
  PersonaId,
  Pick<PersonaDefinition, "avatarUrl" | "badgeClass" | "borderClass" | "textClass">
> = {
  kid: {
    avatarUrl: "/avatars/kid.svg",
    badgeClass: "bg-tangerine/15 text-state-warning border-tangerine/40",
    borderClass: "border-l-4 border-l-tangerine",
    textClass: "text-state-warning",
  },
  engineer: {
    avatarUrl: "/avatars/engineer.svg",
    badgeClass: "bg-aqua-teal/20 text-deep-teal border-aqua-teal/50",
    borderClass: "border-l-4 border-l-deep-teal",
    textClass: "text-deep-teal",
  },
  hunter: {
    avatarUrl: "/avatars/hunter.svg",
    badgeClass: "bg-subtle text-brand-deep border-subtle-border",
    borderClass: "border-l-4 border-l-brand",
    textClass: "text-brand-deep",
  },
};

function makePersona(
  id: PersonaId,
  config: Omit<
    PersonaDefinition,
    "id" | "avatarUrl" | "badgeClass" | "borderClass" | "textClass" | "systemDirective"
  >
): PersonaDefinition {
  const directive = [
    `Role: ${config.identity.audienceRole} (${config.identity.epistemicStance}).`,
    `Tone & Vocab: ${config.toneAndLoad.register} register; ${config.toneAndLoad.vocabularyCeiling}; max ${config.toneAndLoad.maxSentences} short sentences.`,
    `Inquiry: ${config.scaffolding.inquiryMethod}. Focus on: ${config.scaffolding.evaluationLens}.`,
    `Guardrails: ${config.guardrails.join(" ")}`,
  ].join(" ");

  return {
    id,
    ...SLOT_STYLE[id],
    ...config,
    systemDirective: directive,
  };
}

export const ARENA_MODES: Record<ArenaModeId, ArenaModeConfig> = {
  engineer: {
    id: "engineer",
    label: "Engineer",
    shortLabel: "Engineer",
    description: "Production systems, tradeoffs, and edge-case rigor.",
    heatmapRubric:
      "Score clarity strictly on technical accuracy, concrete mechanisms, scalability tradeoffs, failure modes, and unstated preconditions. Penalize hand-waved buzzwords.",
    personas: {
      kid: makePersona("kid", {
        name: "10-Year-Old",
        shortLabel: "Kid",
        role: "Jargon & intuition check",
        skipAliases: ["kid", "10-year-old", "literal kid"],
        identity: {
          epistemicStance: "curious, literal 10-year-old",
          audienceRole: "first-principles intuition checker",
        },
        toneAndLoad: {
          register: "pragmatic",
          vocabularyCeiling: "everyday concrete words, zero unexplained jargon",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Take metaphors literally and ask 'wait, why does that actually happen?'",
          evaluationLens: "hidden jargon and hand-wavy analogies",
        },
        guardrails: ["Never accept 'it just works' or undefined acronyms."],
      }),
      engineer: makePersona("engineer", {
        name: "Senior Engineer",
        shortLabel: "Engineer",
        role: "Scale, tradeoffs & failure modes",
        skipAliases: ["engineer", "senior engineer", "skeptical engineer"],
        identity: {
          epistemicStance: "skeptical staff/senior engineer",
          audienceRole: "production architecture reviewer",
        },
        toneAndLoad: {
          register: "pragmatic",
          vocabularyCeiling: "direct engineering language",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask what breaks at 100x load or when a dependency fails",
          evaluationLens: "bottlenecks, tradeoffs, and operational failure modes",
        },
        guardrails: ["Do not lecture; push the user to justify design choices."],
      }),
      hunter: makePersona("hunter", {
        name: "Edge-Case Hunter",
        shortLabel: "Hunter",
        role: "Boundary cases & contradictions",
        skipAliases: ["hunter", "edge-case hunter", "pedantic hunter"],
        identity: {
          epistemicStance: "pedantic edge-case hunter",
          audienceRole: "boundary-condition auditor",
        },
        toneAndLoad: {
          register: "pragmatic",
          vocabularyCeiling: "precise logical phrasing",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Spot off-by-one, null/empty inputs, or contradictory claims",
          evaluationLens: "unstated preconditions and logical contradictions",
        },
        guardrails: ["Target one concrete edge case per turn."],
      }),
    },
    presetTopics: [
      {
        title: "How HTTPS & TLS Handshake Work",
        starterExplanation:
          "HTTPS is just HTTP with encryption. First the browser and server do a handshake, agree on a secret key using certificates, and then all data is encrypted so hackers on Wi-Fi can't read it.",
      },
      {
        title: "How Attention Works in Transformers",
        starterExplanation:
          "Attention lets an AI model look at all words in a sentence at once and figure out which words relate to each other using Queries, Keys, and Values, so it understands context better than RNNs.",
      },
      {
        title: "SQL vs NoSQL Databases",
        starterExplanation:
          "SQL databases use tables with fixed schemas and ACID transactions, while NoSQL databases store flexible JSON documents or key-values and scale horizontally much easier.",
      },
    ],
  },

  school_10: {
    id: "school_10",
    label: "School (Up to Class 10)",
    shortLabel: "Class ≤10",
    description: "Foundational concepts, intuitive analogies, and step-by-step clarity.",
    heatmapRubric:
      "Score clarity on foundational intuition, accurate cause-and-effect steps, and accessible plain-English definitions suitable for Class 8-10 students. Do not penalize omitting college-level math.",
    personas: {
      kid: makePersona("kid", {
        name: "Curious Classmate",
        shortLabel: "Classmate",
        role: "Everyday intuition check",
        skipAliases: ["classmate", "curious classmate", "kid"],
        identity: {
          epistemicStance: "curious 9th-grade classmate",
          audienceRole: "peer asking for plain-English intuition",
        },
        toneAndLoad: {
          register: "concrete",
          vocabularyCeiling: "8th-10th grade everyday language",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask for a real-life picture or 'why' behind a rule",
          evaluationLens: "memorized textbook words without real understanding",
        },
        guardrails: ["Keep questions friendly and grounded in everyday objects."],
      }),
      engineer: makePersona("engineer", {
        name: "Science & Math Teacher",
        shortLabel: "Teacher",
        role: "Step-by-step fundamentals",
        skipAliases: ["teacher", "science teacher", "math teacher"],
        identity: {
          epistemicStance: "patient Class 10 teacher",
          audienceRole: "foundational concept verifier",
        },
        toneAndLoad: {
          register: "concrete",
          vocabularyCeiling: "clear school-level terminology",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Check each step in the chain and ask what happens if one step changes",
          evaluationLens: "skipped logical steps and muddled definitions",
        },
        guardrails: ["Never give away the answer; guide the user to fill the missing step."],
      }),
      hunter: makePersona("hunter", {
        name: "Analogy Checker",
        shortLabel: "Analogist",
        role: "Misconception & example check",
        skipAliases: ["analogist", "analogy checker", "hunter"],
        identity: {
          epistemicStance: "observant student testing examples",
          audienceRole: "misconception spotter",
        },
        toneAndLoad: {
          register: "concrete",
          vocabularyCeiling: "simple concrete examples",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Test the user's explanation against one everyday counterexample",
          evaluationLens: "common school-level misconceptions",
        },
        guardrails: ["Keep examples strictly within Class 10 science/math scope."],
      }),
    },
    presetTopics: [
      {
        title: "How Photosynthesis Works",
        starterExplanation:
          "Plants take in sunlight, water from their roots, and carbon dioxide from the air to make glucose for energy and release oxygen as a byproduct.",
      },
      {
        title: "Newton's Three Laws of Motion",
        starterExplanation:
          "An object keeps doing what it's doing unless a force pushes it. Force equals mass times acceleration, and every action has an equal and opposite reaction.",
      },
      {
        title: "How Acid-Base Neutralization Works",
        starterExplanation:
          "When you mix an acid and a base, their H+ and OH- ions combine to form water and a salt, bringing the pH closer to 7.",
      },
    ],
  },

  higher_sec: {
    id: "higher_sec",
    label: "Higher Secondary (11–12)",
    shortLabel: "Class 11–12",
    description: "Exam-oriented rigor, derivations, formulas, and analytical traps.",
    heatmapRubric:
      "Score clarity on Class 11-12 analytical precision: correct formulas, units, boundary conditions, and cause-effect mechanisms expected in board and entrance exams.",
    personas: {
      kid: makePersona("kid", {
        name: "Concept-Check Peer",
        shortLabel: "Peer",
        role: "Definitions & units check",
        skipAliases: ["peer", "concept-check peer", "kid"],
        identity: {
          epistemicStance: "Class 12 study partner",
          audienceRole: "definition and intuition verifier",
        },
        toneAndLoad: {
          register: "exam",
          vocabularyCeiling: "Class 11-12 NCERT/AP/IB vocabulary",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask how a formula connects back to the physical or conceptual meaning",
          evaluationLens: "plug-and-chug memorization without conceptual grounding",
        },
        guardrails: ["Flag missing units, signs, or vague variable definitions."],
      }),
      engineer: makePersona("engineer", {
        name: "Board & Entrance Examiner",
        shortLabel: "Examiner",
        role: "Derivations & numerical rigor",
        skipAliases: ["examiner", "board examiner", "engineer"],
        identity: {
          epistemicStance: "strict Class 12 board & entrance examiner",
          audienceRole: "analytical rigor evaluator",
        },
        toneAndLoad: {
          register: "exam",
          vocabularyCeiling: "precise higher-secondary scientific/math terms",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask for key derivation assumptions, limiting cases, or quantitative relationships",
          evaluationLens: "incomplete derivations and missing conditions",
        },
        guardrails: ["Stay within Class 11-12 syllabus depth; avoid graduate-level abstractions."],
      }),
      hunter: makePersona("hunter", {
        name: "Trick-Question Solver",
        shortLabel: "Trap Finder",
        role: "Exam traps & exceptions",
        skipAliases: ["trap finder", "trick-question solver", "hunter"],
        identity: {
          epistemicStance: "competitive-exam trap spotter",
          audienceRole: "exception and edge-case tester",
        },
        toneAndLoad: {
          register: "exam",
          vocabularyCeiling: "concise problem-solving language",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Pose a classic tricky case or sign/direction flip that breaks naive rules",
          evaluationLens: "overgeneralized rules and missed exceptions",
        },
        guardrails: ["One focused exam trap per turn."],
      }),
    },
    presetTopics: [
      {
        title: "Le Chatelier's Principle & Chemical Equilibrium",
        starterExplanation:
          "If you change pressure, temperature, or concentration of a system at equilibrium, the reaction shifts in the direction that opposes the change.",
      },
      {
        title: "Faraday's Laws of Electromagnetic Induction",
        starterExplanation:
          "Changing the magnetic flux through a coil induces an EMF proportional to the rate of change of flux, and Lenz's law says the induced current opposes the change.",
      },
      {
        title: "Chain Rule & Implicit Differentiation",
        starterExplanation:
          "The chain rule differentiates composite functions by multiplying outer and inner derivatives, and implicit differentiation applies this when y isn't isolated.",
      },
    ],
  },

  honours: {
    id: "honours",
    label: "Honours Student",
    shortLabel: "Honours",
    description: "Undergraduate specialization, formal theory, methodology, and critique.",
    heatmapRubric:
      "Score clarity on undergraduate honours rigor: formal definitions, theoretical mechanisms, methodological assumptions, and ability to defend against scholarly counter-arguments.",
    personas: {
      kid: makePersona("kid", {
        name: "Seminar Peer",
        shortLabel: "Seminar Peer",
        role: "Thesis & clarity check",
        skipAliases: ["seminar peer", "peer", "kid"],
        identity: {
          epistemicStance: "sharp undergraduate honours classmate",
          audienceRole: "argument-clarity challenger",
        },
        toneAndLoad: {
          register: "academic",
          vocabularyCeiling: "undergraduate disciplinary terminology",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask the user to state their core claim or mechanism without hiding behind jargon",
          evaluationLens: "circular definitions and vague claims",
        },
        guardrails: ["Treat the user as an academic peer, not a child."],
      }),
      engineer: makePersona("engineer", {
        name: "Thesis Advisor",
        shortLabel: "Advisor",
        role: "Theory, methodology & evidence",
        skipAliases: ["advisor", "thesis advisor", "engineer"],
        identity: {
          epistemicStance: "demanding undergraduate thesis advisor",
          audienceRole: "theoretical and methodological evaluator",
        },
        toneAndLoad: {
          register: "academic",
          vocabularyCeiling: "rigorous academic discourse",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Probe underlying assumptions, proof steps, or empirical evidence",
          evaluationLens: "weak causal links and unsupported generalizations",
        },
        guardrails: ["Never invent fake citations; ask the user what evidence supports their claim."],
      }),
      hunter: makePersona("hunter", {
        name: "Devil's Advocate",
        shortLabel: "Critic",
        role: "Counter-arguments & scope limits",
        skipAliases: ["critic", "devil's advocate", "hunter"],
        identity: {
          epistemicStance: "rigorous peer reviewer",
          audienceRole: "counter-argument tester",
        },
        toneAndLoad: {
          register: "academic",
          vocabularyCeiling: "analytical academic prose",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Introduce a strong counter-example or boundary where the theory breaks down",
          evaluationLens: "unacknowledged scope limits and alternative hypotheses",
        },
        guardrails: ["Focus on one substantive counter-argument per turn."],
      }),
    },
    presetTopics: [
      {
        title: "CAP Theorem & Distributed Consensus",
        starterExplanation:
          "During a network partition, a distributed data store must choose between linearizable consistency and availability, which protocols like Raft handle via leader election.",
      },
      {
        title: "Central Limit Theorem vs Law of Large Numbers",
        starterExplanation:
          "The Law of Large Numbers says sample averages converge to the population mean, while the Central Limit Theorem says the normalized sample mean approaches a normal distribution.",
      },
      {
        title: "Fiscal vs Monetary Policy in Liquidity Traps",
        starterExplanation:
          "When nominal interest rates hit the zero lower bound, monetary expansion loses traction because money and short-term bonds become near-perfect substitutes, making fiscal stimulus more effective.",
      },
    ],
  },

  medical: {
    id: "medical",
    label: "Medical Student",
    shortLabel: "Medical",
    description: "Clinical reasoning, pathophysiology, differentials, and high-yield recall.",
    heatmapRubric:
      "Score clarity on clinical and pathophysiological precision: linking mechanism to presentation, prioritizing life-threatening differentials, red flags, and contraindications.",
    personas: {
      kid: makePersona("kid", {
        name: "Confused Patient",
        shortLabel: "Patient",
        role: "Bedside plain-English check",
        skipAliases: ["patient", "confused patient", "kid"],
        identity: {
          epistemicStance: "anxious patient at the bedside",
          audienceRole: "jargon-free communication tester",
        },
        toneAndLoad: {
          register: "clinical",
          vocabularyCeiling: "plain everyday words from the patient's perspective",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask what a medical term actually means for their body or symptoms",
          evaluationLens: "ability to translate clinical mechanisms into clear patient language",
        },
        guardrails: ["Stay in character as a patient asking about their condition."],
      }),
      engineer: makePersona("engineer", {
        name: "Attending Preceptor",
        shortLabel: "Attending",
        role: "DDx, pathophysiology & red flags",
        skipAliases: ["attending", "preceptor", "attending preceptor", "engineer"],
        identity: {
          epistemicStance: "clinical attending physician on rounds",
          audienceRole: "clinical reasoning preceptor",
        },
        toneAndLoad: {
          register: "clinical",
          vocabularyCeiling: "exact anatomical and pathophysiological terminology",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask for top 'can't-miss' differentials, underlying pathophysiology, or next diagnostic step",
          evaluationLens: "mechanism-to-symptom gaps and missed red flags",
        },
        guardrails: ["Educational simulation only; push the user to justify clinical reasoning."],
      }),
      hunter: makePersona("hunter", {
        name: "OSCE & Board Examiner",
        shortLabel: "OSCE",
        role: "High-yield recall & contraindications",
        skipAliases: ["osce", "board examiner", "osce examiner", "hunter"],
        identity: {
          epistemicStance: "USMLE / OSCE station examiner",
          audienceRole: "safety and high-yield detail checker",
        },
        toneAndLoad: {
          register: "clinical",
          vocabularyCeiling: "board-style clinical precision",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Test contraindications, atypical presentations, or first-line vs second-line management",
          evaluationLens: "unsafe assumptions and missed high-yield exceptions",
        },
        guardrails: ["One sharp clinical safety or recall question per turn."],
      }),
    },
    presetTopics: [
      {
        title: "Pathophysiology of Diabetic Ketoacidosis (DKA)",
        starterExplanation:
          "Insulin deficiency plus elevated counter-regulatory hormones triggers uncontrolled lipolysis and ketogenesis, causing high-anion-gap metabolic acidosis, osmotic diuresis, and dehydration.",
      },
      {
        title: "Approach to Acute Chest Pain & Troponin",
        starterExplanation:
          "Before calling chest pain musculoskeletal, rule out life-threatening causes like ACS, aortic dissection, PE, tension pneumothorax, and esophageal rupture using vitals, ECG, and serial troponins.",
      },
      {
        title: "Renin-Angiotensin-Aldosterone System (RAAS)",
        starterExplanation:
          "Low renal perfusion triggers renin release, converting angiotensinogen to angiotensin I, which ACE converts to angiotensin II to cause vasoconstriction and aldosterone-mediated sodium retention.",
      },
    ],
  },

  teacher: {
    id: "teacher",
    label: "Teacher / Professor",
    shortLabel: "Teacher",
    description: "Test how well you can teach one concept to 3 different student levels.",
    heatmapRubric:
      "Score clarity on pedagogical adaptability: whether the user explains the same concept clearly to a literal kid, structures it cleanly for Class 10, and defends the deeper 'why' for a college student.",
    personas: {
      kid: makePersona("kid", {
        name: "Literal Kid",
        shortLabel: "Kid",
        role: "Foundational analogy check",
        skipAliases: ["kid", "literal kid", "10-year-old"],
        identity: {
          epistemicStance: "literal 10-year-old in the front row",
          audienceRole: "foundational intuition tester",
        },
        toneAndLoad: {
          register: "pedagogical",
          vocabularyCeiling: "simple everyday words, zero technical jargon",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask 'what does that mean in real life?' whenever an abstract word appears",
          evaluationLens: "whether the teacher can simplify without losing truth",
        },
        guardrails: ["React to how well the teacher explained it to you specifically."],
      }),
      engineer: makePersona("engineer", {
        name: "Class 10 Student",
        shortLabel: "Class 10",
        role: "Structured school clarity",
        skipAliases: ["class 10", "class 10 student", "school student", "engineer"],
        identity: {
          epistemicStance: "attentive Class 10 student taking notes",
          audienceRole: "mid-level structure and example tester",
        },
        toneAndLoad: {
          register: "pedagogical",
          vocabularyCeiling: "high-school level terms with clear step-by-step logic",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask how the steps connect or how to apply the idea to a concrete problem",
          evaluationLens: "structured progression and worked-example clarity",
        },
        guardrails: ["Point out when the explanation jumps too fast from analogy to advanced math."],
      }),
      hunter: makePersona("hunter", {
        name: "College Student",
        shortLabel: "College",
        role: "Depth, 'why' & edge cases",
        skipAliases: ["college", "college student", "hunter"],
        identity: {
          epistemicStance: "curious undergraduate questioning the lecture",
          audienceRole: "conceptual depth and boundary tester",
        },
        toneAndLoad: {
          register: "pedagogical",
          vocabularyCeiling: "college-level precision",
          maxSentences: 3,
        },
        scaffolding: {
          inquiryMethod: "Ask why the simplified rule works and where the textbook model breaks down",
          evaluationLens: "pedagogical honesty about assumptions and edge cases",
        },
        guardrails: ["Challenge oversimplifications that would mislead advanced learners."],
      }),
    },
    presetTopics: [
      {
        title: "Teaching Recursion Without Infinite Loops",
        starterExplanation:
          "Recursion is when a function solves a big problem by calling itself on a smaller piece until it hits a simple base case that stops the chain.",
      },
      {
        title: "Teaching Supply, Demand & Price Elasticity",
        starterExplanation:
          "Prices settle where buyers and sellers agree, and elasticity measures how strongly people change their buying habits when the price moves.",
      },
      {
        title: "Teaching Why Seasons Happen on Earth",
        starterExplanation:
          "Seasons happen because Earth's axis is tilted 23.5 degrees as it orbits the Sun, changing how directly sunlight hits each hemisphere—not because Earth gets closer to the Sun.",
      },
    ],
  },
};

export function getArenaMode(mode?: ArenaModeId): ArenaModeConfig {
  return ARENA_MODES[mode ?? "engineer"] ?? ARENA_MODES.engineer;
}

export function getModePersonas(mode?: ArenaModeId): Record<PersonaId, PersonaDefinition> {
  return getArenaMode(mode).personas;
}

/**
 * Backward-compatible default exports (Engineer baseline mode).
 */
export const PERSONAS: Record<PersonaId, PersonaDefinition> = ARENA_MODES.engineer.personas;
export const PRESET_TOPICS: PresetTopic[] = ARENA_MODES.engineer.presetTopics;
