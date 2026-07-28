import { useMemo, useState } from "react";
import { useAnalytics } from "../../lib/analytics";

const LABELS: Record<string, string> = {
  tooltip_open: "Tooltip opens",
  expanded_reading: "Expanded readings",
  quiz_answer: "Quiz answers",
  level_change: "Level changes",
};

/** A small floating panel showing live session analytics (demo-visible sink). */
export function AnalyticsPanel() {
  const { events } = useAnalytics();
  const [open, setOpen] = useState(false);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const e of events) c[e.type] = (c[e.type] ?? 0) + 1;
    return c;
  }, [events]);

  return (
    <div className={"analytics" + (open ? " open" : "")}>
      <button
        className="analytics-toggle"
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        ◉ Session analytics <b>{events.length}</b>
      </button>
      {open && (
        <div className="analytics-body">
          <div className="analytics-counts">
            {Object.keys(LABELS).map((k) => (
              <div className="ac-row" key={k}>
                <span>{LABELS[k]}</span>
                <b>{counts[k] ?? 0}</b>
              </div>
            ))}
          </div>
          <div className="analytics-log">
            {events.length === 0 ? (
              <div className="ac-empty">No events yet — start reading.</div>
            ) : (
              events.slice(0, 12).map((e) => (
                <div className="ac-ev" key={e.id}>
                  <span className="ac-t">{(e.at / 1000).toFixed(1)}s</span>
                  <span className="ac-type">{e.type}</span>
                  {e.label && <span className="ac-label">{e.label}</span>}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
