import { useContext } from "react";
import { ExclusionContext } from "./ExclusionContext";
import { LevelContext, TooltipControlContext } from "./TooltipContext";

interface ConceptLinkProps {
  concept: string;
  children: React.ReactNode;
}

/**
 * An inline concept link. In body text it is always active; inside a tooltip
 * it only becomes active once that tooltip is locked (mirrors the Paradox
 * "first-level tooltip is non-interactive until locked" rule).
 *
 * Concepts in the exclusion list (already understood by the reader) render as
 * plain prose with no tooltip at all.
 */
export function ConceptLink({ concept, children }: ConceptLinkProps) {
  const ctx = useContext(LevelContext);
  const control = useContext(TooltipControlContext);
  const excluded = useContext(ExclusionContext);
  const myLevel = ctx.level + 1;
  const active = ctx.locked;

  // Reader already knows this concept — no scaffolding needed.
  if (excluded.has(concept)) {
    return <>{children}</>;
  }

  if (!active) {
    return <span className="concept disabled">{children}</span>;
  }

  return (
    <span
      className="concept"
      role="button"
      tabIndex={0}
      aria-label={`Concept: ${concept}`}
      onMouseEnter={(e) => control?.requestOpen(concept, myLevel, e.currentTarget)}
      onMouseLeave={() => control?.cancelOpen(concept)}
      onFocus={(e) => control?.requestOpen(concept, myLevel, e.currentTarget)}
      onBlur={() => control?.cancelOpen(concept)}
    >
      {children}
    </span>
  );
}
