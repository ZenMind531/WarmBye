import { Fragment, useEffect, useMemo, useState } from 'react'
import { ArrowLeft, CalendarDays, ChevronRight, ImagePlus, Plus, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AuthImage, AuthVideo } from '../components/AuthMedia'
import GentleCareBanner from '../components/GentleCareBanner'
import { deleteMemory, getMemories, type MemoryItem } from '../store/memoryStore'

function formatDate(date: string) {
  const parsed = new Date(`${date}T00:00:00`)
  return Number.isNaN(parsed.getTime()) ? date : new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric' }).format(parsed)
}

export default function MemoryWall() {
  const [memories, setMemories] = useState<MemoryItem[]>([])
  const [selected, setSelected] = useState<MemoryItem | null>(null)
  const [viewedCount, setViewedCount] = useState(0)
  const [isManaging, setIsManaging] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getMemories()
      .then(items => { if (active) setMemories(items) })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : '记忆读取失败，请稍后重试') })
    return () => { active = false }
  }, [])

  useEffect(() => {
    setSelected(current => (current ? memories.find(memory => memory.id === current.id) ?? null : null))
  }, [memories])

  const memoriesByYear = useMemo(
    () =>
      memories.reduce<Record<string, MemoryItem[]>>((groups, memory) => {
        const year = memory.date?.slice(0, 4) || '未标注时间'
        groups[year] = [...(groups[year] || []), memory]
        return groups
      }, {}),
    [memories],
  )

  const handleDelete = async (memory: MemoryItem) => {
    if (!confirm(`确定删除“${memory.title}”吗？此操作无法恢复。`)) return
    try {
      await deleteMemory(memory.id)
      setMemories(items => items.filter(item => item.id !== memory.id))
      if (selected?.id === memory.id) setSelected(null)
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : '删除失败，请稍后重试')
    }
  }

  if (!memories.length && !error) {
    return (
      <main className="min-h-screen bg-[#f1f1ea] px-5 pb-16 pt-24 text-[#26372e]">
        <div className="mx-auto flex min-h-[72vh] max-w-xl flex-col justify-center border-y border-[#26372e]/15 py-12">
          <p className="text-xs tracking-[0.22em] text-[#65746a]">THE MEMORY ARCHIVE</p>
          <h1 className="mt-5 font-display text-4xl font-normal leading-tight">还没有被放进来的片段。</h1>
          <p className="mt-5 max-w-sm text-sm leading-7 text-[#65746a]">从一张照片开始。它不必完美，只要是你想留住的那一刻。</p>
          <Link to="/memory/create" className="mt-10 inline-flex min-h-12 w-fit items-center gap-2 bg-[#2f5a4b] px-5 py-3 text-sm text-[#f7f7f1] hover:bg-[#263f35]">
            <ImagePlus className="h-4 w-4" /> 添加照片
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#f1f1ea] pb-20 pt-24 text-[#26372e]">
      <header className="mx-auto flex max-w-6xl items-center justify-between border-b border-[#26372e]/15 px-5 pb-5 sm:px-8">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]">
          <ArrowLeft className="h-4 w-4" /> 回到首页
        </Link>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsManaging(value => !value)}
            aria-label="管理照片"
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-[#65746a] hover:text-[#26372e]"
          >
            <Trash2 className="h-[18px] w-[18px]" />
          </button>
          <Link to="/memory/create" aria-label="添加记忆" className="inline-flex min-h-11 items-center gap-1.5 bg-[#2f5a4b] px-3 text-sm text-[#f7f7f1] hover:bg-[#263f35]">
            <Plus className="h-4 w-4" /> 添加
          </Link>
        </div>
      </header>

      {error && <p className="mx-auto mt-4 max-w-6xl px-5 text-sm text-[#8a5144] sm:px-8">{error}</p>}

      {isManaging && (
        <section className="mx-auto mt-4 max-w-6xl border-y border-[#26372e]/15 px-5 py-5 sm:px-8">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs tracking-[0.16em] text-[#65746a]">管理</p>
              <h2 className="mt-1 font-display text-2xl font-normal">整理这本相册</h2>
            </div>
            <button onClick={() => setIsManaging(false)} aria-label="关闭管理" className="p-1 text-[#65746a]">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-5 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {memories.map(memory => (
              <div key={memory.id} className="flex items-center gap-3 border-b border-[#26372e]/10 py-2">
                <AuthImage mediaRef={memory.src} alt="" loading="lazy" decoding="async" className="h-12 w-12 object-cover grayscale-[0.12]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{memory.title}</p>
                  <p className="mt-0.5 text-xs text-[#65746a]">{memory.date}</p>
                </div>
                <button onClick={() => void handleDelete(memory)} aria-label={`删除${memory.title}`} className="p-2 text-[#8a5144] hover:text-[#652f26]">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-6xl px-5 pb-14 pt-20 sm:px-8 sm:pt-28">
        <p className="text-xs tracking-[0.22em] text-[#65746a]">PERSONAL ARCHIVE</p>
        <div className="mt-5 flex flex-col justify-between gap-5 border-b border-[#26372e]/30 pb-9 sm:flex-row sm:items-end">
          <h1 className="max-w-2xl font-display text-4xl font-normal leading-[1.06] tracking-[-0.04em] sm:text-7xl">
            留给时间的<br />一些片段。
          </h1>
          <p className="max-w-xs text-sm leading-7 text-[#65746a]">不是按上传数量排列，而是按你愿意再次想起的时刻。</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        {Object.entries(memoriesByYear)
          .sort(([first], [second]) => second.localeCompare(first))
          .map(([year, yearMemories]) => (
            <section key={year} className="grid border-t border-[#26372e]/20 py-10 md:grid-cols-[150px_1fr] md:gap-8">
              <div>
                <p className="font-display text-4xl font-normal tracking-[-0.04em]">{year}</p>
                <p className="mt-2 text-xs text-[#65746a]">{yearMemories.length} 个片段</p>
              </div>
              <div className="mt-7 grid gap-x-5 gap-y-9 sm:mt-0 sm:grid-cols-2 lg:grid-cols-3">
                {yearMemories.map(memory => (
                  <Fragment key={memory.id}>
                    <button
                      onClick={() => {
                        setSelected(memory)
                        setViewedCount(count => count + 1)
                      }}
                      className="group text-left"
                    >
                      <div className="relative overflow-hidden bg-[#d9ddd2]">
                        <AuthImage
                          mediaRef={memory.src}
                          alt={memory.title}
                          loading="lazy"
                          decoding="async"
                          className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.025]"
                        />
                        {memory.isLive && (
                          <span className="absolute bottom-3 left-3 bg-[#f1f1ea]/90 px-2 py-1 text-[10px] tracking-[0.12em] text-[#26372e]">
                            LIVE
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-3">
                        <p className="font-display text-xl font-normal">{memory.title}</p>
                        <ChevronRight className="h-4 w-4 shrink-0 text-[#65746a] transition-transform group-hover:translate-x-1" />
                      </div>
                      <p className="mt-1 text-xs text-[#65746a]">{formatDate(memory.date)}</p>
                    </button>

                    {selected?.id === memory.id && (
                      <article className="border-y border-[#26372e]/20 py-5 sm:col-span-2 lg:col-span-3">
                        <div className="grid gap-5 lg:grid-cols-[1.5fr_0.7fr] lg:gap-8">
                          <div className="bg-[#d9ddd2]">
                            {memory.videoSrc ? (
                              <AuthVideo
                                mediaRef={memory.videoSrc}
                                posterRef={memory.src}
                                controls
                                autoPlay
                                loop
                                muted
                                playsInline
                                className="aspect-[4/3] w-full object-contain"
                              />
                            ) : (
                              <AuthImage mediaRef={memory.src} alt={memory.title} decoding="async" className="aspect-[4/3] w-full object-contain" />
                            )}
                          </div>
                          <div className="flex flex-col py-2">
                            <div className="flex items-center justify-between">
                              <p className="text-xs tracking-[0.16em] text-[#65746a]">{memory.isLive ? 'LIVE MOMENT' : 'MEMORY'}</p>
                              <button onClick={() => setSelected(null)} className="text-sm text-[#65746a] hover:text-[#26372e]">
                                收起
                              </button>
                            </div>
                            <h2 className="mt-5 font-display text-3xl font-normal">{memory.title}</h2>
                            <p className="mt-2 flex items-center gap-1.5 text-sm text-[#65746a]">
                              <CalendarDays className="h-3.5 w-3.5" /> {memory.date}
                            </p>
                            {memory.desc && <p className="mt-6 whitespace-pre-wrap text-sm leading-8 text-[#415248]">{memory.desc}</p>}
                            <p className="mt-auto pt-8 text-xs leading-5 text-[#65746a]">
                              {memory.videoSrc ? '这段影像正在安静地循环播放。' : '一张照片，也足够让时间慢下来。'}
                            </p>
                          </div>
                        </div>
                      </article>
                    )}
                  </Fragment>
                ))}
              </div>
            </section>
          ))}
      </section>

      <div className="px-5 sm:px-8">
        <GentleCareBanner viewedCount={viewedCount} />
      </div>
    </main>
  )
}
