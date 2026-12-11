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

function buildHeaders(init: RequestInit = {}): Headers {
  const headers = new Headers(init.headers)
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return headers
}

function createTimedSignal(externalSignal?: AbortSignal | null, timeoutMs = 15000) {
  const controller = new AbortController()
  const onExternalAbort = () => controller.abort()
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort()
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true })
    }
  }
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs)
  const cleanup = () => {
    window.clearTimeout(timeoutId)
    externalSignal?.removeEventListener('abort', onExternalAbort)
  }
  return { signal: controller.signal, cleanup }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = buildHeaders(init)
  const { signal, cleanup } = createTimedSignal(init.signal, 15000)
  let response: Response
  try {
    response = await fetch(`/api${path}`, { ...init, headers, signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      if (init.signal?.aborted) throw error
      throw new Error('网络响应较慢，请检查网络后重试')
    }
    throw new Error('网络连接失败，请稍后重试')
  } finally {
    cleanup()
  }

  if (response.status === 401) {
    window.dispatchEvent(new Event('warmbye:unauthorized'))
  }

  const payload = await response.json().catch(() => null) as ApiEnvelope<T> | null
  if (!response.ok || !payload || payload.code !== 200) {
    throw new Error(payload?.message || '请求失败，请稍后重试')
  }
  return payload.data
}

export function toAuthenticatedMediaApiPath(mediaRef: string): string {
  if (mediaRef.startsWith('/api/')) {
    return mediaRef.slice(4)
  }
  if (mediaRef.startsWith('/uploads/memory/') || mediaRef.startsWith('/uploads/capsule/')) {
    return `/media/legacy?path=${encodeURIComponent(mediaRef)}`
  }
  return mediaRef
}

export async function requestBlob(apiPath: string, init: RequestInit = {}): Promise<Blob> {
  const headers = buildHeaders(init)
  const { signal, cleanup } = createTimedSignal(init.signal, 30000)
  let response: Response
  try {
    const url = apiPath.startsWith('/api/') ? apiPath : `/api${apiPath}`
    response = await fetch(url, { ...init, headers, signal })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      if (init.signal?.aborted) throw error
      throw new Error('媒体加载超时，请稍后重试')
    }
    throw new Error('媒体加载失败，请稍后重试')
  } finally {
    cleanup()
  }

  if (response.status === 401) {
    window.dispatchEvent(new Event('warmbye:unauthorized'))
  }
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as ApiEnvelope<unknown> | null
    throw new Error(payload?.message || '媒体读取失败')
  }
  return response.blob()
}

export async function uploadFile(file: File | Blob, folder: 'memory' | 'capsule', fileName?: string) {
  const formData = new FormData()
  formData.append('file', file, fileName || (file instanceof File ? file.name : 'upload'))
  formData.append('folder', folder)
  return request<string>('/file/upload', { method: 'POST', body: formData })
}
