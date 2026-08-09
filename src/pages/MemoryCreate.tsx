import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload, X } from 'lucide-react'
import { saveMemory } from '../store/memoryStore'

export default function MemoryCreate() {
  const nav = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('')
  const [desc, setDesc] = useState('')
  const [preview, setPreview] = useState<string | null>(null)
  const [error, setError] = useState('')

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('请选择图片文件')
    const reader = new FileReader()
    reader.onload = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
    setError('')
  }

  const handleSave = () => {
    setError('')
    if (!title.trim()) return setError('请输入照片标题')
    if (!preview) return setError('请选择一张照片')
    saveMemory({
      id: Date.now().toString(36),
      title: title.trim(),
      date: date || new Date().toISOString().split('T')[0],
      desc: desc.trim(),
      src: preview,
      createdAt: new Date().toISOString().split('T')[0],
    })
    nav('/memory')
  }

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 sm:px-6" style={{ background: '#faf9f5' }}>
      <div className="max-w-lg mx-auto">
        <Link to="/memory" className="inline-flex items-center gap-2 text-muted hover:text-ink transition-colors mb-6"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
        <h1 className="font-display text-2xl text-ink font-semibold mb-6">添加照片</h1>

        {error && <div className="text-xs text-red-500 mb-4 bg-red-50 px-4 py-3 rounded-xl">{error}</div>}

        <div className="bg-white rounded-2xl p-6 border border-hairline space-y-5">
          {/* Photo upload */}
          <div>
            <label className="text-xs text-muted font-medium mb-2 block">照片</label>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
            {preview ? (
              <div className="relative rounded-xl overflow-hidden">
                <img src={preview} alt="预览" className="w-full aspect-[4/3] object-cover" />
                <button onClick={() => { setPreview(null); if (fileRef.current) fileRef.current.value = '' }}
                  className="absolute top-3 right-3 bg-black/50 hover:bg-black/70 text-white rounded-full w-8 h-8 flex items-center justify-center transition-colors"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <button onClick={() => fileRef.current?.click()}
                className="w-full aspect-[4/3] border-2 border-dashed border-hairline rounded-xl flex flex-col items-center justify-center gap-3 hover:border-primary/40 hover:bg-primary/[0.02] transition-all">
                <Upload className="w-8 h-8 text-muted-soft" />
                <span className="text-sm text-muted">点击上传照片</span>
                <span className="text-[11px] text-muted-soft">支持 JPG、PNG</span>
              </button>
            )}
          </div>

          {/* Title */}
          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">标题</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="给这张照片起个名字" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          </div>

          {/* Date */}
          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">日期</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          </div>

          {/* Description */}
          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">描述（选填）</label>
            <textarea value={desc} onChange={e => setDesc(e.target.value)} placeholder="写下关于这张照片的故事..." rows={3}
              className="w-full px-4 py-3 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none resize-none" />
          </div>
        </div>

        <button onClick={handleSave} className="w-full h-12 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-active transition-colors mt-6">
          保存照片
        </button>
      </div>
    </div>
  )
}
