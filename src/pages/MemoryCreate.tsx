import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload, X, Film, Plus } from 'lucide-react'
import { saveMemory } from '../store/memoryStore'
import { uploadFile } from '../api'
import JSZip from 'jszip'
import { heicTo } from 'heic-to'

interface PreviewItem { src: string; isLive: boolean; video?: Blob; file: File }

const imageExtensions = /\.(avif|heic|heif|jpe?g|png|webp)$/i
const heicExtensions = /\.(heic|heif)$/i

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('图片读取失败'))
    reader.readAsDataURL(blob)
  })
}

async function compressPhoto(blob: Blob): Promise<Blob> {
  const source = await createImageBitmap(blob)
  const maxEdge = 1920
  const scale = Math.min(1, maxEdge / Math.max(source.width, source.height))
  const width = Math.max(1, Math.round(source.width * scale))
  const height = Math.max(1, Math.round(source.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('照片处理失败，请重试')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.drawImage(source, 0, 0, width, height)
  source.close()
  return new Promise((resolve, reject) => {
    canvas.toBlob(result => result ? resolve(result) : reject(new Error('照片压缩失败，请重试')), 'image/jpeg', 0.82)
  })
}

async function heicToJpegDataUrl(blob: Blob): Promise<string> {
  const jpeg = await heicTo({ blob, type: 'image/jpeg', quality: 0.9 })
  return readAsDataUrl(jpeg)
}

function getLivpImageEntry(zip: JSZip): string | undefined {
  const entries = Object.values(zip.files)
    .filter(entry => !entry.dir && !entry.name.startsWith('__MACOSX/'))

  return entries.find(entry => /\.(jpe?g|png|webp)$/i.test(entry.name))?.name
    ?? entries.find(entry => heicExtensions.test(entry.name))?.name
    ?? entries.find(entry => imageExtensions.test(entry.name))?.name
}

function getLivpVideoEntry(zip: JSZip): string | undefined {
  return Object.values(zip.files)
    .find(entry => !entry.dir && !entry.name.startsWith('__MACOSX/') && /\.(mp4|mov|m4v)$/i.test(entry.name))?.name
}

async function getVideoBlob(zip: JSZip, fileName: string): Promise<Blob> {
  const entry = zip.file(fileName)
  if (!entry) throw new Error('Live Photo 中的视频读取失败')
  const bytes = await entry.async('uint8array')
  const mimeType = /\.mov$/i.test(fileName) ? 'video/quicktime' : 'video/mp4'
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
  return new Blob([buffer], { type: mimeType })
}

async function fileToPreview(file: File): Promise<PreviewItem> {
  if (file.name.toLowerCase().endsWith('.livp')) {
    try {
      const buf = await file.arrayBuffer()
      const zip = await JSZip.loadAsync(buf)
      const allFiles = Object.values(zip.files)
        .filter(entry => !entry.dir && !entry.name.startsWith('__MACOSX/'))
        .map(entry => entry.name)
      const imgFile = getLivpImageEntry(zip)
      const videoFile = getLivpVideoEntry(zip)

      if (imgFile) {
        const entry = zip.file(imgFile)
        if (!entry) throw new Error('Live Photo 中的图片读取失败')
        const blob = await entry.async('blob')
        const isHeic = heicExtensions.test(imgFile)
        const video = videoFile ? await getVideoBlob(zip, videoFile) : undefined

        if (isHeic) {
          return { src: await heicToJpegDataUrl(blob), isLive: Boolean(video), video, file }
        }
        return { src: await readAsDataUrl(blob), isLive: Boolean(video), video, file }
      }
      throw new Error(`Live Photo 内未找到图片 (文件列表: ${allFiles.slice(0, 5).join(', ')})`)
    } catch (error: unknown) {
      console.error('[LIVP] parse error:', error)
      const message = error instanceof Error
        ? error.message
        : typeof error === 'object' && error && 'message' in error && typeof error.message === 'string'
          ? error.message
          : '无法解析 Live Photo'
      if (/End of data reached|Corrupted zip|zip/i.test(message)) {
        throw new Error('该 LIVP 文件不是完整的 Live Photo 压缩包，请从手机相册重新导出后再上传')
      }
      if (/heif|heic/i.test(message)) {
        throw new Error(`Live Photo 中的 HEIF 照片解码失败：${message}`)
      }
      throw new Error(message)
    }
  }

  if (file.type.startsWith('image/') || /\.(jpg|jpeg|png|heic|heif|webp)$/i.test(file.name)) {
    const src = heicExtensions.test(file.name)
      ? await heicToJpegDataUrl(file)
      : await readAsDataUrl(file)
    return { src, isLive: false, file }
  }

  throw new Error('不支持的文件格式（支持 JPG/PNG/HEIC/Live Photo）')
}

export default function MemoryCreate() {
  const nav = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [previews, setPreviews] = useState<PreviewItem[]>([])
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [desc, setDesc] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return
    setError(''); setLoading(true)
    const results: PreviewItem[] = []

    for (const file of files) {
      try { results.push(await fileToPreview(file)) }
      catch (e: any) {
        console.error('[Upload] failed:', file.name, e)
        setError(prev => prev ? prev + '; ' + e.message : e.message)
      }
    }

    if (!results.length) setError('没有可识别的图片文件')
    else setPreviews(prev => [...prev, ...results])
    setLoading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const removePreview = (i: number) => setPreviews(prev => prev.filter((_, idx) => idx !== i))

  const handleSave = async () => {
    setError('')
    if (!title.trim()) return setError('请输入照片标题')
    if (!previews.length) return setError('请选择至少一张照片')
    setLoading(true)
    try {
      for (const preview of previews) {
        const originalImage = await fetch(preview.src).then(response => response.blob())
        const image = await compressPhoto(originalImage)
        const imageUrl = await uploadFile(image, 'memory', `${preview.file.name.replace(/\.[^.]+$/, '')}.jpg`)
        const videoUrl = preview.video ? await uploadFile(preview.video, 'memory', 'live-motion.mp4') : undefined
        await saveMemory({
          title: title.trim(),
          date: date || new Date().toISOString().split('T')[0],
          desc: desc.trim(),
          src: imageUrl,
          isLive: preview.isLive,
          videoSrc: videoUrl,
        })
      }
      nav('/memory')
    } catch (error: unknown) {
      console.error('[Memory] save failed:', error)
      setError(error instanceof Error ? error.message : '保存失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="memory-create-page min-h-screen pt-28 pb-20 px-4 sm:px-6" style={{ background: '#f1f1ea' }}>
      <div className="max-w-2xl mx-auto">
        <Link to="/memory" className="inline-flex items-center gap-2 text-muted hover:text-ink transition-colors mb-6"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
        <h1 className="font-display text-2xl text-ink font-semibold mb-6">添加照片</h1>

        {error && <div className="text-xs text-red-500 mb-4 bg-red-50 px-4 py-3 rounded-xl">{error}</div>}

        <div className="memory-create-form bg-[#f1f1ea] p-5 sm:p-8 border border-[#26372e]/20 space-y-5">
          {/* Photo upload area */}
          <div>
            <label className="text-xs text-muted font-medium mb-2 block">照片（可多选）</label>
            <input ref={fileRef} type="file" accept="image/*,.livp,.heic,.heif" multiple onChange={handleFiles} className="hidden" />

            {loading && (
              <div className="w-full aspect-[4/3] border-2 border-dashed border-hairline rounded-xl flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-muted">解析中...</span>
              </div>
            )}

            {/* Preview grid */}
            {previews.length > 0 && (
              <div className="grid grid-cols-3 gap-2 mb-3">
                {previews.map((p, i) => (
                  <div key={i} className="relative rounded-lg overflow-hidden aspect-square bg-[#f5f0e8]">
                    <img src={p.src} alt="" className="w-full h-full object-cover" />
                    {p.isLive && (
                      <div className="absolute top-1.5 left-1.5 bg-black/60 backdrop-blur text-white text-[9px] px-1.5 py-0.5 rounded-full flex items-center gap-1">
                        <Film className="w-2.5 h-2.5" /> Live
                      </div>
                    )}
                    <button onClick={() => removePreview(i)}
                      className="absolute top-1.5 right-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full w-5 h-5 flex items-center justify-center transition-colors"><X className="w-3 h-3" /></button>
                  </div>
                ))}
                {/* Add more button */}
                <button onClick={() => fileRef.current?.click()}
                  className="aspect-square border-2 border-dashed border-hairline rounded-lg flex flex-col items-center justify-center gap-1 hover:border-primary/40 hover:bg-primary/[0.02] transition-all">
                  <Plus className="w-5 h-5 text-muted-soft" />
                  <span className="text-[10px] text-muted-soft">{previews.length} 张</span>
                </button>
              </div>
            )}

            {/* Initial upload button */}
            {!loading && previews.length === 0 && (
              <button onClick={() => fileRef.current?.click()}
                className="w-full aspect-[4/3] border-2 border-dashed border-hairline rounded-xl flex flex-col items-center justify-center gap-3 hover:border-primary/40 hover:bg-primary/[0.02] transition-all">
                <Upload className="w-8 h-8 text-muted-soft" />
                <span className="text-sm text-muted">点击上传照片（支持多选）</span>
                <span className="text-[11px] text-muted-soft">JPG / PNG / HEIC / Live Photo</span>
              </button>
            )}
          </div>

          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">标题</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="给这些照片起个名字" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          </div>

          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">日期</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          </div>

          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">描述（选填）</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="写下关于这些照片的故事..." rows={3}
              className="w-full px-4 py-3 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none resize-none" />
          </div>
        </div>

        <button onClick={handleSave} disabled={loading} className="w-full h-12 rounded-none bg-[#2f5a4b] text-[#f7f7f1] text-sm font-medium hover:bg-[#263f35] transition-colors disabled:opacity-60 mt-6">
          保存 {previews.length > 0 ? `${previews.length} 张` : ''}照片
        </button>
      </div>
    </div>
  )
}
