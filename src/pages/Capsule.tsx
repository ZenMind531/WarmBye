import { useState, useEffect } from 'react'
import { ArrowLeft, Plus, Clock, Mic, Video, ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getCapsules, type CapsuleItem } from '../store/capsuleStore'

const statusLabels: Record<string, { text: string; color: string; bg: string }> = {
  pending: { text: '等待中', color: '#C4875B', bg: 'rgba(196,135,91,0.12)' },
  delivered: { text: '已送达', color: '#5B9F6E', bg: 'rgba(91,159,110,0.12)' },
  expired: { text: '已过期', color: '#A8B4A8', bg: 'rgba(168,180,168,0.15)' },
}

export default function Capsule() {
  const [capsules, setCapsules] = useState<CapsuleItem[]>([])

  useEffect(() => { setCapsules(getCapsules()) }, [])

  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8" style={{ background: '#faf9f5' }}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2 text-muted hover:text-ink transition-colors"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
          <h1 className="font-display text-2xl sm:text-3xl text-ink font-semibold">时光胶囊</h1>
          <Link to="/capsule/create" className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-primary-active transition-colors"><Plus className="w-5 h-5" /></Link>
        </div>

        {capsules.length === 0 ? (
          <div className="text-center py-32">
            <div className="text-6xl mb-4">💊</div>
            <p className="text-ink font-display text-xl mb-2">还没有时光胶囊</p>
            <p className="text-muted-soft text-sm mb-6">创建第一颗胶囊，把心声寄给未来</p>
            <Link to="/capsule/create" className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-primary-active transition-colors"><Plus className="w-4 h-4" /> 创建胶囊</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {capsules.map(c => {
              const s = statusLabels[c.status]
              return (
                <Link key={c.id} to={`/capsule/${c.id}`} className="block bg-white rounded-xl p-5 border border-hairline hover:shadow-md transition-shadow">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                      style={{ background: c.type === 'voice' ? 'rgba(204,120,92,0.1)' : 'rgba(91,159,110,0.1)' }}>
                      {c.type === 'voice' ? <Mic className="w-5 h-5 text-primary" /> : <Video className="w-5 h-5" style={{ color: '#5B9F6E' }} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-display text-lg text-ink font-medium">{c.title}</h3>
                          {c.message && <p className="text-xs text-body mt-1 line-clamp-1">{c.message}</p>}
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0" style={{ background: s.bg, color: s.color }}>{s.text}</span>
                      </div>
                      <div className="flex items-center gap-4 mt-3 text-xs text-muted-soft">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {c.nextTriggerDate}</span>
                        <span>{c.repeatType === 'yearly' ? '每年' : c.repeatType === 'monthly' ? '每月' : '仅一次'} · 已推送 {c.deliveryCount} 次</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-soft shrink-0 mt-1" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
