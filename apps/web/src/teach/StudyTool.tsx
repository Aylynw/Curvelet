import type { EvalSettings, SymbolicResolver } from '@math/engine';
import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import { bankState, downloadBank, onBank, openBankFile, resetBank, type BankResult } from '../learn/bank';
import type { Lang } from '../i18n';
import { Practice } from '../learn/Practice';
import type { IntegralAsk } from '../learn/StepsView';
import type { LearnStrings } from '../learn/strings';
import type { MathfieldElement } from '../math/mathlive';
import { generateProblems, toSheetProblem } from './fromPractice';
import type { TeachStrings } from './strings';
import { WorksheetView } from './WorksheetView';
import type { Worksheet } from './worksheet';

type View = 'practice' | 'worksheet';
const VIEW_KEY = 'curvelet.study.view';
function loadView(): View {
  try {
    return localStorage.getItem(VIEW_KEY) === 'worksheet' ? 'worksheet' : 'practice';
  } catch {
    return 'practice';
  }
}

/** Practice and the worksheet in one place: problems you try, and problems you print. */
export function StudyTool({
  sheet,
  setSheet,
  s,
  learn,
  lang,
  settings,
  resolver,
  onAnswer,
  askIntegral,
  keyboard,
  fieldRef,
  onFocusField,
  onNotice,
  calculatorLines,
  keypad,
}: {
  sheet: Worksheet;
  setSheet: (f: (w: Worksheet) => Worksheet) => void;
  s: TeachStrings;
  learn: LearnStrings;
  lang: Lang;
  settings: EvalSettings;
  resolver?: SymbolicResolver;
  onAnswer: (l: () => void) => () => void;
  askIntegral: IntegralAsk;
  keyboard: 'text' | 'none';
  fieldRef: (el: MathfieldElement | null) => void;
  onFocusField: () => void;
  onNotice: (text: string) => void;
  calculatorLines: () => string[];
  /** the on-screen keypad, under the practice problem; on a phone it is the only way to type the answer */
  keypad?: ReactNode;
}) {
  const [view, setViewState] = useState<View>(loadView);
  const dockRef = useRef<HTMLDivElement>(null);
  // on a phone the keypad covers the lower half of the screen: keep the answer field above it while typing
  const keepAboveKeypad = (target: EventTarget) => {
    if (!(target instanceof HTMLElement) || target.tagName !== 'MATH-FIELD') return;
    requestAnimationFrame(() => {
      const dock = dockRef.current;
      if (!dock || dock.offsetHeight === 0) return;
      target.style.scrollMarginBottom = `${dock.offsetHeight + 16}px`;
      target.scrollIntoView({ block: 'nearest' });
    });
  };
  const setView = (v: View) => {
    setViewState(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      // remembered for this visit
    }
  };

  return (
    <div className={`study study--${view}`} onFocus={(e) => keepAboveKeypad(e.target)}>
      <div className="study__bar">
        <div className="segmented" role="group" aria-label={s.study}>
          {(['practice', 'worksheet'] as View[]).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {v === 'practice' ? s.practice : s.worksheet}
              {v === 'worksheet' && sheet.problems.length > 0 && <span className="tab__count num">{sheet.problems.length}</span>}
            </button>
          ))}
        </div>
        <BankControl learn={learn} lang={lang} onNotice={onNotice} />
      </div>
      {view === 'practice' ? (
        <div className="study__practice">
          <Practice
            s={learn}
            lang={lang}
            settings={settings}
            keyboard={keyboard}
            fieldRef={fieldRef}
            onFocusField={onFocusField}
            askIntegral={askIntegral}
            onAnswer={onAnswer}
            onNotice={onNotice}
            onAddToSheet={(p) => setSheet((w) => ({ ...w, problems: [...w.problems, toSheetProblem(p, lang, learn)] }))}
            onMakeSheet={(level, topic) => {
              const made = generateProblems(level, topic, 10, lang, learn);
              setSheet((w) => ({ ...w, problems: [...w.problems, ...made] }));
              setView('worksheet');
              onNotice(learn.madeSheet(made.length));
            }}
          />
        </div>
      ) : (
        <WorksheetView
          sheet={sheet}
          onChange={(w) => setSheet(() => w)}
          s={s}
          learn={learn}
          lang={lang}
          settings={settings}
          resolver={resolver}
          onAnswer={onAnswer}
          calculatorLines={calculatorLines}
          onNotice={onNotice}
        />
      )}
      {view === 'practice' && keypad && <div className="keypad-dock" ref={dockRef}>{keypad}</div>}
    </div>
  );
}

/** the problem set in use, and where to get another */
function BankControl({ learn, lang, onNotice }: { learn: LearnStrings; lang: Lang; onNotice: (text: string) => void }) {
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  useEffect(() => onBank(redraw), []);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { bank, source } = bankState();
  const done = (r: BankResult) => {
    const text = r.added !== undefined ? learn.bankAdded(r.added, r.count, r.skipped) : learn.bankLoaded(r.count, r.skipped);
    onNotice(r.kept ? text : `${text}. ${learn.bankNotKept}`);
  };
  const mode = useRef<'replace' | 'add'>('replace');
  const pick = (m: 'replace' | 'add') => {
    mode.current = m;
    fileRef.current?.click();
  };

  const download = async () => {
    setBusy(true);
    try {
      done(await downloadBank());
    } catch {
      onNotice(learn.bankFailed);
    } finally {
      setBusy(false);
    }
  };
  const open = async (file: File | undefined) => {
    if (!file) return;
    try {
      done(await openBankFile(file, mode.current));
    } catch {
      onNotice(learn.bankBadFile);
    }
  };

  return (
    <div className="study__bank" role="group" aria-label={bank.title[lang]}>
      <span className="study__bank-name" title={learn.bankHint}>
        {bank.title[lang]} <span className="num">{learn.bankCount(bank.problems.length)}</span>
      </span>
      <button type="button" className="btn btn--small btn--quiet" onClick={download} disabled={busy}>
        {busy ? learn.bankLoading : learn.bankDownload}
      </button>
      <button type="button" className="btn btn--small btn--quiet" onClick={() => pick('replace')}>
        {learn.bankFile}
      </button>
      <button type="button" className="btn btn--small btn--quiet" title={learn.bankAddHint} onClick={() => pick('add')}>
        {learn.bankAdd}
      </button>
      {source !== 'bundled' && (
        <button type="button" className="btn btn--small btn--quiet" onClick={async () => done(await resetBank())}>
          {learn.bankReset}
        </button>
      )}
      <input
        ref={fileRef}
        type="file"
        accept=".json,.zip,application/json,application/zip"
        hidden
        onChange={(e) => {
          void open(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
