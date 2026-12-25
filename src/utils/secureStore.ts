const encoder = new TextEncoder()
const decoder = new TextDecoder()

async function getKey(): Promise<CryptoKey> {
  const raw = sessionStorage.getItem('nexus-one-token') || 'nexus-one-fallback-key'
  const data = encoder.encode(raw.padEnd(32, '0').slice(0, 32))
  return crypto.subtle.importKey(
    'raw',
    data as BufferSource,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  )
}

function toBase64(buf: ArrayBuffer): string {
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
}

function fromBase64(str: string): Uint8Array {
  return Uint8Array.from(atob(str), (c) => c.charCodeAt(0))
}

export async function secureSet(key: string, value: unknown): Promise<void> {
  try {
    const json = JSON.stringify(value)
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const cryptoKey = await getKey()
    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      cryptoKey,
      encoder.encode(json) as BufferSource
    )
    localStorage.setItem(
      key,
      JSON.stringify({ iv: toBase64(iv.buffer as ArrayBuffer), data: toBase64(encrypted) })
    )
  } catch {
    localStorage.setItem(key, JSON.stringify(value))
  }
}

export async function secureGet<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object' || !('iv' in parsed) || !('data' in parsed)) {
      return parsed as T
    }
    const iv = fromBase64(parsed.iv)
    const data = fromBase64(parsed.data)
    const cryptoKey = await getKey()
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      cryptoKey,
      data as BufferSource
    )
    return JSON.parse(decoder.decode(decrypted)) as T
  } catch {
    return fallback
  }
}