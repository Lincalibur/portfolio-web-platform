export interface SqlInjectionRule {
  id: string;
  label: string;
  pattern: RegExp;
}

export const SQL_INJECTION_RULES: SqlInjectionRule[] = [
  { id: 'quote-or-number', label: "Quote break followed by OR <number>", pattern: /'\s*or\s*'?\d/i },
  { id: 'dquote-or-number', label: 'Double-quote break followed by OR <number>', pattern: /"\s*or\s*"?\d/i },
  { id: 'or-tautology', label: 'Always-true OR 1=1', pattern: /\bor\s+1\s*=\s*1\b/i },
  { id: 'and-tautology', label: 'Always-true AND 1=1', pattern: /\band\s+1\s*=\s*1\b/i },
  { id: 'quote-comment', label: 'Quote break then -- comment', pattern: /'\s*--/ },
  { id: 'stmt-comment', label: 'Statement end then -- comment', pattern: /;\s*--/ },
  { id: 'block-comment', label: 'Block comment /*', pattern: /\/\*/ },
  { id: 'union-select', label: 'UNION … SELECT', pattern: /\bunion\b[\s\S]*\bselect\b/i },
  { id: 'select-from', label: 'SELECT … FROM', pattern: /\bselect\b[\s\S]*\bfrom\b/i },
  { id: 'drop', label: 'DROP TABLE / DATABASE / SCHEMA', pattern: /\bdrop\b\s+\b(table|database|schema)\b/i },
  { id: 'insert', label: 'INSERT INTO', pattern: /\binsert\b\s+\binto\b/i },
  { id: 'delete', label: 'DELETE FROM', pattern: /\bdelete\b\s+\bfrom\b/i },
  { id: 'update-set', label: 'UPDATE … SET', pattern: /\bupdate\b[\s\S]*\bset\b/i },
  { id: 'exec', label: 'EXEC / EXECUTE', pattern: /\bexec(\s|ute|\()/i },
  { id: 'xp-proc', label: 'SQL Server xp_ procedure', pattern: /\bxp_\w+/i },
  { id: 'sleep', label: 'Time-based SLEEP()', pattern: /\bsleep\s*\(/i },
  { id: 'benchmark', label: 'Time-based BENCHMARK()', pattern: /\bbenchmark\s*\(/i },
  { id: 'waitfor', label: 'Time-based WAITFOR DELAY', pattern: /\bwaitfor\b\s+\bdelay\b/i },
  { id: 'char', label: 'CHAR() obfuscation', pattern: /\bchar\s*\(/i },
  { id: 'concat', label: 'CONCAT() obfuscation', pattern: /\bconcat\s*\(/i },
  { id: 'hex', label: 'Hex-encoded literal', pattern: /\b0x[0-9a-f]{4,}\b/i },
  { id: 'system-var', label: '@@ system variable', pattern: /@@\w+/i },
  { id: 'shutdown', label: '; SHUTDOWN', pattern: /;\s*shutdown\b/i },
  { id: 'stacked-drop', label: "Stacked query '; DROP", pattern: /'\s*;\s*drop\b/i },
];

export interface SqlInjectionMatch {
  rule: SqlInjectionRule;
  /** Position of the match within `normalized`. */
  start: number;
  end: number;
}

export interface SqlInjectionReport {
  /** The input as the filter sees it: trimmed, lower-cased, whitespace collapsed. */
  normalized: string;
  matches: SqlInjectionMatch[];
  blocked: boolean;
}

function normalize(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** Runs every rule and reports which ones fired and where. */
export function explainSqlInjection(value: string): SqlInjectionReport {
  const normalized = normalize(value);
  if (!normalized) {
    return { normalized, matches: [], blocked: false };
  }

  const matches: SqlInjectionMatch[] = [];
  for (const rule of SQL_INJECTION_RULES) {
    const m = rule.pattern.exec(normalized);
    if (m) {
      matches.push({ rule, start: m.index, end: m.index + m[0].length });
    }
  }

  return { normalized, matches, blocked: matches.length > 0 };
}

export function containsSqlInjection(value: string): boolean {
  const normalized = normalize(value);
  if (!normalized) {
    return false;
  }
  return SQL_INJECTION_RULES.some((rule) => rule.pattern.test(normalized));
}

export function findSqlInjectionField(
  fields: Record<string, string>,
): { field: string; label: string } | null {
  const labels: Record<string, string> = {
    fullName: 'Full name',
    email: 'Email',
    company: 'Company',
  };

  for (const [key, value] of Object.entries(fields)) {
    if (containsSqlInjection(value)) {
      return { field: key, label: labels[key] ?? key };
    }
  }

  return null;
}
