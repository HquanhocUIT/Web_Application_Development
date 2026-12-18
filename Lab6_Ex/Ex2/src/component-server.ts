import { readFile, realpath, stat } from 'node:fs/promises'
import { isAbsolute, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { McpServer } from '@modelcontextprotocol/server'
import { z } from 'zod/v4'

export const labRoot = await realpath(fileURLToPath(new URL('../../', import.meta.url)))
const generatedDirectories = new Set(['node_modules', 'dist', 'build', 'coverage', 'reports'])
export const stderrLogger = { debug: console.error, warn: console.error }

export function componentSegments(path: string): string[] | undefined {
  const segments = path.split(/[\\/]/)
  const [exercise, directory] = segments.map((segment) => segment.toLowerCase())

  // Ex0 is a standalone Vite frontend. Other exercises keep frontend code under frontend/.
  if (segments.length < 3 || !/^ex\d+$/.test(exercise) ||
      (directory !== 'frontend' && !(exercise === 'ex0' && directory === 'src'))) {
    return undefined
  }
  if (segments.some((segment) => !segment || segment.startsWith('.') || /[. ]$/.test(segment) ||
      /[<>:"|?*\u0000-\u001f]/.test(segment) || generatedDirectories.has(segment.toLowerCase()))) {
    return undefined
  }
  if (!/\.[jt]sx$/i.test(segments[segments.length - 1])) return undefined
  return segments
}

function toolError(text: string) {
  return {
    isError: true,
    content: [{ type: 'text' as const, text }],
  }
}

export function createComponentServer() {
  const server = new McpServer({ name: 'lab6-component-reader', version: '1.0.0' }, { logger: stderrLogger })

  server.registerTool('read_frontend_component', {
    description: 'Read a React JSX or TSX source file under Ex0/src or an ExN/frontend directory in Lab6_Ex. Use a path relative to Lab6_Ex.',
    inputSchema: z.strictObject({
      path: z.string().min(1).describe('Path relative to Lab6_Ex, such as Ex0/src/components/AuthForm.tsx.'),
    }),
    outputSchema: z.strictObject({
      path: z.string().describe('Canonical component path relative to Lab6_Ex.'),
      source: z.string().describe('UTF-8 component source.'),
    }),
    annotations: { readOnlyHint: true, openWorldHint: false },
  }, async ({ path }) => {
    const rejected = 'Component path is outside the allowed frontend scope or is not a JSX/TSX file.'
    const requested = componentSegments(path)
    if (!requested) return toolError(rejected)

    try {
      const canonical = await realpath(resolve(labRoot, ...requested))
      const labPath = relative(labRoot, canonical)
      // Reapply the allowlist to the resolved path so symlinks and junctions cannot widen it.
      const resolved = !isAbsolute(labPath) && componentSegments(labPath)
      if (!resolved || !(await stat(canonical)).isFile()) return toolError(rejected)

      const component = { path: resolved.join('/'), source: await readFile(canonical, 'utf8') }
      return { structuredContent: component, content: [{ type: 'text', text: JSON.stringify(component) }] }
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code
      if (code === 'ENOENT' || code === 'ENOTDIR') return toolError('Component file does not exist.')
      console.error('Component read failed:', error)
      return toolError('The requested component could not be read.')
    }
  })

  return server
}
