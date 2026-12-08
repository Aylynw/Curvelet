import type { EvalSettings } from '@math/engine';
import { explainGraph } from '@math/steps';
import { useId, useMemo, useState } from 'react';
import type { Range } from '../graph/fit';
import { Explain } from './Explain';
import { slideTo, type CurveGraph, type DistributionGraph, type SequenceGraph } from './problemGraph';
import { Rich } from './StepsView';
import type { LearnStrings } from './strings';

const W = 320;
const H = 240;
const STEPS = 320;
const NONE: never[] = [];

/**
 * y = f(x) in `view`, at a fixed 4:3 shape: x and y have their own scales,
 * so a cubic whose turns are at y = ±50 still shows them. The axes, the
 * curve, and dots at the local maxima and minima.
 */
export function PracticePlot({
  fn,
  view,
  label,
  others = NONE,
  marks = NONE,
}: {
  fn: (x: number) => number;
  view: Range;
  label: string;
  /** more curves, drawn quieter: the line y = -k a k problem meets the curve with */
  others?: ((x: number) => number)[];
  /** points to ring: the meeting points or turns a k problem counts */
  marks?: { x: number; y: number }[];
}) {
  const clipId = `practice-plot-clip-${useId().replace(/:/g, '')}`;
  const { path, otherPaths, turns, rings, axes } = useMemo(() => {
    const { xmin, xmax, ymin, ymax } = view;
    const px = (x: number) => ((x - xmin) / (xmax - xmin)) * W;
    const py = (y: number) => H - ((y - ymin) / (ymax - ymin)) * H;
    // a curve, broken where it leaves the view by far or is undefined
    const trace = (f: (x: number) => number) => {
      let d = '';
      let pen = false;
      for (let k = 0; k <= STEPS; k++) {
        const x = xmin + ((xmax - xmin) * k) / STEPS;
        const y = f(x);
        const inReach = Number.isFinite(y) && y > ymin - (ymax - ymin) && y < ymax + (ymax - ymin);
        if (!inReach) {
          pen = false;
          continue;
        }
        d += `${pen ? 'L' : 'M'}${px(x).toFixed(1)} ${py(y).toFixed(1)}`;
        pen = true;
      }
      return d;
    };
    const e = explainGraph(fn);
    const inView = (p: { x: { value: number }; y: { value: number } }) => p.x.value >= xmin && p.x.value <= xmax && p.y.value >= ymin && p.y.value <= ymax;
    const turns = [...e.maxima, ...e.minima].filter(inView).map((p) => ({ x: px(p.x.value), y: py(p.y.value) }));
    const rings = marks.map((p) => ({ x: px(p.x), y: py(p.y) }));
    const axes = { x: ymin <= 0 && ymax >= 0 ? py(0) : null, y: xmin <= 0 && xmax >= 0 ? px(0) : null };
    return { path: trace(fn), otherPaths: others.map(trace), turns, rings, axes };
  }, [fn, view, others, marks]);

  return (
    <svg className="practice-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      <defs>
        <clipPath id={clipId}>
          <rect width={W} height={H} />
        </clipPath>
      </defs>
      {axes.x !== null && <line className="practice-plot__axis" x1={0} x2={W} y1={axes.x} y2={axes.x} />}
      {axes.y !== null && <line className="practice-plot__axis" x1={axes.y} x2={axes.y} y1={0} y2={H} />}
      {otherPaths.map((d, k) => (
        <path key={k} className="practice-plot__curve practice-plot__curve--other" d={d} clipPath={`url(#${clipId})`} />
      ))}
      <path className="practice-plot__curve" d={path} clipPath={`url(#${clipId})`} />
      {turns.map((t, k) => (
        <circle key={k} className="practice-plot__turn" cx={t.x} cy={t.y} r={4} />
      ))}
      {rings.map((t, k) => (
        <circle key={`m${k}`} className="practice-plot__mark" cx={t.x} cy={t.y} r={6} />
      ))}
    </svg>
  );
}

