import { useMathJax } from "../../lib/useMathJax";

interface EquationProps {
  /** LaTeX without delimiters, e.g. "E = \\frac{RT}{zF}\\ln\\frac{a}{b}". */
  tex: string;
  ariaLabel?: string;
}

/** A display equation, typeset by MathJax. */
export function Equation({ tex, ariaLabel }: EquationProps) {
  const ref = useMathJax<HTMLDivElement>([tex]);
  return (
    <div className="eq" role="math" aria-label={ariaLabel} ref={ref}>
      {`\\[ ${tex} \\]`}
    </div>
  );
}
