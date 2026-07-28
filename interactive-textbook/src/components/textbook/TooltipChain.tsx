import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { CONCEPTS } from "../../content/concepts";
import { useAnalytics } from "../../lib/analytics";
import {
  LevelContext,
  TooltipControl,
  TooltipControlContext,
} from "./TooltipContext";

const OPEN_DELAY = 300; // hover before a tooltip appears
const LOCK_MS = 650; // dwell before it becomes interactive
const GRACE = 260; // grace before dismiss / prune after leaving
const CAP = 5; // soft cap on simultaneous open levels

interface OpenNode {
  key: number;
  concept: string;
  level: number;
  rect: DOMRect;
  locked: boolean;
  circular: boolean;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Pt = { x: number; y: number };

/** Signed area sign of triangle (a,b,c). */
const cross = (a: Pt, b: Pt, c: Pt) =>
  (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

/** True if point p is inside triangle (a,b,c). */
function pointInTriangle(p: Pt, a: Pt, b: Pt, c: Pt): boolean {
  const d1 = cross(p, a, b);
  const d2 = cross(p, b, c);
  const d3 = cross(p, c, a);
  const neg = d1 < 0 || d2 < 0 || d3 < 0;
  const pos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(neg && pos);
}

export function TooltipProvider({ children }: { children: React.ReactNode }) {
  const { track } = useAnalytics();
  const [nodes, setNodes] = useState<OpenNode[]>([]);
  const nodesRef = useRef<OpenNode[]>([]);
  nodesRef.current = nodes;

  // Lagging anchor for the safe-corridor (aim) detection.
  const aimAnchor = useRef<Pt>({ x: 0, y: 0 });

  const keyCounter = useRef(0);
  const openTimer = useRef<number | null>(null);
  const pendingConcept = useRef<string | null>(null);
  const graceTimer = useRef<number | null>(null);
  const pruneTimer = useRef<number | null>(null);
  const lockTimers = useRef<Map<number, number>>(new Map());
  const hovered = useRef<Set<number>>(new Set());

  const clearTimer = (r: React.MutableRefObject<number | null>) => {
    if (r.current !== null) {
      window.clearTimeout(r.current);
      r.current = null;
    }
  };

  const lockNode = useCallback((key: number) => {
    setNodes((prev) =>
      prev.map((n) => (n.key === key ? { ...n, locked: true } : n)),
    );
  }, []);

  const pruneToLevel = useCallback((level: number) => {
    setNodes((prev) => {
      prev
        .filter((n) => n.level > level)
        .forEach((n) => {
          const t = lockTimers.current.get(n.key);
          if (t) window.clearTimeout(t);
          lockTimers.current.delete(n.key);
          hovered.current.delete(n.key);
        });
      return prev.filter((n) => n.level <= level);
    });
  }, []);

  const closeAll = useCallback(() => {
    clearTimer(openTimer);
    clearTimer(graceTimer);
    clearTimer(pruneTimer);
    pendingConcept.current = null;
    lockTimers.current.forEach((t) => window.clearTimeout(t));
    lockTimers.current.clear();
    hovered.current.clear();
    setNodes([]);
  }, []);

  const scheduleGrace = useCallback(() => {
    clearTimer(graceTimer);
    graceTimer.current = window.setTimeout(() => {
      let keep = -1;
      for (const n of nodesRef.current) {
        if (hovered.current.has(n.key) && n.level > keep) keep = n.level;
      }
      if (keep < 0) closeAll();
      else pruneToLevel(keep);
    }, GRACE);
  }, [closeAll, pruneToLevel]);

  const doOpen = useCallback(
    (concept: string, level: number, rect: DOMRect) => {
      clearTimer(graceTimer);
      const ancestors = nodesRef.current.filter((n) => n.level < level);
      const circular = ancestors.some((n) => n.concept === concept);
      const key = ++keyCounter.current;
      const node: OpenNode = { key, concept, level, rect, locked: false, circular };
      track("tooltip_open", `${concept}${circular ? " (circular)" : ""}`);

      setNodes(() => {
        let next = [...ancestors, node]; // replaces anything at/below this level
        // soft depth cap: collapse the oldest (shallowest) ancestor
        while (next.length > CAP) {
          const dropped = next.shift()!;
          const t = lockTimers.current.get(dropped.key);
          if (t) window.clearTimeout(t);
          lockTimers.current.delete(dropped.key);
          hovered.current.delete(dropped.key);
        }
        return next;
      });

      if (prefersReducedMotion() || circular) {
        // nothing to arm; lock is immaterial for circular stubs
        lockTimers.current.set(
          key,
          window.setTimeout(() => lockNode(key), 0),
        );
      } else {
        lockTimers.current.set(
          key,
          window.setTimeout(() => lockNode(key), LOCK_MS),
        );
      }
    },
    [lockNode, track],
  );

  const requestOpen = useCallback(
    (concept: string, level: number, el: HTMLElement) => {
      clearTimer(pruneTimer); // opening a branch cancels any ancestor prune
      clearTimer(graceTimer);
      clearTimer(openTimer);
      const rect = el.getBoundingClientRect();
      pendingConcept.current = concept;
      openTimer.current = window.setTimeout(() => {
        doOpen(concept, level, rect);
        pendingConcept.current = null;
      }, OPEN_DELAY);
    },
    [doOpen],
  );

  const cancelOpen = useCallback(
    (concept: string) => {
      if (pendingConcept.current === concept) {
        clearTimer(openTimer);
        pendingConcept.current = null;
      }
      scheduleGrace();
    },
    [scheduleGrace],
  );

  // keep-alive handlers used by each rendered tooltip
  const onTipEnter = useCallback(
    (key: number, level: number) => {
      clearTimer(graceTimer);
      clearTimer(pruneTimer);
      hovered.current.add(key);
      lockNode(key); // entering a tooltip locks it
      // returning to an ancestor prunes deeper descendants after a grace period
      if (nodesRef.current.some((n) => n.level > level)) {
        pruneTimer.current = window.setTimeout(
          () => pruneToLevel(level),
          GRACE,
        );
      }
    },
    [lockNode, pruneToLevel],
  );

  const onTipLeave = useCallback(
    (key: number) => {
      hovered.current.delete(key);
      scheduleGrace();
    },
    [scheduleGrace],
  );

  // Safe corridor (spec 2.2.3): while the cursor travels diagonally toward the
  // deepest tooltip, cancel any pending dismissal so the chain survives the
  // trip. Uses a lagging anchor point + point-in-triangle "aim" test rather
  // than an overlay, so the cursor is never trapped inside its own polygon.
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const cur: Pt = { x: e.clientX, y: e.clientY };
      const anchor = aimAnchor.current;
      const list = nodesRef.current;
      if (list.length && graceTimer.current !== null) {
        const deepest = list.reduce((a, b) => (b.level > a.level ? b : a));
        const el = document.querySelector<HTMLElement>(
          `[data-tt-key="${deepest.key}"]`,
        );
        if (el) {
          const r = el.getBoundingClientRect();
          let edgeX: number | null = null;
          if (cur.x < r.left) edgeX = r.left;
          else if (cur.x > r.right) edgeX = r.right;
          if (edgeX !== null) {
            const c1: Pt = { x: edgeX, y: r.top };
            const c2: Pt = { x: edgeX, y: r.bottom };
            if (pointInTriangle(cur, anchor, c1, c2)) {
              clearTimer(graceTimer); // aiming at the tooltip — keep it alive
            }
          }
        }
      }
      // let the anchor lag behind so the triangle has width to work with
      const dx = cur.x - anchor.x;
      const dy = cur.y - anchor.y;
      if (dx * dx + dy * dy > 144) aimAnchor.current = cur;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Esc closes the whole chain; scrolling dismisses it (anchors would drift).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && nodesRef.current.length) {
        e.stopPropagation();
        closeAll();
      }
    };
    const onScroll = () => {
      if (nodesRef.current.length) closeAll();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [closeAll]);

