import { useMemo, useState } from 'react';
import { logInteraction } from '../../../api/apiClient';
import { explainSqlInjection, SQL_INJECTION_RULES, type SqlInjectionMatch } from '../../../utils/detectSqlInjection';
import './PayloadTester.css';

const presets = [
  { label: "Name with apostrophe", value: "Siobhan O'Brien", kind: 'clean' },
  { label: 'Classic bypass', value: "' OR 1=1 --", kind: 'attack' },
  { label: 'Stacked DROP', value: "x'; DROP TABLE users; --", kind: 'attack' },
  { label: 'UNION dump', value: '1 UNION SELECT email, password FROM users', kind: 'attack' },
  { label: 'Time-based blind', value: "1; WAITFOR DELAY '0:0:5'", kind: 'attack' },
  { label: 'Known false positive', value: 'Please select a time from Tuesday', kind: 'fp' },
] as const;

/** Splits text into plain and highlighted segments from (possibly overlapping) match ranges. */
function segments(text: string, matches: SqlInjectionMatch[]) {
  const ranges = matches
    .map((m) => [m.start, m.end] as [number, number])
    .sort((a, b) => a[0] - b[0])
    .reduce<[number, number][]>((acc, r) => {
      const last = acc[acc.length - 1];
      if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
      else acc.push([...r]);
      return acc;
    }, []);

  const out: { text: string; hit: boolean }[] = [];
  let pos = 0;
  for (const [s, e] of ranges) {
    if (s > pos) out.push({ text: text.slice(pos, s), hit: false });
    out.push({ text: text.slice(s, e), hit: true });
    pos = e;
  }
  if (pos < text.length) out.push({ text: text.slice(pos), hit: false });
  return out;
}

export function PayloadTester() {
  const [input, setInput] = useState<string>(presets[1].value);
  const report = useMemo(() => explainSqlInjection(input), [input]);
  const empty = report.normalized === '';

  function applyPreset(value: string, kind: string) {
    setInput(value);
    const r = explainSqlInjection(value);
    void logInteraction('security', 'preset', JSON.stringify({ kind, blocked: r.blocked }), null);
  }

  return (
    <div className="pt">
      <header className="pt__header">
        <h3 className="pt__title">Try to get past the payload filter</h3>
        <p className="pt__sub">
          Type anything: a name, an email, or your best SQL injection. It runs through the real filter code from
          this site&rsquo;s old sign-up form ({SQL_INJECTION_RULES.length} rules), live, in your browser.
        </p>
      </header>

      <div className="pt__presets" role="group" aria-label="Example inputs">
        {presets.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`pt-preset pt-preset--${p.kind}${input === p.value ? ' pt-preset--active' : ''}`}
            onClick={() => applyPreset(p.value, p.kind)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <label className="pt__field">
        <span className="form-label">Input</span>
        <input
          className="form-input pt__input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g.  admin' --"
          spellCheck={false}
          autoComplete="off"
          maxLength={300}
        />
      </label>

      <div className={`pt__result${empty ? '' : report.blocked ? ' pt__result--blocked' : ' pt__result--allowed'}`}>
        <div className="pt__flow" aria-hidden="true">
          <span className="pt__node">Client</span>
          <span className="pt__wire" />
          <span className="pt__node pt__node--filter">Payload filter</span>
          <span className="pt__wire pt__wire--out" />
          <span className="pt__node pt__node--api">API</span>
        </div>

        <div className="pt__verdict" aria-live="polite">
          {empty ? (
            <span className="pt__status">Waiting for input…</span>
          ) : report.blocked ? (
            <>
              <code className="pt__http">403 Forbidden</code>
              <span className="pt__status">
                Blocked: {report.matches.length} rule{report.matches.length > 1 ? 's' : ''} matched
              </span>
            </>
          ) : (
            <>
              <code className="pt__http">200 OK</code>
              <span className="pt__status">Allowed: no rule matched</span>
            </>
          )}
        </div>

        {!empty && (
          <>
            <p className="pt__label">What the filter sees (trimmed, lower-cased, whitespace collapsed)</p>
            <pre className="pt__seen">
              {segments(report.normalized, report.matches).map((seg, i) =>
                seg.hit ? <mark key={i}>{seg.text}</mark> : <span key={i}>{seg.text}</span>,
              )}
            </pre>

            {report.matches.length > 0 && (
              <ul className="pt__rules">
                {report.matches.map((m) => (
                  <li key={m.rule.id}>
                    <span className="pt__rule-label">{m.rule.label}</span>
                    <code>{m.rule.pattern.source}</code>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <aside className="pt__note">
        <strong>Why this isn&rsquo;t the real defence.</strong> Pattern filters are a first layer. They can be
        bypassed and they misfire (try the false positive). The API never builds SQL from strings: every query goes
        through EF Core, which sends values as parameters, so injected text stays data.
      </aside>
    </div>
  );
}
