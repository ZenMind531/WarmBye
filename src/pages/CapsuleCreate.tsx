import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, FileAudio, Film, Image as ImageIcon, Mic, Upload, Video } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { saveCapsule, type CapsuleItem } from '../store/capsuleStore'
import { uploadFile } from '../api'

export default function CapsuleCreate() {
  const nav = useNavigate()
  const [searchParams] = useSearchParams()
  const mediaInput = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [type, setType] = useState<'voice' | 'video' | 'image'>(() => searchParams.get('type') === 'video' ? 'video' : 'voice')
  const [message, setMessage] = useState('')
  const [unlockAt, setUnlockAt] = useState('')
  const [media, setMedia] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleMedia = (file: File | undefined) => {
    if (!file) return
    if (type === 'voice' && !file.type.startsWith('audio/')) return setError('语音胶囊请选择音频文件')
    if (type === 'video' && !file.type.startsWith('video/')) return setError('视频胶囊请选择视频文件')
    if (type === 'image' && !file.type.startsWith('image/')) return setError('图片胶囊请选择图片文件')
    setMedia(file)
    setError('')
  }

  useEffect(() => {
    if (!media || type !== 'image') {
      setImagePreviewUrl('')
      return
    }
    const previewUrl = URL.createObjectURL(media)
    setImagePreviewUrl(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [media, type])

  const selectTypeAndUpload = (nextType: 'voice' | 'video' | 'image') => {
    setType(nextType)
    setMedia(null)
    requestAnimationFrame(() => mediaInput.current?.click())
  }

  const handleCreate = async () => {
    setError('')
    if (!title.trim()) return setError('请为这颗胶囊写一个名称')
    if (!message.trim() && !media) return setError('写一段话，或放入一份声音、影像或图片')
    if (!unlockAt) return setError('请设定开启时间')
    if (new Date(unlockAt).getTime() <= Date.now()) return setError('开启时间需要晚于现在')
    setLoading(true)
    try {
      const mediaUrl = media ? await uploadFile(media, 'capsule') : undefined
      const capsule: Omit<CapsuleItem, 'id' | 'createdAt' | 'status'> = {
        title: title.trim(), type, message: message.trim(), unlockAt,
        mediaUrl,
      }
      await saveCapsule(capsule)
      nav('/capsule')
    } catch (createError) {
      console.error('[Capsule] save failed:', createError)
      setError(createError instanceof Error ? createError.message : '封存失败，请稍后重试')
    } finally { setLoading(false) }
  }

  const mediaLabel = type === 'voice' ? '音频' : type === 'video' ? '视频' : '图片'
  const MediaIcon = type === 'voice' ? FileAudio : type === 'video' ? Film : ImageIcon
  const acceptedMediaType = type === 'voice' ? 'audio/*' : type === 'video' ? 'video/*' : 'image/*'

  return <main className="min-h-screen bg-[#f1f1ea] px-5 pb-20 pt-24 text-[#26372e] sm:px-8"><div className="mx-auto max-w-2xl"><Link to="/capsule" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]"><ArrowLeft className="h-4 w-4" /> 返回胶囊</Link><header className="mt-12 border-b border-[#26372e]/25 pb-8"><p className="text-xs tracking-[0.2em] text-[#65746a]">SEAL A MOMENT</p><h1 className="mt-4 font-display text-5xl font-normal tracking-[-0.04em]">写给未来的<br />一段时光。</h1><p className="mt-5 max-w-md text-sm leading-7 text-[#65746a]">它会被安静地封存，到你设定的时刻才可以开启。</p></header>{error && <p className="mt-6 border-l-2 border-[#8a5144] bg-[#eee1d9] px-4 py-3 text-sm text-[#753d33]">{error}</p>}<div className="mt-10 space-y-9"><label className="block"><span className="text-xs tracking-[0.14em] text-[#65746a]">给它一个名字</span><input value={title} onChange={event => setTitle(event.target.value)} placeholder="例如：今年生日时打开" className="mt-3 w-full border-b border-[#26372e]/30 bg-transparent py-3 text-xl outline-none placeholder:text-[#9aa59d] focus:border-[#2f5a4b]" /></label><section><p className="text-xs tracking-[0.14em] text-[#65746a]">你想留下什么</p><div className="mt-3 grid grid-cols-3 border-y border-[#26372e]/20"><button onClick={() => selectTypeAndUpload('voice')} className={`flex items-center gap-2 py-4 text-left ${type === 'voice' ? 'text-[#26372e]' : 'text-[#65746a]'}`}><Mic className="h-5 w-5" /> 上传声音</button><button onClick={() => selectTypeAndUpload('video')} className={`flex items-center gap-2 border-l border-[#26372e]/20 py-4 pl-4 text-left ${type === 'video' ? 'text-[#26372e]' : 'text-[#65746a]'}`}><Video className="h-5 w-5" /> 上传影像</button><button onClick={() => selectTypeAndUpload('image')} className={`flex items-center gap-2 border-l border-[#26372e]/20 py-4 pl-4 text-left ${type === 'image' ? 'text-[#26372e]' : 'text-[#65746a]'}`}><ImageIcon className="h-5 w-5" /> 上传图片</button></div><p className="mt-2 text-xs text-[#65746a]">点击后会立即打开文件选择器。</p></section><label className="block"><span className="text-xs tracking-[0.14em] text-[#65746a]">想说的话</span><textarea value={message} onChange={event => setMessage(event.target.value)} placeholder="此刻的心情、想留给未来的人，或一件不想忘记的小事。" rows={5} className="mt-3 w-full resize-none border-y border-[#26372e]/20 bg-transparent px-0 py-4 text-sm leading-8 outline-none placeholder:text-[#9aa59d] focus:border-[#2f5a4b]" /></label><section><p className="text-xs tracking-[0.14em] text-[#65746a]">附上一份{mediaLabel}（可选）</p><input ref={mediaInput} type="file" accept={acceptedMediaType} className="hidden" onChange={event => handleMedia(event.target.files?.[0])} /><button onClick={() => mediaInput.current?.click()} className="mt-3 flex w-full items-center justify-between border-y border-dashed border-[#26372e]/25 py-5 text-left text-sm text-[#526258]">{media ? <span className="flex items-center gap-2"><MediaIcon className="h-5 w-5" />{media.name}</span> : <span className="flex items-center gap-2"><Upload className="h-5 w-5" />选择文件</span>}<span className="text-xs text-[#65746a]">{media ? '更换' : '可不选'}</span></button>{imagePreviewUrl && <img src={imagePreviewUrl} alt="待封存的图片预览" className="mt-4 max-h-80 w-full object-contain bg-[#e6e9df]" />}</section><label className="block"><span className="text-xs tracking-[0.14em] text-[#65746a]">什么时候开启</span><input type="datetime-local" value={unlockAt} min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)} onChange={event => setUnlockAt(event.target.value)} className="mt-3 w-full border-b border-[#26372e]/30 bg-transparent py-3 text-base outline-none focus:border-[#2f5a4b]" /></label></div><button onClick={() => void handleCreate()} disabled={loading} className="mt-12 inline-flex items-center gap-2 bg-[#2f5a4b] px-6 py-3.5 text-sm text-[#f7f7f1] hover:bg-[#263f35] disabled:opacity-60">{loading ? '正在封存…' : '封存这段时光'}</button></div></main>
}