  const control = useMemo<TooltipControl>(
    () => ({ requestOpen, cancelOpen, closeAll }),
    [requestOpen, cancelOpen, closeAll],
  );

  return (
    <TooltipControlContext.Provider value={control}>
      {children}
      {nodes.map((node) => (
        <Tooltip
          key={node.key}
          node={node}
          onEnter={onTipEnter}
          onLeave={onTipLeave}
        />
      ))}
    </TooltipControlContext.Provider>
  );
}

function Tooltip({
  node,
  onEnter,
  onLeave,
}: {
  node: OpenNode;
  onEnter: (key: number, level: number) => void;
  onLeave: (key: number) => void;
}) {
  const el = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const [shown, setShown] = useState(false);

  // Position the fixed tooltip next to its anchor, flipping/ clamping to stay on-screen.
  useLayoutEffect(() => {
    const tip = el.current;
    if (!tip) return;
    const m = 8;
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    const r = node.rect;
    let left = r.right + m;
    if (left + tw > window.innerWidth - 12) left = r.left - tw - m; // flip left
    if (left < 12) left = 12;
    let top = r.top - 6;
    if (top + th > window.innerHeight - 12) top = window.innerHeight - 12 - th;
    if (top < 12) top = 12;
    setPos({ left, top });
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, [node.rect]);

  const data = CONCEPTS[node.concept];
  const kicker = node.circular
    ? "Circular reference"
    : data?.kicker ?? "Concept";
  const title = data?.title ?? node.concept;

  const className =
    "tt" +
    (shown ? " show" : "") +
    (node.locked ? " locked" : node.circular ? "" : " arming");

  return (
    <div
      ref={el}
      data-tt-key={node.key}
      className={className}
      style={{
        left: pos?.left ?? -9999,
        top: pos?.top ?? -9999,
        visibility: pos ? "visible" : "hidden",
      }}
      onMouseEnter={() => onEnter(node.key, node.level)}
      onMouseLeave={() => onLeave(node.key)}
      role="tooltip"
    >
      <div
        className="lockbar"
        style={{ transitionDuration: `${LOCK_MS}ms` }}
      />
      <div className="tt-inner">
        <div className="tt-head">
          <span className="tt-kicker">
            {kicker} · L{node.level + 1}
          </span>
          <span className="tt-pin">📌 LOCKED</span>
        </div>
        <h4>{title}</h4>
        {node.circular ? (
          <p className="circ">
            ↺ This concept is already open higher in the chain — following it
            again would loop. Shown as a stub to keep the dependency finite.
          </p>
        ) : (
          <LevelContext.Provider
            value={{ level: node.level, locked: node.locked }}
          >
            {data ? <data.Body /> : <p>Definition pending.</p>}
          </LevelContext.Provider>
        )}
      </div>
    </div>
  );
}