/**
 * A k problem's graph: the constant on a slider that starts at a value meeting
 * the problem's condition, and a count of the meeting points or turns that is
 * marked each time it changes.
 */
export function SlidingPlot({ graph, settings, s }: { graph: CurveGraph; settings: EvalSettings; s: LearnStrings }) {
  const plot = graph.plot!;
  const slider = plot.slider!;
  const watch = plot.watch ?? 'intersections';
  const [value, setValue] = useState(slider.value);
  // the curves at this value: the problem's function, and the rest (the line y = -k)
  const { at, fn, others } = useMemo(() => {
    const at = slideTo(graph, value, settings);
    const fns = at?.fns ?? [graph.fn];
    return { at, fn: fns[0]!, others: fns.slice(1) };
  }, [graph, value, settings]);
  const id = useId();
  return (
    <>
      <PracticePlot fn={fn} others={others} marks={at?.points} view={graph.view} label={s.figureLabel} />
      <div className="practice-plot__slider slider-row">
        <label className="practice-plot__name num" htmlFor={id}>
          {slider.name} = <output htmlFor={id}>{value}</output>
        </label>
        <span className="slider__bound num" aria-hidden="true">{slider.min}</span>
        <input
          id={id}
          className="slider"
          type="range"
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={value}
          aria-label={s.plotSlider(slider.name)}
          onChange={(e) => setValue(Number(e.target.value))}
        />
        <span className="slider__bound num" aria-hidden="true">{slider.max}</span>
      </div>
      {at && (
        <p className="practice-plot__count" aria-live="polite">
          {/* a new key each time the count changes, so the mark plays again */}
          <span key={at.count} className="practice-plot__badge">
            {s.plotCount[watch](at.count)}
          </span>
        </p>
      )}
      <p className="practice__graph-note">{s.plotNote[watch](slider.name)}</p>
      {/* what the function does at the slider's value */}
      <Explain fn={fn} s={s} />
    </>
  );
}

/** a probability or a term written exactly when it is a fraction with a small denominator: 5/16, 31/32 */
function exact(v: number): string {
  for (let d = 1; d <= 4096; d++) {
    const n = Math.round(v * d);
    if (Math.abs(n / d - v) < 1e-9 * Math.max(1, Math.abs(v))) return d === 1 ? String(n) : `${n}/${d}`;
  }
  return String(Number(v.toPrecision(6)));
}

/** view → the plot's box: x and y scales, and where the axes cross */
function frame(view: Range) {
  const { xmin, xmax, ymin, ymax } = view;
  const px = (x: number) => ((x - xmin) / (xmax - xmin)) * W;
  const py = (y: number) => H - ((y - ymin) / (ymax - ymin)) * H;
  const axes = { x: ymin <= 0 && ymax >= 0 ? py(0) : null, y: xmin <= 0 && xmax >= 0 ? px(0) : null };
  return { px, py, axes };
}

/** the axes, and labels under the x-axis at `ticks` (screen x, text) */
function Axes({ axes, ticks = [], yAxis = true }: { axes: { x: number | null; y: number | null }; ticks?: { at: number; text: string }[]; yAxis?: boolean }) {
  return (
    <>
      {axes.x !== null && <line className="practice-plot__axis" x1={0} x2={W} y1={axes.x} y2={axes.x} />}
      {yAxis && axes.y !== null && <line className="practice-plot__axis" x1={axes.y} x2={axes.y} y1={0} y2={H} />}
      {axes.x !== null &&
        ticks.map((t) => (
          <text key={t.text} className="practice-plot__tick" x={t.at} y={Math.min(axes.x! + 14, H - 3)} textAnchor="middle">
            {t.text}
          </text>
        ))}
    </>
  );
}

/** whole numbers from..to to label, every one when few and every 5th (and the first) when many */
function wholeTicks(from: number, to: number, px: (x: number) => number) {
  const every = to - from > 12 ? 5 : 1;
  const out: { at: number; text: string }[] = [];
  for (let x = from; x <= to; x++) if (x === from || x % every === 0) out.push({ at: px(x), text: String(x) });
  return out;
}

