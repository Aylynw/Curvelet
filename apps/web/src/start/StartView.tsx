import type { Lang } from '../i18n';

const STRINGS = {
  en: {
    title: 'How do you want to start?',
    practice: 'Practice problems',
    practiceText: 'Pick a subject and a unit, then solve problems whose numbers change each time. Any equal form of the answer counts.',
    graph: 'Graphing calculator',
    graphText: 'Type an expression to draw its graph and work out exact values.',
    note: 'You can switch any time with the tabs at the top.',
  },
  ko: {
    title: '무엇부터 할까요?',
    practice: '문제 풀기',
    practiceText: '과목과 단원을 고르면 풀 때마다 숫자가 바뀌는 문제가 나옵니다. 답은 어떤 꼴로 써도 값이 같으면 맞습니다.',
    graph: '그래프 계산기',
    graphText: '식을 쓰면 그래프를 그리고 정확한 값을 계산합니다.',
    note: '위쪽 탭에서 언제든 바꿀 수 있습니다.',
  },
} satisfies Record<Lang, Record<string, string>>;

/**
 * The first screen on a first visit: practice or the graphing calculator.
 * Shown once; the choice is remembered as the open tool.
 */
export function StartView({ lang, onPick }: { lang: Lang; onPick: (to: 'practice' | 'graph') => void }) {
  const s = STRINGS[lang];
  return (
    <main className="workspace workspace--start">
      <section className="start" aria-labelledby="start-title">
        <h2 id="start-title" className="start__title">
          {s.title}
        </h2>
        <div className="start__choices">
          <button type="button" className="start__choice start__choice--main" onClick={() => onPick('practice')}>
            <span className="start__choice-name">{s.practice}</span>
            <span className="start__choice-text">{s.practiceText}</span>
          </button>
          <button type="button" className="start__choice" onClick={() => onPick('graph')}>
            <span className="start__choice-name">{s.graph}</span>
            <span className="start__choice-text">{s.graphText}</span>
          </button>
        </div>
        <p className="start__note">{s.note}</p>
      </section>
    </main>
  );
}
