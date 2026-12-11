import { useCallback, useEffect, useState } from 'react'
import { requestBlob, toAuthenticatedMediaApiPath } from '../api'

function isDirectBrowserUrl(ref: string) {
  return ref.startsWith('data:') || ref.startsWith('blob:') || ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('/uploads/system/')
}

export function useAuthenticatedMedia(ref?: string) {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reloadSeed, setReloadSeed] = useState(0)

  const retry = useCallback(() => setReloadSeed(n => n + 1), [])

  useEffect(() => {
    if (!ref) {
      setUrl('')
      setLoading(false)
      setError('')
      return
    }
    if (isDirectBrowserUrl(ref)) {
      setUrl(ref)
      setLoading(false)
      setError('')
      return
    }

    const controller = new AbortController()
    let objectUrl = ''
    setLoading(true)
    setError('')

    requestBlob(toAuthenticatedMediaApiPath(ref), { signal: controller.signal })
      .then(blob => {
        if (controller.signal.aborted) return
        objectUrl = URL.createObjectURL(blob)
        setUrl(objectUrl)
      })
      .catch(err => {
        if (controller.signal.aborted) return
        setUrl('')
        setError(err instanceof Error ? err.message : '媒体读取失败')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => {
      controller.abort()
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [ref, reloadSeed])

  return { url, loading, error, retry }
}
