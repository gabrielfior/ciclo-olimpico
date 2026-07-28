/**
 * Preset audiences and the concepts each is assumed to already know. Concepts
 * listed here are excluded from tooltips (rendered as plain prose). Switching
 * level live shows the spec's "exclusion list" behaviour: the more the reader
 * knows, the fewer concepts get scaffolded.
 */
export interface KnowledgeLevel {
  id: string;
  label: string;
  /** Concept keys the student already understands. */
  known: string[];
}

export const KNOWLEDGE_LEVELS: KnowledgeLevel[] = [
  {
    id: "hs",
    label: "First-year · non-AP high-school biology",
    known: [],
  },
  {
    id: "ap",
    label: "Took AP Biology",
    known: ["phospholipid", "bilayer", "conc-grad", "atp"],
  },
  {
    id: "undergrad",
    label: "Undergrad-level cell biology",
    known: ["phospholipid", "bilayer", "conc-grad", "atp", "ion-grad", "echem", "depol"],
  },
];

export const DEFAULT_LEVEL_ID = "hs";
