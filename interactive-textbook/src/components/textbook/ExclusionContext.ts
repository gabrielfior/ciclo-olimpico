import { createContext } from "react";

/**
 * The set of concept keys the student already understands. Per the spec, a
 * concept in this exclusion list renders as plain prose (no tooltip); only
 * concepts NOT in it get nested tooltips.
 */
export const ExclusionContext = createContext<Set<string>>(new Set());
