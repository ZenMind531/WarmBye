import { useEffect, useState } from 'react'
import { ArrowLeft, Clock3, LockKeyhole, Plus, UnlockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getCapsules, type CapsuleItem } from '../store/capsuleStore'

function statusOf(capsule: CapsuleItem) {
  return capsule.status === 'sealed'
    ? { label: '仍在封存', icon: LockKeyhole, color: '#65746a' }
    : capsule.status === 'ready'
      ? { label: '可以开启', icon: UnlockKeyhole, color: '#2f5a4b' }
      : { label: '已经开启', icon: UnlockKeyhole, color: '#65746a' }
}

function dateTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long', timeStyle: 'short' }).format(date)
}

export default function Capsule() {
  const [capsules, setCapsules] = useState<CapsuleItem[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    getCapsules()
      .then(setCapsules)
      .catch(err => setError(err instanceof Error ? err.message : '胶囊读取失败，请稍后重试'))
  }, [])

  return (
    <main className="min-h-screen bg-[#f1f1ea] px-5 pb-20 pt-24 text-[#26372e] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-start justify-between gap-4 border-b border-[#26372e]/25 pb-8">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]">
              <ArrowLeft className="h-4 w-4" /> 回到首页
            </Link>
            <p className="mt-10 text-xs tracking-[0.2em] text-[#65746a]">TIME CAPSULES</p>
            <h1 className="mt-4 font-display text-4xl font-normal tracking-[-0.04em] sm:text-5xl">给未来的信。</h1>
          </div>
          <Link to="/capsule/create" className="mt-1 inline-flex min-h-11 shrink-0 items-center gap-2 bg-[#2f5a4b] px-3 text-sm text-[#f7f7f1]">
            <Plus className="h-4 w-4" /> 封存
          </Link>
        </header>

        {error && <p className="mt-5 text-sm text-[#8a5144]">{error}</p>}

        {capsules.length === 0 ? (
          <div className="py-28">
            <p className="font-display text-3xl font-normal">还没有信被交给未来。</p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#65746a]">选一个日子，把现在的声音、影像或文字暂时封起来。</p>
            <Link to="/capsule/create" className="mt-8 inline-flex border-b border-[#26372e] pb-1 text-sm">
              写下第一封 <Plus className="ml-2 h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-[#26372e]/15">
            {capsules.map(capsule => {
              const state = statusOf(capsule)
              const Icon = state.icon
              return (
                <Link
                  key={capsule.id}
                  to={`/capsule/${capsule.id}`}
                  className="grid gap-4 py-7 transition-colors hover:bg-[#e6e9df] sm:grid-cols-[1fr_auto] sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs" style={{ color: state.color }}>
                      <Icon className="h-3.5 w-3.5" />
                      {state.label}
                    </div>
                    <h2 className="mt-3 font-display text-2xl font-normal">{capsule.title}</h2>
                    {capsule.status === 'opened' && capsule.message ? (
                      <p className="mt-2 line-clamp-1 max-w-xl text-sm text-[#65746a]">{capsule.message}</p>
                    ) : (
                      <p className="mt-2 text-xs text-[#829087]">
                        {capsule.status === 'ready' ? '已到开启时刻，点击进入开启' : '内容将在开启后呈现'}
                      </p>
                    )}
                  </div>
                  <p className="flex items-center gap-2 text-sm text-[#65746a]">
                    <Clock3 className="h-4 w-4" /> {dateTime(capsule.unlockAt)}
                  </p>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
