import ts from 'typescript'
import { limits, safePath } from '../domain/report.js'
import type { Finding } from '../domain/report.js'

const sensitiveName = /api[_-]?key|(?:access|auth|refresh|id)[_-]?token|client[_-]?secret|private[_-]?key|password|passwd|secret|token|authorization|credential/i
const sourceExtension = /\.[cm]?[jt]sx?$/i
const placeholder = /^(?:\[?redacted\]?|masked|undefined|null|true|false|example|placeholder|changeme|change_me|replace[_-]?me|your[_-].*|test[_-]?(?:key|token|secret|value)|dummy.*|x{4,}|\*+|<[^>]+>|\$\{[^}]+\}|process\.env\..*|import\.meta\.env\..*)$/i
export function looksSensitive(value: string): boolean {
  return value.length >= 8 && !placeholder.test(value.trim())
}

export function detect(path: string, source: string): { findings: Finding[]; syntaxError: boolean; truncated: boolean } {
  const findings: Finding[] = []
  const ranges: { start: number; end: number }[] = []
  const lineStarts = [0]
  for (let i = 0; i < source.length; i++) if (source[i] === '\n') lineStarts.push(i + 1)
  let truncated = false
  const add = (ruleId: Finding['ruleId'], engine: Finding['engine'], start: number, length: number, confidence: Finding['confidence'] = 'high') => {
    if (ranges.some((range) => start < range.end && start + length > range.start)) return
    if (findings.length >= limits.findings) { truncated = true; return }
    let lo = 0, hi = lineStarts.length
    while (lo + 1 < hi) { const mid = (lo + hi) >>> 1; if ((lineStarts[mid] ?? 0) <= start) lo = mid; else hi = mid }
    findings.push({ ruleId, engine, severity: ruleId === 'public-env-reference' ? 'medium' : 'high', confidence,
      path: safePath(path), line: lo + 1, column: start - (lineStarts[lo] ?? 0) + 1, maskedValue: '[REDACTED]' })
    ranges.push({ start, end: start + length })
  }
  let syntaxError = false
  if (sourceExtension.test(path)) {
    const file = ts.createSourceFile(path, source, ts.ScriptTarget.Latest, true)
    if ('parseDiagnostics' in file && Array.isArray(file.parseDiagnostics)) syntaxError = file.parseDiagnostics.length > 0
    const literal = (node: ts.Expression): ts.StringLiteralLike | undefined => {
      while (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) node = node.expression
      return ts.isStringLiteralLike(node) ? node : undefined
    }
    const inspect = (name: ts.Node, expression: ts.Expression | undefined) => {
      if (!expression || !sensitiveName.test(name.getText(file))) return
      const value = literal(expression)
      if (value && looksSensitive(value.text)) add('credential-literal', 'ast', value.getStart(file) + 1, value.text.length)
    }
    const visit = (node: ts.Node) => {
      if (ts.isVariableDeclaration(node) || ts.isPropertyAssignment(node) || ts.isPropertyDeclaration(node) || ts.isBindingElement(node)) inspect(node.name, node.initializer)
      if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) inspect(node.left, node.right)
      if (ts.isPropertyAccessExpression(node) || ts.isElementAccessExpression(node)) {
        const name = ts.isPropertyAccessExpression(node) ? node.name.text : node.argumentExpression && ts.isStringLiteralLike(node.argumentExpression) ? node.argumentExpression.text : ''
        if (/^(?:VITE_|NEXT_PUBLIC_|PUBLIC_|REACT_APP_)/.test(name) && sensitiveName.test(name) && /^(?:process\.env|import\.meta\.env)$/.test(node.expression.getText(file))) {
          add('public-env-reference', 'ast', node.getStart(file), node.getWidth(file), 'medium')
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(file)
  }
  // Bounded text is inspected only. No module evaluation or credential validation.
  const assignments = /\b([A-Za-z_$][\w$.-]{0,100})["']?\s*[:=]\s*(?:["'`]([^"'`\r\n]{1,1024})["'`]|([^\s,;#\r\n]{1,1024}))/g
  for (const match of source.matchAll(assignments)) {
    const name = match[1] ?? '', value = match[2] ?? match[3] ?? ''
    if (sensitiveName.test(name) && looksSensitive(value)) add('credential-literal', 'regex', match.index + match[0].lastIndexOf(value), value.length)
  }
  const formats = /\b(?:AKIA[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{35}|gh[pousr]_[A-Za-z0-9]{20,255}|github_pat_[A-Za-z0-9_]{20,255}|sk-(?:proj-)?[A-Za-z0-9_-]{20,255}|sk_live_[A-Za-z0-9]{16,255}|xox[baprs]-[A-Za-z0-9-]{16,255}|eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,})\b|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g
  for (const match of source.matchAll(formats)) if (!placeholder.test(match[0])) add('credential-format', 'regex', match.index, match[0].length)
  for (const match of source.matchAll(/\bBearer\s+([A-Za-z0-9_.~+/-]{8,}={0,2})/gi)) {
    const value = match[1] ?? ''
    if (looksSensitive(value)) add('bearer-token', 'regex', match.index + match[0].lastIndexOf(value), value.length)
  }
  return { findings, syntaxError, truncated }
}
