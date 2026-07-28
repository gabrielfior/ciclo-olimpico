import { createContext } from "react";

/** Controls exposed by the TooltipProvider to concept links. */
export interface TooltipControl {
  /** Schedule opening `concept` at `level`, anchored to `el`, after the hover delay. */
  requestOpen: (concept: string, level: number, el: HTMLElement) => void;
  /** Cancel a pending open for `concept` and start the dismiss grace timer. */
  cancelOpen: (concept: string) => void;
  /** Close the entire chain immediately. */
  closeAll: () => void;
}

export const TooltipControlContext = createContext<TooltipControl | null>(null);

/**
 * Ambient info for a concept link about where it sits in the chain.
 * Body links read the default (level -1 → they open at level 0, always active).
 * Links inside a tooltip receive that tooltip's level and locked state.
 */
export interface LevelInfo {
  level: number;
  locked: boolean;
}

export const LevelContext = createContext<LevelInfo>({ level: -1, locked: true });
