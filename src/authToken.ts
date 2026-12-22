const TOKEN_KEY = 'nexus-one-token'

export function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  try {
    const token = sessionStorage.getItem(TOKEN_KEY)
    if (token !== null && token !== '') {
      headers['Authorization'] = 'Bearer ' + token
    }
  } catch {
    // storage unavailable: the request goes out without a token
  }
  return headers
}