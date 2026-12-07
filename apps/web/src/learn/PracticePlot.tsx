import { explainGraph } from '@math/steps';
import { useMemo } from 'react';
import type { Range } from '../graph/fit';

const W = 320;
const H = 240;
const STEPS = 320;

/**
 * y = f(x) in `view`, at a fixed 4:3 shape: x and y have their own scales,
 * so a cubic whose turns are at y = ±50 still shows them. The axes, the
 * curve, and dots at the local maxima and minima.
 */
export function PracticePlot({ fn, view, label }: { fn: (x: number) => number; view: Range; label: string }) {
  const { path, turns, axes } = useMemo(() => {
    const { xmin, xmax, ymin, ymax } = view;
    const px = (x: number) => ((x - xmin) / (xmax - xmin)) * W;
    const py = (y: number) => H - ((y - ymin) / (ymax - ymin)) * H;
    // the curve, broken where it leaves the view by far or is undefined
    let d = '';
    let pen = false;
    for (let k = 0; k <= STEPS; k++) {
      const x = xmin + ((xmax - xmin) * k) / STEPS;
      const y = fn(x);
      const inReach = Number.isFinite(y) && y > ymin - (ymax - ymin) && y < ymax + (ymax - ymin);
      if (!inReach) {
        pen = false;
        continue;
      }
      d += `${pen ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`;
      pen = true;
    }
    const e = explainGraph(fn);
    const inView = (p: { x: { value: number }; y: { value: number } }) => p.x.value >= xmin && p.x.value <= xmax && p.y.value >= ymin && p.y.value <= ymax;
    const turns = [...e.maxima, ...e.minima].filter(inView).map((p) => ({ x: px(p.x.value), y: py(p.y.value) }));
    const axes = { x: ymin <= 0 && ymax >= 0 ? py(0) : null, y: xmin <= 0 && xmax >= 0 ? px(0) : null };
    return { path: d, turns, axes };
  }, [fn, view]);

  return (
    <svg className="practice-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id="practice-plot-clip">
          <rect width={W} height={H} />
        </clipPath>
      </defs>
      {axes.x !== null && <line className="practice-plot__axis" x1={0} x2={W} y1={axes.x} y2={axes.x} />}
      {axes.y !== null && <line className="practice-plot__axis" x1={axes.y} x2={axes.y} y1={0} y2={H} />}
      <path className="practice-plot__curve" d={path} clipPath="url(#practice-plot-clip)" />
      {turns.map((t, k) => (
        <circle key={k} className="practice-plot__turn" cx={t.x} cy={t.y} r={4} />
      ))}
    </svg>
  );
}
