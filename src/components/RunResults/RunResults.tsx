import type { RunResultsProps } from './RunResults.types'


const show = (v: unknown) => (v === undefined ? 'undefined' : JSON.stringify(v))

export function RunResults({ result, total }: RunResultsProps) {
  if (result.compileError) {
    return (
      <section className="dl-results" aria-live="polite">
        <p className="dl-results__summary dl-results__summary--fail">문법 오류</p>
        <pre className="dl-results__error">{result.compileError}</pre>
      </section>
    )
  }
  const isAllPassed = result.passed === total
  return (
    <section className="dl-results" aria-live="polite">
      <p className={`dl-results__summary ${isAllPassed ? 'dl-results__summary--pass' : 'dl-results__summary--fail'}`}>
        {isAllPassed ? `모두 통과! ${total}/${total}` : `${result.passed}/${total} 통과`}
      </p>
      <ol className="dl-results__cases">
        {result.cases.map((c, i) => (
          <li key={i}>
            <details className="dl-case" open={!c.pass && result.cases.findIndex((x) => !x.pass) === i}>
              <summary className="dl-case__summary">
                <span className={c.pass ? 'dl-case__mark--pass' : 'dl-case__mark--fail'}>{c.pass ? '✓' : '✗'}</span>
                케이스 {i + 1}
                <span className="dl-muted">{c.ms.toFixed(1)}ms</span>
              </summary>
              <dl className="dl-case__body">
                <dt>입력</dt>
                <dd>{c.args.map(show).join(', ')}</dd>
                <dt>기대</dt>
                <dd>{show(c.expected)}</dd>
                <dt>결과</dt>
                <dd className={c.pass ? '' : 'dl-case__wrong'}>{c.error ?? show(c.actual)}</dd>
                {c.logs.length > 0 && (
                  <>
                    <dt>로그</dt>
                    <dd>
                      <pre className="dl-case__logs">{c.logs.join('\n')}</pre>
                    </dd>
                  </>
                )}
              </dl>
            </details>
          </li>
        ))}
      </ol>
    </section>
  )
}
