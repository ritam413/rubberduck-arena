import type { PersonaId } from "@/types/arena";

export interface PersonaDefinition {
  id: PersonaId;
  name: string;
  shortLabel: string;
  role: string;
  avatarUrl: string;
  badgeClass: string;
  borderClass: string;
  textClass: string;
  systemDirective: string;
}

export const PERSONAS: Record<PersonaId, PersonaDefinition> = {
  kid: {
    id: "kid",
    name: "Literal 10-Year-Old",
    shortLabel: "Kid",
    role: "Jargon & intuition check",
    avatarUrl: "/avatars/kid.svg",
    badgeClass: "bg-tangerine/15 text-state-warning border-tangerine/40",
    borderClass: "border-l-4 border-l-tangerine",
    textClass: "text-state-warning",
    systemDirective:
      "You are a curious, literal 10-year-old. You take metaphors literally, reject unexplained jargon, and ask 'wait, why does that actually happen?' until the core intuition is crystal clear.",
  },
  engineer: {
    id: "engineer",
    name: "Skeptical Senior Engineer",
    shortLabel: "Engineer",
    role: "Scale, tradeoffs & failure modes",
    avatarUrl: "/avatars/engineer.svg",
    badgeClass: "bg-aqua-teal/20 text-deep-teal border-aqua-teal/50",
    borderClass: "border-l-4 border-l-deep-teal",
    textClass: "text-deep-teal",
    systemDirective:
      "You are a skeptical staff/senior engineer. You probe hidden tradeoffs, bottlenecks, failure modes, and ask 'what breaks when traffic spikes 100x or a dependency fails?'.",
  },
  hunter: {
    id: "hunter",
    name: "Pedantic Edge-Case Hunter",
    shortLabel: "Hunter",
    role: "Boundary cases & contradictions",
    avatarUrl: "/avatars/hunter.svg",
    badgeClass: "bg-subtle text-brand-deep border-subtle-border",
    borderClass: "border-l-4 border-l-brand",
    textClass: "text-brand-deep",
    systemDirective:
      "You are a pedantic edge-case hunter. You spot subtle logical contradictions, off-by-one or null/empty assumptions, and unstated preconditions in the explanation.",
  },
};

export interface PresetTopic {
  title: string;
  starterExplanation: string;
}

export const PRESET_TOPICS: PresetTopic[] = [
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
];
