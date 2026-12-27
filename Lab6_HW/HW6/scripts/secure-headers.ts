import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { loadEnv } from 'vite'
import { assertPublicEnvironment } from '../src/application/public-env'
import { readMonitoringConfig } from '../src/observability/config'

const directory = process.argv[2] ?? 'dist'
if (!['dist', 'dist-monitoring'].includes(directory)) throw new Error('Unsupported build directory')
const html = await readFile(`${directory}/index.html`, 'utf8')
// Match Vite build production-file precedence, including existing shell overrides.
const environment = loadEnv('production', process.cwd(), 'VITE_')
assertPublicEnvironment(environment)
const config = readMonitoringConfig(environment)
const hashes = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) => `'sha256-${createHash('sha256').update(match[1] ?? '').digest('base64')}'`)
const connect = (config.dsn && !config.tunnel ? ` ${new URL(config.dsn).origin}` : '') + (config.traceApiOrigin ? ` ${config.traceApiOrigin}` : '')
const csp = `default-src 'self'; script-src 'self'; style-src 'self'${hashes.length ? ' ' + hashes.join(' ') : ''}; img-src 'self' data:; connect-src 'self'${connect}; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'none'`
await writeFile(`${directory}/_headers`, `/*\n  Content-Security-Policy: ${csp}\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n/demo/football.json\n  Cache-Control: no-store\n`)
