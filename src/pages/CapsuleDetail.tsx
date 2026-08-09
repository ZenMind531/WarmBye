import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mic, Video, Trash2, CheckCircle, AlertCircle, Hourglass } from 'lucide-react'
import { getCapsuleById, deleteCapsule, type CapsuleItem } from '../store/capsuleStore'
import { useState, useEffect } from 'react'

const statusMap: Record<string, { icon: typeof Hourglass; label: string; color: string; bg: string }> = {
  pending: { icon: Hourglass, label: '等待中', color: '#C4875B', bg: 'rgba(196,135,91,0.12)' },
  delivered: { icon: CheckCircle, label: '已送达', color: '#5B9F6E', bg: 'rgba(91,159,110,0.12)' },
  expired: { icon: AlertCircle, label: '已过期', color: '#A8B4A8', bg: 'rgba(168,180,168,0.15)' },
}

export default function CapsuleDetail() {
  const { id } = useParams<{ id: string }>(); const nav = useNavigate()
  const [capsule, setCapsule] = useState<CapsuleItem | null>(null)

  useEffect(() => {
    if (id) { const c = getCapsuleById(id); setCapsule(c || null) }
  }, [id])

  if (!capsule) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#faf9f5' }}>
      <div className="text-center"><p className="text-muted-soft mb-4">胶囊不存在或已被删除</p><Link to="/capsule" className="text-primary text-sm font-medium">返回列表</Link></div>
    </div>
  )

  const s = statusMap[capsule.status]
  const StatusIcon = s.icon

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 sm:px-6" style={{ background: '#faf9f5' }}>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link to="/capsule" className="flex items-center gap-2 text-muted hover:text-ink transition-colors"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
          <button onClick={() => { if (confirm('确定删除这颗胶囊？')) { deleteCapsule(capsule.id); nav('/capsule') } }}
            className="text-muted-soft hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
        </div>

        {/* Type banner */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ background: capsule.type === 'voice' ? 'rgba(204,120,92,0.12)' : 'rgba(91,159,110,0.12)' }}>
            {capsule.type === 'voice' ? <Mic className="w-7 h-7 text-primary" /> : <Video className="w-7 h-7" style={{ color: '#5B9F6E' }} />}
          </div>
          <div>
            <h1 className="font-display text-2xl text-ink font-semibold">{capsule.title}</h1>
            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium mt-1" style={{ background: s.bg, color: s.color }}><StatusIcon className="w-3 h-3" />{s.label}</span>
          </div>
        </div>

        {/* Message */}
        {capsule.message && (
          <div className="bg-white rounded-2xl p-6 border border-hairline mb-4">
            <p className="text-xs text-muted-soft mb-2 font-medium">附言</p>
            <p className="text-sm text-body leading-relaxed">{capsule.message}</p>
          </div>
        )}

        {/* Info grid */}
        <div className="bg-white rounded-2xl p-6 border border-hairline">
          <div className="grid grid-cols-2 gap-4">
            <div><p className="text-xs text-muted-soft mb-1">触发规则</p><p className="text-sm text-ink font-medium">{capsule.triggerRule === 'birthday' ? '生日' : capsule.triggerRule === 'death_anniversary' ? '忌日' : capsule.triggerRule === 'spring_festival' ? '春节' : capsule.triggerRule === 'mid_autumn' ? '中秋' : capsule.triggerRule}</p></div>
            <div><p className="text-xs text-muted-soft mb-1">重复方式</p><p className="text-sm text-ink font-medium">{capsule.repeatType === 'yearly' ? '每年' : capsule.repeatType === 'monthly' ? '每月' : '仅一次'}</p></div>
            <div><p className="text-xs text-muted-soft mb-1">下次推送</p><p className="text-sm text-ink font-medium">{capsule.nextTriggerDate}</p></div>
            <div><p className="text-xs text-muted-soft mb-1">已推送</p><p className="text-sm text-ink font-medium">{capsule.deliveryCount} 次</p></div>
          </div>
        </div>

        <p className="text-center text-[11px] text-muted-soft mt-6">创建于 {capsule.createdAt}</p>
      </div>
    </div>
  )
}
