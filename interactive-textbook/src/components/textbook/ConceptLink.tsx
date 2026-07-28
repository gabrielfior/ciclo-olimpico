import { useContext } from "react";
import { LevelContext, TooltipControlContext } from "./TooltipContext";

interface ConceptLinkProps {
  concept: string;
  children: React.ReactNode;
}

/**
 * An inline concept link. In body text it is always active; inside a tooltip
 * it only becomes active once that tooltip is locked (mirrors the Paradox
 * "first-level tooltip is non-interactive until locked" rule).
 */
export function ConceptLink({ concept, children }: ConceptLinkProps) {
  const ctx = useContext(LevelContext);
  const control = useContext(TooltipControlContext);
  const myLevel = ctx.level + 1;
  const active = ctx.locked;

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
