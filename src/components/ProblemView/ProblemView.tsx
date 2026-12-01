import type { ProblemViewProps } from './ProblemView.types'


const show = (v: unknown) => JSON.stringify(v)

export function ProblemView({ problem, solvedOn }: ProblemViewProps) {
  const examples = problem.tests.slice(0, 2)
  return (
    <article className="dl-problem">
      <header className="dl-problem__head">
        <h2 className="dl-problem__title">{problem.title}</h2>
        <p className="dl-problem__meta">
          <span className={`dl-badge dl-diff dl-diff--${problem.difficulty}`}>{problem.difficulty}</span>
          {problem.tags.map((t) => (
            <span key={t} className="dl-badge">
              {t}
            </span>
          ))}
          {solvedOn && <span className="dl-solved">✓ {solvedOn} 해결</span>}
        </p>
      </header>
      {problem.description.split('\n\n').map((para) => (
        <p key={para} className="dl-problem__para">
          {para}
        </p>
      ))}
      <h3 className="dl-problem__sub">예제</h3>
      {examples.map((t, i) => (
        <pre key={i} className="dl-problem__example">
          <code>
            {problem.fnName}({t.args.map(show).join(', ')}){'\n'}→ {show(t.expected)}
          </code>
        </pre>
      ))}
      {problem.constraints && (
        <>
          <h3 className="dl-problem__sub">도전</h3>
          <ul className="dl-problem__list">
            {problem.constraints.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </>
      )}
      {problem.compare === 'unordered' && <p className="dl-muted">결과 배열의 순서는 채점하지 않아요.</p>}
      {problem.compare === 'groups' && <p className="dl-muted">묶음의 순서와 묶음 안의 순서는 채점하지 않아요.</p>}
    </article>
  )
}
