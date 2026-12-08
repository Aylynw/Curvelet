import { parseExpression, type Node } from '@math/engine';

/**
 * Marks at the end of a solution line, never shown:
 *   {{d:expr}}        the line's derivative is d/dx of expr
 *   {{s:left=right}}  the line's equation
 *   {{g:line;line}}   calculator lines to see on a graph
 */
export type LineLink = { kind: 'diff'; expr: Node } | { kind: 'solve'; left: Node; right: Node } | { kind: 'graph'; lines: string[] };

const MARK = /\s*\{\{([dsg]):(.*?)\}\}/g;

/** A solution line as shown, and what its marks link to. A line without marks comes back as it is. */
export function lineLinks(line: string): { text: string; links: LineLink[] } {
  if (!line.includes('{{')) return { text: line, links: [] };
  const links: LineLink[] = [];
  const text = line.replace(MARK, (_, kind: string, body: string) => {
    try {
      links.push(read(kind, body.trim()));
    } catch {
      // a malformed mark is skipped; its text is still stripped
    }
    return '';
  });
  return { text: text.trim(), links };
}

function read(kind: string, body: string): LineLink {
  if (kind === 'd') return { kind: 'diff', expr: parseExpression(body) };
  if (kind === 's') {
    const eq = body.indexOf('=');
    if (eq < 0) throw new Error(`An equation mark without =: ${body}`);
    return { kind: 'solve', left: parseExpression(body.slice(0, eq)), right: parseExpression(body.slice(eq + 1)) };
  }
  return { kind: 'graph', lines: body.split(';').map((l) => l.trim()).filter(Boolean) };
}

/** the mark for a line that writes out d/dx of `expr` (calculator syntax) */
export const diffMark = (expr: string): string => ` {{d:${expr}}}`;
/** the mark for calculator lines to see on a graph, the first drawn boldest */
export const graphMark = (lines: string[]): string => ` {{g:${lines.join(';')}}}`;
