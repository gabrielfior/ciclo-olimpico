import { useCallback, useEffect, useRef, useState } from "react";

const THRESHOLD_STIM = 45;
const V_MIN = -90;
const V_MAX = 50;
const T_MAX = 6; // ms

type Point = [number, number];
interface Trace {
  pts: Point[];
  supra: boolean;
}

const css = (v: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(v).trim();

const smooth = (a: number, b: number, u: number) => {
  u = Math.max(0, Math.min(1, u));
  u = u * u * (3 - 2 * u);
  return a + (b - a) * u;
};

function keyframeValue(keys: Point[], t: number): number {
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) return smooth(v0, v1, (t - t0) / (t1 - t0));
  }
  return keys[keys.length - 1][1];
}

function buildTrace(strength: number): Trace {
  const supra = strength >= THRESHOLD_STIM;
  let keys: Point[];
  if (supra) {
    keys = [
      [0, -70],
      [0.55, -70],
      [1.0, -55],
      [1.6, 40],
      [2.4, -80],
      [4.6, -72],
      [6, -70],
    ];
  } else {
    const bump = -70 + (strength / THRESHOLD_STIM) * 12;
    keys = [
      [0, -70],
      [0.55, -70],
      [1.2, bump],
      [3.2, -70],
      [6, -70],
    ];
  }
  const pts: Point[] = [];
  for (let i = 0; i <= 240; i++) {
    const t = (i / 240) * T_MAX;
    pts.push([t, keyframeValue(keys, t)]);
  }
  return { pts, supra };
}

/**
 * A gears-level model of one membrane patch demonstrating the all-or-none
 * rule: stimulus strength decides *whether* a spike fires, never how big.
 */
export function ActionPotentialSimulator() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stim, setStim] = useState(50);
  const traceRef = useRef<Trace>(buildTrace(50));
  const progressRef = useRef(1);
  const animRef = useRef<number | null>(null);

  const [verdict, setVerdict] = useState<{ text: string; fired: boolean }>({
    text: "Set a strength and fire",
    fired: false,
  });

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const trace = traceRef.current;
    const progress = progressRef.current;

    const line = css("--line");
    const faint = css("--faint");
    const signal = css("--signal");
    const lock = css("--lock");
    const muted = css("--muted");

    const xOf = (t: number) => 44 + (t / T_MAX) * (w - 60);
    const yOf = (v: number) =>
      18 + (1 - (v - V_MIN) / (V_MAX - V_MIN)) * (h - 44);

    ctx.clearRect(0, 0, w, h);
    ctx.font = "10px ui-monospace, monospace";

    // gridlines + labels
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.fillStyle = faint;
    [-70, -55, 0, 40].forEach((v) => {
      const y = yOf(v);
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(44, y);
      ctx.lineTo(w - 12, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillText(String(v), 6, y + 3);
    });

    // threshold marker
    ctx.strokeStyle = lock;
    ctx.setLineDash([4, 4]);
    ctx.globalAlpha = 0.8;
    const yt = yOf(-55);
    ctx.beginPath();
    ctx.moveTo(44, yt);
    ctx.lineTo(w - 12, yt);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = lock;
    ctx.fillText("threshold", w - 74, yt - 5);

    // voltage trace up to progress
    const n = Math.floor(trace.pts.length * progress);
    ctx.strokeStyle = trace.supra ? signal : muted;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const [t, v] = trace.pts[i];
      const x = xOf(t);
      const y = yOf(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // leading dot while animating
    if (n > 0 && progress < 1) {
      const [t, v] = trace.pts[n - 1];
      ctx.fillStyle = trace.supra ? signal : muted;
      ctx.beginPath();
      ctx.arc(xOf(t), yOf(v), 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = faint;
    ctx.fillText("mV", 6, 14);
    ctx.fillText("time →", w - 52, h - 4);
  }, []);

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }, [draw]);

  const fire = useCallback(() => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const trace = buildTrace(stim);
    traceRef.current = trace;
    setVerdict({
      text: trace.supra ? "✓ Action potential fired" : "— Subthreshold: no spike",
      fired: trace.supra,
    });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progressRef.current = 1;
      draw();
      return;
    }
    const start = performance.now();
    const dur = 1100;
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / dur);
      progressRef.current = p;
      draw();
      if (p < 1) animRef.current = requestAnimationFrame(step);
    };
    animRef.current = requestAnimationFrame(step);
  }, [stim, draw]);

  // observe size (canvas lives inside a <details>, so it may start at 0 width)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => {
      if (canvas.clientWidth > 0) resize();
    });
    ro.observe(canvas);
    const id = window.setTimeout(resize, 60);
    return () => {
      ro.disconnect();
      window.clearTimeout(id);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [resize]);

  const onSlider = (value: number) => {
    setStim(value);
    const supra = value >= THRESHOLD_STIM;
    setVerdict({
      text: supra ? "Above threshold — will fire" : "Below threshold — will fizzle",
      fired: supra,
    });
  };

  return (
    <div className="sim">
      <div className="sim-canvas-wrap">
        <canvas ref={canvasRef} />
      </div>
      <div className="sim-controls">
        <button className="fire" type="button" onClick={fire}>
          ⚡ Stimulate
        </button>
        <div className="slider-group">
          <label>
            Stimulus strength <b>{stim} mV drive</b>
          </label>
          <input
            type="range"
            min={0}
            max={100}
            value={stim}
            onChange={(e) => onSlider(Number(e.target.value))}
            aria-label="Stimulus strength"
          />
        </div>
        <div className={"verdict " + (verdict.fired ? "fire" : "sub")}>
          {verdict.text}
        </div>
      </div>
    </div>
  );
}
