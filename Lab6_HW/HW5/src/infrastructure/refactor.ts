import ts from 'typescript'

/** Exact JSX-node replacement, range-checked through AST; no source evaluation. */
export function refactorSource(path: string, original: string, before: string, after: string): string {
  const index = original.indexOf(before)
  if (index < 0 || index !== original.lastIndexOf(before)) throw new Error('Ambiguous source selection.')
  const updated = original.slice(0, index) + after + original.slice(index + before.length)
  if (!/\.[jt]sx$/i.test(path)) return updated
  const valid = (source: string) => !ts.transpileModule(source, { fileName: path, reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).diagnostics?.some((d) => d.category === ts.DiagnosticCategory.Error)
  if (!valid(original) || !valid(updated)) throw new Error('JSX syntax invalid.')
  const ast = ts.createSourceFile(path, original, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX)
  let matches = 0
  function visit(node: ts.Node): void {
    if ((ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node) || ts.isJsxFragment(node)) && node.getStart(ast) === index && node.getEnd() === index + before.length) matches++
    ts.forEachChild(node, visit)
  }
  visit(ast)
  if (matches !== 1 || !after.trim()) throw new Error('Select one complete JSX node.')
  // Require the replacement to be exactly one JSX expression, not trailing statements.
  const replacement = ts.createSourceFile(path, `const replacement = (${after});`, ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX)
  const first = replacement.statements[0]
  if (replacement.statements.length !== 1 || !first || !ts.isVariableStatement(first)) throw new Error('Invalid JSX replacement.')
  const expression = first.declarationList.declarations[0]?.initializer
  if (!expression || !ts.isParenthesizedExpression(expression) || !(ts.isJsxElement(expression.expression) || ts.isJsxSelfClosingElement(expression.expression) || ts.isJsxFragment(expression.expression))) throw new Error('Invalid JSX replacement.')
  return updated
}
