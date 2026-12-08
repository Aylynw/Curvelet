import type { EvalSettings, Node } from '@math/engine';
import { printNode } from '@math/engine';
import { checkAnswer, freshProblem, hintCount, LEVEL_TEMPLATES, levelTopics, lineLinks, makeProblem, problemKey, retryTemplate, TEMPLATES, type Level, type Problem, type Topic, type Verdict } from '@math/steps';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Lang } from '../i18n';
import { FigureView, RichText } from '../teach/FigureView';
import { sheetFigure } from '../teach/figureFrom';
import { Explain } from './Explain';
import { DistributionPlot, PracticePlot, SequencePlot, SlidingPlot } from './PracticePlot';
import { linesGraph, problemGraph } from './problemGraph';
import { latexToText } from '../math/latex';
import { MathInput } from '../components/MathInput';
import { LatexText, MathText } from '../components/MathText';
import { textToLatex } from '../math/latex';
import type { MathfieldElement } from '../math/mathlive';
import { saveBlob } from '../files/save';
import { mergeProgress, nextMissed, onProgress, progress, progressFile, readProgressFile, record, setProgress, unitKey, type Event } from './progress';
import { markSeen, recentOf } from './recent';
import { sourceText } from './source';
import { linkCall, StepsView, type IntegralAsk } from './StepsView';
import type { LearnStrings } from './strings';

const LEVELS: Level[] = ['basic', 'advanced', 'exam'];
const PREF = 'curvelet.practice.v1';
/** a problem the student hasn't seen lately, remembered as seen */
function newProblem(topic: Topic, level: Level): Problem {
  const p = freshProblem(topic, level, recentOf(level, topic));
  markSeen(level, topic, problemKey(p));
  return p;
}

function loadPref(): { level: Level; topic: Topic } {
  try {
    const v = JSON.parse(localStorage.getItem(PREF) ?? 'null');
    if (v && LEVELS.includes(v.level) && levelTopics(v.level).includes(v.topic)) return v;
  } catch {
    // the first visit
  }
  return { level: 'basic', topic: 'derivative' };
}

/** The problem as it is written in a book: d/dx(…), ∫ … dx, or the equation. */
export function questionTex(p: Problem): string {
  const f = (n: Node) => textToLatex(printNode(n), { display: true });
  if (p.topic === 'derivative') return `\\frac{d}{dx}\\left(${f(p.target[0]!)}\\right)`;
  if (p.topic === 'integral') return `\\int ${f(p.target[0]!)}\\,dx`;
  return `${f(p.target[0]!)}=${f(p.target[1]!)}`;
}

/**
 * Practice: a problem with new numbers each time, an answer typed as math,
 * checked by value (any equal form is right), then the answer and the steps.
 */
