import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload, X, Film, Plus } from 'lucide-react'
import { saveMemory } from '../store/memoryStore'
import { uploadFile } from '../api'
import { compressPhoto, fileToPreview, type PreviewItem } from '../media/fileProcessing'
import NarrativePromptCard from '../components/NarrativePromptCard'
import { appendPromptToDraft } from '../store/narrativePrompts'

function todayLocalDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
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
    setError('')
    setLoading(true)
    const results: PreviewItem[] = []

    for (const file of files) {
      try {
        results.push(await fileToPreview(file))
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : '图片解析失败'
        setError(prev => (prev ? `${prev}；${msg}` : msg))
      }
    }

    if (!results.length && !previews.length) {
      setError(prev => prev || '没有可识别的图片文件')
    } else if (results.length) {
      setPreviews(prev => [...prev, ...results])
    }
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
        const image = await compressPhoto(preview.image)
        const imageUrl = await uploadFile(image, 'memory', `${preview.file.name.replace(/\.[^.]+$/, '')}.jpg`)
        const videoUrl = preview.video ? await uploadFile(preview.video, 'memory', 'live-motion.mp4') : undefined
        await saveMemory({
          title: title.trim(),
          date: date || todayLocalDate(),
          desc: desc.trim(),
          src: imageUrl,
          isLive: preview.isLive,
          videoSrc: videoUrl,
        })
      }
      nav('/memory')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '保存失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="memory-create-page min-h-screen px-4 pb-20 pt-28 sm:px-6" style={{ background: '#f1f1ea' }}>
      <div className="mx-auto max-w-2xl">
        <Link to="/memory" className="mb-6 inline-flex items-center gap-2 text-muted transition-colors hover:text-ink">
          <ArrowLeft className="h-4 w-4" />
          <span className="text-sm">返回</span>
        </Link>
        <h1 className="mb-6 font-display text-2xl font-semibold text-ink">添加照片</h1>

        {error && <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-xs text-red-600">{error}</div>}

        <div className="memory-create-form space-y-5 border border-[#26372e]/20 bg-[#f1f1ea] p-5 sm:p-8">
          <div>
            <label className="mb-2 block text-xs font-medium text-muted">照片（可多选）</label>
            <input ref={fileRef} type="file" accept="image/*,.livp,.heic,.heif" multiple onChange={handleFiles} className="hidden" />

            {loading && (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-hairline">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                <span className="text-sm text-muted">处理中...</span>
              </div>
            )}

            {previews.length > 0 && (
              <div className="mb-3 grid grid-cols-3 gap-2">
                {previews.map((p, i) => (
                  <div key={i} className="relative aspect-square overflow-hidden rounded-lg bg-[#f5f0e8]">
                    <img src={p.src} alt="" className="h-full w-full object-cover" />
                    {p.isLive && (
                      <div className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-black/60 px-1.5 py-0.5 text-[9px] text-white backdrop-blur">
                        <Film className="h-2.5 w-2.5" /> Live
                      </div>
                    )}
                    <button
                      onClick={() => removePreview(i)}
                      className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={() => fileRef.current?.click()}
                  className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-hairline transition-all hover:border-primary/40 hover:bg-primary/[0.02]"
                >
                  <Plus className="h-5 w-5 text-muted-soft" />
                  <span className="text-[10px] text-muted-soft">{previews.length} 张</span>
                </button>
              </div>
            )}

            {!loading && previews.length === 0 && (
              <button
                onClick={() => fileRef.current?.click()}
                className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-hairline transition-all hover:border-primary/40 hover:bg-primary/[0.02]"
              >
                <Upload className="h-8 w-8 text-muted-soft" />
                <span className="text-sm text-muted">点击上传照片（支持多选）</span>
                <span className="text-[11px] text-muted-soft">JPG / PNG / WebP / HEIC / Live Photo</span>
              </button>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">标题</label>
            <input
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="给这些照片起个名字"
              className="h-11 w-full rounded-xl border border-hairline bg-[#f8f7f4] px-4 text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">日期</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-hairline bg-[#f8f7f4] px-4 text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">描述（选填）</label>
            <div className="mb-2.5">
              <NarrativePromptCard scene="memory" onApply={prompt => setDesc(prev => appendPromptToDraft(prev, prompt))} />
            </div>
            <textarea
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="写下关于这些照片的故事..."
              rows={4}
              className="w-full resize-none rounded-xl border border-hairline bg-[#f8f7f4] px-4 py-3 text-sm focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <button
          onClick={() => void handleSave()}
          disabled={loading}
          className="mt-6 h-12 w-full rounded-none bg-[#2f5a4b] text-sm font-medium text-[#f7f7f1] transition-colors hover:bg-[#263f35] disabled:opacity-60"
        >
          {loading ? '正在保存…' : `保存 ${previews.length > 0 ? `${previews.length} 张` : ''}照片`}
        </button>
      </div>
    </div>
  )
}
