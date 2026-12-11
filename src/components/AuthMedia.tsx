import type { AudioHTMLAttributes, ImgHTMLAttributes, VideoHTMLAttributes } from 'react'
import { useAuthenticatedMedia } from '../hooks/useAuthenticatedMedia'

interface AuthImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  mediaRef?: string
}

export function AuthImage({ mediaRef, alt = '', className = '', ...rest }: AuthImageProps) {
  const { url, loading } = useAuthenticatedMedia(mediaRef)
  if (!url) {
    return <div aria-busy={loading} className={`bg-[#d9ddd2] ${className}`} />
  }
  return <img src={url} alt={alt} className={className} {...rest} />
}

interface AuthVideoProps extends Omit<VideoHTMLAttributes<HTMLVideoElement>, 'src' | 'poster'> {
  mediaRef?: string
  posterRef?: string
}

export function AuthVideo({ mediaRef, posterRef, className = '', ...rest }: AuthVideoProps) {
  const { url } = useAuthenticatedMedia(mediaRef)
  const { url: posterUrl } = useAuthenticatedMedia(posterRef)
  if (!url) {
    return <div className={`bg-[#d9ddd2] ${className}`} />
  }
  return <video src={url} poster={posterUrl || undefined} className={className} {...rest} />
}

interface AuthAudioProps extends Omit<AudioHTMLAttributes<HTMLAudioElement>, 'src'> {
  mediaRef?: string
}

export function AuthAudio({ mediaRef, ...rest }: AuthAudioProps) {
  const { url } = useAuthenticatedMedia(mediaRef)
  if (!url) return null
  return <audio src={url} {...rest} />
}