export function Practice({
  s,
  lang,
  onAddToSheet,
  onMakeSheet,
  settings,
  keyboard,
  fieldRef,
  onFocusField,
  askIntegral,
  onAnswer,
  onNotice,
}: {
  s: LearnStrings;
  lang: Lang;
  /** put this problem on the worksheet */
  onAddToSheet: (p: Problem) => void;
  /** fill the worksheet with problems like this one */
  onMakeSheet: (level: Level, topic: Topic) => void;
  settings: EvalSettings;
  keyboard: 'text' | 'none';
  /** the answer field, so the on-screen keypad can type into it */
  fieldRef: (el: MathfieldElement | null) => void;
  onFocusField: () => void;
  askIntegral: IntegralAsk;
  onAnswer: (listener: () => void) => () => void;
  onNotice: (text: string) => void;
}) {
  const [{ level, topic }, setPref] = useState(loadPref);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onProgress(redraw), []);
  /** what this problem has put in the record so far, so each counts once */
  const told = useRef<{ tried: boolean; right: boolean; missed: boolean; retry: boolean; retryOf: string | null; checked: boolean; diagnosed: boolean; diagnosedTold: boolean }>({ tried: false, right: false, missed: false, retry: false, retryOf: null, checked: false, diagnosed: false, diagnosedTold: false });
  /** a retried problem is fixed under the name it was missed by, even when the retry was another problem of its kind */
  const tell = (e: Event) => setProgress(record(progress(), level, topic, e === 'fixed' ? (told.current.retryOf ?? problem.template) : problem.template, e));
  const fileRef = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState<Problem>(() => newProblem(topic, level));
  const exam = problem.value !== undefined;
  const [input, setInput] = useState('');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [steps, setSteps] = useState(false);
  /** lines of the working opened one at a time */
  const [hints, setHints] = useState(0);
  const [graphOpen, setGraphOpen] = useState(false);
  const [score, setScore] = useState({ right: 0, tried: 0, counted: false, solved: false });
  const field = useRef<MathfieldElement | null>(null);
  const [added, setAdded] = useState<number | null>(null);
  const [checks, setChecks] = useState(0);

  const fresh = (t: Topic, l: Level = level) => {
    setPref({ level: l, topic: t });
    try {
      localStorage.setItem(PREF, JSON.stringify({ level: l, topic: t }));
    } catch {
      // kept for this visit
    }
    setProblem(newProblem(t, l));
    told.current = { tried: false, right: false, missed: false, retry: false, retryOf: null, checked: false, diagnosed: false, diagnosedTold: false };
    setInput('');
    setVerdict(null);
    setRevealed(false);
    setSteps(false);
    setHints(0);
    setGraphOpen(false);
    setScore((sc) => ({ ...sc, counted: false, solved: false }));
  };

  const graph = useMemo(() => problemGraph(problem, settings), [problem, settings]);
  /** after a wrong answer or a look at the answer: the function's graph and what it does */
  const offerGraph = !!graph && (revealed || (verdict?.correct === false && verdict.reason !== 'empty'));

  const exists = (t: string) => t in TEMPLATES && (LEVEL_TEMPLATES[level][topic] ?? []).includes(t);
  const missedKind = nextMissed(progress(), level, topic, exists);
  const unit = progress()[unitKey(level, topic)];
  /** a kind of problem missed before, with new numbers (a set's problem comes as a problem like it, or as it was if none is named) */
  const retryOf = missedKind ? retryTemplate(missedKind) : null;
  const retryMissed = () => {
    if (!missedKind) return;
    const p = makeProblem(retryOf ?? missedKind, Math.floor(Math.random() * 2 ** 31));
    markSeen(level, topic, problemKey(p));
    setProblem(p);
    told.current = { tried: false, right: false, missed: false, retry: true, retryOf: missedKind, checked: false, diagnosed: false, diagnosedTold: false };
    setInput('');
    setVerdict(null);
    setRevealed(false);
    setSteps(false);
    setHints(0);
    setGraphOpen(false);
    setScore((sc) => ({ ...sc, counted: false, solved: false }));
  };

  const saveRecord = async () => {
    const r = await saveBlob(new Blob([progressFile(progress())], { type: 'application/json' }), 'curvelet-기록.json');
    if (r === 'failed') onNotice(s.recordSaveFailed);
  };
  const openRecord = async (file: File | undefined) => {
    if (!file) return;
    const from = readProgressFile(await file.text());
    if (!from) return onNotice(s.recordBadFile);
    const kept = setProgress(mergeProgress(progress(), from));
    onNotice(kept ? s.recordLoaded : `${s.recordLoaded}. ${s.recordNotKept}`);
  };

  const check = () => {
    // read the field itself: its last input event can arrive after Enter
    const text = field.current ? latexToText(field.current.getValue('latex-unstyled')) : input;
    if (text !== input) setInput(text);
    const v = checkAnswer(problem, text);
    setVerdict(v);
    setChecks((n) => n + 1);
    if (v.correct === false && v.reason === 'empty') return;
    const t = told.current;
    if (!t.tried) tell('tried');
    const hinted = v.correct && !revealed && hints > 0;
    if (v.correct && !revealed && !t.right) tell(hinted ? 'hinted' : 'right');
    if (v.correct && !revealed && t.diagnosed && !t.diagnosedTold) tell('diagnosed-fixed');
    if (v.correct && t.retry && !t.checked) tell('fixed');
    if (!v.correct && !t.missed) tell('missed');
    told.current = {
      ...t,
      tried: true,
      checked: true,
      right: t.right || (v.correct && !revealed),
      missed: t.missed || !v.correct,
      diagnosed: t.diagnosed || (!v.correct && !!v.mistake),
      diagnosedTold: t.diagnosedTold || (v.correct && t.diagnosed),
    };
    setScore((sc) => ({
      right: sc.right + (v.correct && !sc.solved && !revealed && hints === 0 ? 1 : 0),
      tried: sc.tried + (sc.counted ? 0 : 1),
      counted: true,
      solved: sc.solved || v.correct,
    }));
  };

  const hintTotal = useMemo(() => hintCount(problem, lang), [problem, lang]);

  const call =
    problem.topic === 'derivative'
      ? { op: 'diff', args: [problem.target[0]!, { type: 'ident', name: 'x' } as Node] }
      : problem.topic === 'integral'
        ? { op: 'integrate', args: [problem.target[0]!, { type: 'ident', name: 'x' } as Node] }
        : { op: 'solve', args: [{ type: 'rel', op: '=', left: problem.target[0]!, right: problem.target[1]! } as Node, { type: 'ident', name: 'x' } as Node] };

  return (
    <div className="practice">
      <div className="practice__choose">
        <div className="segmented" role="group" aria-label={s.level}>
          {LEVELS.map((l) => (
            <button key={l} type="button" aria-pressed={level === l} onClick={() => fresh(levelTopics(l).includes(topic) ? topic : levelTopics(l)[0]!, l)}>
              {s.levels[l]}
            </button>
          ))}
        </div>
        <div className="segmented" role="group" aria-label={s.topic}>
          {levelTopics(level).map((t) => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => fresh(t)}>
              {s.topics[t]}
            </button>
          ))}
        </div>
      </div>

      {(topic === 'calc2' || topic === 'geometry') && <p className="practice__scope">{s.outOfScope}</p>}

      <div className="practice__record">
        <span>
          {unit && unit.tried > 0 ? s.unitRecord(unit.right, unit.tried) : s.unitRecordNone}
          {unit?.hinted ? ` · ${s.hintsUsed(unit.hinted)}` : ''}
        </span>
        {missedKind && (
          <span className="practice__retry">
            <button type="button" className="btn btn--small" onClick={retryMissed}>
              {s.retryMissed(unit!.missed.filter(exists).length)}
            </button>
            {!retryOf && <span className="practice__same"> {s.sameProblem}</span>}
          </span>
        )}
      </div>

      <section className="practice__card" aria-labelledby="practice-task">
        <h3 id="practice-task" className="practice__task">
          {s.task[problem.topic]}
          {exam && problem.points ? <span className="practice__points"> {lang === 'ko' ? `[${problem.points}점]` : `(${problem.points} points)`}</span> : null}
          {problem.source && <span className="practice__source"> {sourceText(problem.source, lang)}</span>}
        </h3>
        {exam ? (
          <div className="practice__prompt" key={`p${problem.seed}`}>
            <RichText text={problem.prompt![lang]} />
          </div>
        ) : (
          null
        )}
        {exam && problem.figure && (
          <div className="practice__figure" key={`f${problem.template}${problem.seed}`}>
            <FigureView
              figure={sheetFigure(problem.figure)}
              width={Math.min(460, (typeof window === 'undefined' ? 460 : window.innerWidth) - 72) / 0.8}
              settings={settings}
              version={0}
              label={s.figureLabel}
            />
          </div>
        )}
        {exam ? null : (
          <p className="practice__question" key={`q${problem.seed}`}>
            <LatexText latex={questionTex(problem)} label={problem.question} />
          </p>
        )}

        <span className="practice__label" aria-hidden="true">
          {s.yourAnswer}
        </span>
        <div className="practice__field">
          <MathInput
            key={`${problem.template}-${problem.seed}`}
            value={input}
            onChange={(v) => {
              if (v === input) return;
              setInput(v);
              setVerdict(null);
            }}
            label={`${s.yourAnswer}: ${s.task[problem.topic]}`}
            describedBy="practice-answer-hint"
            invalid={verdict?.correct === false && verdict.reason !== 'empty'}
            keyboard={keyboard}
            fieldRef={(el) => {
              field.current = el;
              fieldRef(el);
            }}
            onFocus={onFocusField}
            onEnter={() => {
              check();
              // with the on-screen keypad, close it so the verdict and what follows show
              if (keyboard === 'none') field.current?.blur();
            }}
            onBackspaceEmpty={() => {}}
            onMoveOut={() => {}}
          />
        </div>
        <p id="practice-answer-hint" className="practice__hint">
          {s.answerHint[problem.topic]}
        </p>

        <div className="practice__actions">
          <button type="button" className="btn btn--primary" onClick={check}>
            {s.check}
          </button>
          <button type="button" className="btn" aria-expanded={steps} onClick={() => setSteps((v) => !v)}>
            {steps ? s.hideSteps : s.showSteps}
          </button>
          {hintTotal > 0 && !steps && (
            <button
              type="button"
              className="btn"
              aria-disabled={hints >= hintTotal ? true : undefined}
              onClick={() => hints < hintTotal && setHints((n) => Math.min(n + 1, hintTotal))}
            >
              {s.nextHint}
            </button>
          )}
          <button type="button" className="btn" aria-expanded={revealed} onClick={() => {
              setRevealed(true);
              // looking before solving counts as missed
              if (!score.solved && !told.current.missed) {
                tell('missed');
                told.current = { ...told.current, missed: true };
              }
            }}>
            {s.reveal}
          </button>
          <button type="button" className="btn btn--quiet practice__next" onClick={() => fresh(topic)}>
            {s.next}
          </button>
        </div>

        <p className="practice__verdict" role="status" data-correct={verdict ? String(verdict.correct) : undefined}>
          {verdict && (
            <span key={checks} className="practice__verdict-text">
              {verdict.correct ? s.correct : s.verdict[verdict.reason]}
            </span>
          )}
          {verdict && !verdict.correct && verdict.mistake && (
            <span key={`m${checks}`} className="practice__mistake">
              {s.mistake[verdict.mistake]}
            </span>
          )}
        </p>

        {offerGraph && (
          <div className="practice__graph">
            <button type="button" className="btn btn--small" aria-expanded={graphOpen} onClick={() => setGraphOpen((v) => !v)}>
              {graphOpen ? s.hideGraph : s.showGraph}
            </button>
            {graphOpen && (
              <>
                {graph!.kind === 'sequence' ? (
                  <SequencePlot graph={graph!} s={s} />
                ) : graph!.kind === 'distribution' ? (
                  <DistributionPlot graph={graph!} s={s} />
                ) : graph!.plot?.slider ? (
                  <SlidingPlot graph={graph!} settings={settings} s={s} />
                ) : (
                  <>
                    <PracticePlot fn={graph!.fn} view={graph!.view} label={s.figureLabel} />
                    <p className="practice__graph-note">{s.graphNote[problem.topic === 'equation' ? 'equation' : 'function']}</p>
                    <Explain fn={graph!.fn} s={s} />
                  </>
                )}
              </>
            )}
          </div>
        )}

        {revealed && (
          <p className="practice__answer">
            {s.answerIs} <MathText text={problem.answer.replace(/ \+ C$/, '')} />
            {problem.topic === 'integral' && ' + C'}
          </p>
        )}
        <div aria-live="polite">
        {(steps || hints > 0) &&
          (exam ? (
            <section className="practice__solution" aria-label={s.solutionTitle}>
              <h4 className="practice__solution-title">{s.solutionTitle}</h4>
              <ol>
                {(steps ? problem.solution![lang] : problem.solution![lang].slice(0, hints)).map((line, k) => (
                  <SolutionLine key={`${problem.template}-${problem.seed}-${lang}-${k}`} line={line} s={s} settings={settings} askIntegral={askIntegral} onAnswer={onAnswer} />
                ))}
              </ol>
            </section>
          ) : (
            <StepsView call={call} settings={settings} s={s} askIntegral={askIntegral} onAnswer={onAnswer} maxSteps={steps ? undefined : hints} />
          ))}
        </div>

        <div className="practice__sheet">
          <button
            type="button"
            className="btn btn--small btn--quiet"
            onClick={() => {
              onAddToSheet(problem);
              setAdded(problem.seed);
            }}
            disabled={added === problem.seed}
          >
            {added === problem.seed ? s.addedToSheet : s.addToSheet}
          </button>
          <button type="button" className="btn btn--small btn--quiet" onClick={() => onMakeSheet(level, topic)}>
            {s.makeSheet}
          </button>
        </div>
      </section>

      {score.tried > 0 && <p className="practice__score">{s.score(score.right, score.tried)}</p>}
      <div className="practice__files">
        <span className="practice__files-hint">{s.recordHint}</span>
        <button type="button" className="btn btn--small btn--quiet" onClick={saveRecord}>
          {s.recordSave}
        </button>
        <button type="button" className="btn btn--small btn--quiet" onClick={() => fileRef.current?.click()}>
          {s.recordOpen}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          hidden
          onChange={(e) => {
            void openRecord(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
    </div>
  );
}

/**
 * One line of a written solution. Its marks (none shown) become buttons:
 * the steps of the derivative or equation the line uses, or its graph,
 * opened under the line.
 */
function SolutionLine({
  line,
  s,
  settings,
  askIntegral,
  onAnswer,
}: {
  line: string;
  s: LearnStrings;
  settings: EvalSettings;
  askIntegral: IntegralAsk;
  onAnswer: (listener: () => void) => () => void;
}) {
  const { text, links } = useMemo(() => lineLinks(line), [line]);
  const [open, setOpen] = useState<number | null>(null);
  const link = open === null ? null : links[open]!;
  const graph = useMemo(() => (link?.kind === 'graph' ? linesGraph(link.lines, settings) : null), [link, settings]);
  return (
    <li>
      <RichText text={text} />
      {links.length > 0 && (
        <span className="practice__line-links">
          {links.map((l, k) => (
            <button key={k} type="button" className="btn btn--small btn--quiet" aria-expanded={open === k} onClick={() => setOpen(open === k ? null : k)}>
              {l.kind === 'graph' ? (open === k ? s.hideGraph : s.showGraph) : open === k ? s.hideLineSteps : s.lineSteps}
            </button>
          ))}
        </span>
      )}
      {link && link.kind !== 'graph' && <StepsView call={linkCall(link)} settings={settings} s={s} askIntegral={askIntegral} onAnswer={onAnswer} />}
      {link?.kind === 'graph' && graph && (
        <div className="practice__line-graph">
          <PracticePlot fn={graph.fn} others={graph.others} view={graph.view} label={s.figureLabel} />
        </div>
      )}
    </li>
  );
}
