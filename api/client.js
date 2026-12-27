// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
/** Use a custom base URL for a local or privately hosted Zeta service. */
export function createClient(baseURL = 'https://zeta-engine-api.navy-shore-4781.chatgpt.site') {
  const base = baseURL.replace(/\/+$/, '')
  async function post(path, body, options) {
    const response = await fetch(base + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: options?.signal ?? AbortSignal.timeout(15000),
    })
    const result = await response.json()
    if (!response.ok) {
      const { code, message, index } = result.error ?? {}
      throw Object.assign(new Error(message ?? 'Zeta request failed'), {
        status: response.status,
        code,
        index,
      })
    }
    return result
  }
  return {
    estimate: (position, options) => post('/v1/estimate', position, options),
    batch: (positions, options) => post('/v1/batch', { positions }, options),
  }
}
