export function assertPublicEnvironment(env: Record<string, unknown>): void {
  for (const name of Object.keys(env)) {
    if (name.startsWith('VITE_') && /SECRET|TOKEN|PASSWORD|PRIVATE|API_KEY|AUTH_KEY/.test(name)) {
      throw new Error(`Privileged frontend configuration name rejected: ${name}`)
    }
  }
}
