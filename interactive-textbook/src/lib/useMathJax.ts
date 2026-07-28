import { useEffect, useRef } from "react";

declare global {
  interface Window {
    MathJax?: {
      typesetPromise?: (els?: HTMLElement[]) => Promise<void>;
      startup?: { promise?: Promise<void> };
    };
  }
}

/**
 * Typesets LaTeX inside the returned ref once MathJax is ready.
 * Re-runs whenever `deps` change (e.g. the equation string).
 */
export function useMathJax<T extends HTMLElement = HTMLDivElement>(
  deps: unknown[] = [],
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    let cancelled = false;
    const typeset = () => {
      const mj = window.MathJax;
      if (!ref.current || !mj?.typesetPromise) return false;
      mj.typesetPromise([ref.current]).catch(() => {});
      return true;
    };
    // MathJax may still be loading from the CDN — poll briefly until ready.
    if (!typeset()) {
      const id = window.setInterval(() => {
        if (cancelled || typeset()) window.clearInterval(id);
      }, 120);
      return () => {
        cancelled = true;
        window.clearInterval(id);
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return ref;
}
