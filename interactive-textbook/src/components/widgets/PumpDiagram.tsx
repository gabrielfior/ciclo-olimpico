/** Tiny non-interactive "gears view" of one Na+/K+ pump cycle, for tooltips. */
export function PumpDiagram() {
  return (
    <div className="mini">
      <div className="mlabel">Gears view · one cycle</div>
      <div className="pump">
        <span className="ion na">3 Na⁺ ↑</span>
        <span className="arrow">+ ATP →</span>
        <span className="ion k">2 K⁺ ↓</span>
      </div>
    </div>
  );
}