/** A sequence problem's terms (or a series' partial sums) as dots. */
export function SequencePlot({ graph, s }: { graph: SequenceGraph; s: LearnStrings }) {
  const { px, py, axes } = useMemo(() => frame(graph.view), [graph.view]);
  return (
    <>
      <svg className="practice-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.figureLabel} preserveAspectRatio="xMidYMid meet">
        <Axes axes={axes} ticks={wholeTicks(graph.dots[0]!.x, graph.dots[graph.dots.length - 1]!.x, px)} />
        {graph.dots.map((d) => (
          <circle key={d.x} className="practice-plot__dot" cx={px(d.x)} cy={py(d.y)} r={3.5}>
            <title>{s.dotLabel(graph.name, d.x, exact(d.y))}</title>
          </circle>
        ))}
      </svg>
      <p className="practice__graph-note">
        <Rich text={s.sequenceNote[graph.name]} />
      </p>
    </>
  );
}

/** A probability problem's distribution: bars or the density, with the event the answer is about shaded. */
export function DistributionPlot({ graph, s }: { graph: DistributionGraph; s: LearnStrings }) {
  const { px, py, axes } = useMemo(() => frame(graph.view), [graph.view]);
  const d = graph.distribution;
  const inShade = (x: number) => !!d.shade && x >= d.shade[0] && x <= d.shade[1];
  // the density, and the region under it over the shaded stretch
  const curve = useMemo(() => {
    if (!graph.density) return null;
    const { xmin, xmax } = graph.view;
    const at = (k: number, a: number, b: number) => a + ((b - a) * k) / STEPS;
    let line = '';
    for (let k = 0; k <= STEPS; k++) line += `${k ? 'L' : 'M'}${px(at(k, xmin, xmax)).toFixed(1)} ${py(graph.density(at(k, xmin, xmax))).toFixed(1)}`;
    let area = '';
    if (d.shade) {
      const [a, b] = [Math.max(d.shade[0], xmin), Math.min(d.shade[1], xmax)];
      area = `M${px(a).toFixed(1)} ${py(0).toFixed(1)}`;
      for (let k = 0; k <= STEPS; k++) area += `L${px(at(k, a, b)).toFixed(1)} ${py(graph.density(at(k, a, b))).toFixed(1)}`;
      area += `L${px(b).toFixed(1)} ${py(0).toFixed(1)}Z`;
    }
    return { line, area };
  }, [graph, d, px, py]);
  const half = (px(1) - px(0)) * 0.35;
  return (
    <>
      <svg className="practice-plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={s.figureLabel} preserveAspectRatio="xMidYMid meet">
        {graph.bars?.map((b) => (
          <rect key={b.x} className={`practice-plot__bar${inShade(b.x) ? ' practice-plot__bar--shaded' : ''}`} x={px(b.x) - half} width={half * 2} y={py(b.p)} height={Math.max(0, py(0) - py(b.p))}>
            <title>{`P(X = ${b.x}) = ${exact(b.p)}`}</title>
          </rect>
        ))}
        {curve?.area && <path className="practice-plot__area" d={curve.area} />}
        {curve && <path className="practice-plot__curve" d={curve.line} />}
        {/* bars stand on the axis with their value under them; the y-axis would cut through the bar at 0 */}
        <Axes axes={axes} yAxis={!graph.bars} ticks={d.kind === 'binom' ? wholeTicks(0, d.n, px) : []} />
      </svg>
      <p className="practice__graph-note">
        <Rich text={d.kind === 'binom' ? s.distributionNote.binom(d.n, exact(d.p)) : s.distributionNote.normal(exact(d.mean), exact(d.sd))} />
        {graph.shaded !== undefined && (
          <>
            {' '}
            <Rich text={s.shadedNote(exact(graph.shaded))} />
          </>
        )}
      </p>
    </>
  );
}
