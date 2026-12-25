export function authHeaders(): Record<string, string> {
  const token = sessionStorage.getItem('nexus-one-token')
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = 'Bearer ' + token
  return headers
}

export function jsonAuthHeaders(): Record<string, string> {
  const headers = authHeaders()
  headers['Content-Type'] = 'application/json'
  return headers
}