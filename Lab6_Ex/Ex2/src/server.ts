import { StdioServerTransport } from '@modelcontextprotocol/server/stdio'
import { createComponentServer } from './component-server.js'

const server = createComponentServer()
server.server.onerror = (error) => console.error('MCP stdio error:', error)

try {
  await server.connect(new StdioServerTransport())
  console.error('Lab6 MCP server listening on stdio.')
} catch (error) {
  console.error('MCP stdio startup failed:', error)
  process.exitCode = 1
}
