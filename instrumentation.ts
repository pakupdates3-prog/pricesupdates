/**
 * Runs once when the server starts. Local use only: if the auto-import was running when the server went down,
 * it continues by itself. On a server that has no saved job (the live site) this does nothing.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { resumeNode } = await import('./instrumentation-node')
    resumeNode()
  }
}
