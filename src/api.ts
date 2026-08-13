const TOKEN_KEY = 'warmbye_token'

interface ApiEnvelope<T> {
  code: number
  message: string
  data: T
}

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), 15000)
  let response: Response
  try {
    response = await fetch(`/api${path}`, { ...init, headers, signal: init.signal || controller.signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw new Error('网络响应较慢，请检查网络后重试')
    throw new Error('网络连接失败，请稍后重试')
  } finally {
    window.clearTimeout(timeoutId)
  }
  const payload = await response.json().catch(() => null) as ApiEnvelope<T> | null
  if (!response.ok || !payload || payload.code !== 200) {
    if (response.status === 401) window.dispatchEvent(new Event('warmbye:unauthorized'))
    throw new Error(payload?.message || '请求失败，请稍后重试')
  }
  return payload.data
}

export async function uploadFile(file: File | Blob, folder: 'memory' | 'capsule', fileName?: string) {
  const formData = new FormData()
  formData.append('file', file, fileName || (file instanceof File ? file.name : 'upload'))
  formData.append('folder', folder)
  return request<string>('/file/upload', { method: 'POST', body: formData })
}
