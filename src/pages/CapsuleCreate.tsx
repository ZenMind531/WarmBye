import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Mic, Video } from 'lucide-react'
import { saveCapsule, type CapsuleItem } from '../store/capsuleStore'

const triggerOptions = ['生日', '忌日', '春节', '中秋', '自定义']
const repeatOptions = ['每年', '仅一次', '每月']

export default function CapsuleCreate() {
  const nav = useNavigate()
  const [title, setTitle] = useState('')
  const [type, setType] = useState<'voice' | 'video'>('voice')
  const [message, setMessage] = useState('')
  const [triggerRule, setTriggerRule] = useState('birthday')
  const [triggerDate, setTriggerDate] = useState('')
  const [repeatType, setRepeatType] = useState('yearly')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async () => {
    setError('')
    if (!title.trim()) return setError('请输入胶囊名称')
    setLoading(true)

    const capsule: CapsuleItem = {
      id: Date.now().toString(36),
      title: title.trim(),
      type,
      message: message.trim(),
      triggerRule: triggerRule === '自定义' ? 'custom' : ['birthday', 'death_anniversary', 'spring_festival', 'mid_autumn', 'custom'][triggerOptions.indexOf(triggerRule)],
      triggerDate,
      repeatType: ['yearly', 'once', 'monthly'][repeatOptions.indexOf(repeatType)],
      status: 'pending',
      deliveryCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
      nextTriggerDate: triggerDate || '待设定',
    }

    saveCapsule(capsule)
    nav('/capsule')
  }

  return (
    <div className="min-h-screen pt-20 pb-20 px-4 sm:px-6" style={{ background: '#faf9f5' }}>
      <div className="max-w-lg mx-auto">
        <Link to="/capsule" className="inline-flex items-center gap-2 text-muted hover:text-ink transition-colors mb-6"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
        <h1 className="font-display text-2xl text-ink font-semibold mb-6">封存一颗时光胶囊</h1>

        {error && <div className="text-xs text-red-500 mb-4 bg-red-50 px-4 py-3 rounded-xl">{error}</div>}

        <div className="bg-white rounded-2xl p-6 border border-hairline space-y-5">
          {/* Title */}
          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">胶囊名称</label>
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="给这颗胶囊起个名字" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          </div>

          {/* Type */}
          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">类型</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { t: 'voice' as const, icon: Mic, label: '录音胶囊', desc: '录一段语音' },
                { t: 'video' as const, icon: Video, label: '视频胶囊', desc: '录一段视频' },
              ].map(o => (
                <button key={o.t} onClick={() => setType(o.t)}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all"
                  style={{ borderColor: type === o.t ? '#cc785c' : '#e6dfd8', background: type === o.t ? 'rgba(204,120,92,0.06)' : '#faf9f5' }}>
                  <o.icon className="w-6 h-6" style={{ color: type === o.t ? '#cc785c' : '#A8B4A8' }} />
                  <span className="text-sm font-medium" style={{ color: type === o.t ? '#141413' : '#8e8b82' }}>{o.label}</span>
                  <span className="text-[11px]" style={{ color: type === o.t ? '#a9583e' : '#A8B4A8' }}>{o.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">附言（选填）</label>
            <textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="想说给家人的话..." rows={3}
              className="w-full px-4 py-3 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none resize-none" />
          </div>

          {/* Trigger */}
          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">触发规则</label>
            <div className="flex gap-2 flex-wrap mb-3">
              {triggerOptions.map(o => (
                <button key={o} onClick={() => setTriggerRule(o)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-colors"
                  style={{ background: triggerRule === o ? 'rgba(204,120,92,0.15)' : '#f5f0e8', color: triggerRule === o ? '#a9583e' : '#8e8b82' }}>{o}</button>
              ))}
            </div>
            {triggerRule === '自定义' && (
              <input type="date" value={triggerDate} onChange={e => setTriggerDate(e.target.value)}
                className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
            )}
          </div>

          {/* Repeat */}
          <div>
            <label className="text-xs text-muted font-medium mb-1.5 block">重复</label>
            <div className="flex gap-2">
              {repeatOptions.map(o => (
                <button key={o} onClick={() => setRepeatType(o)}
                  className="px-4 py-1.5 rounded-full text-xs font-medium transition-colors"
                  style={{ background: repeatType === o ? 'rgba(204,120,92,0.15)' : '#f5f0e8', color: repeatType === o ? '#a9583e' : '#8e8b82' }}>{o}</button>
              ))}
            </div>
          </div>
        </div>

        <button onClick={handleCreate} disabled={loading}
          className="w-full h-12 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-active transition-colors disabled:opacity-60 mt-6">
          💊 封存胶囊
        </button>
      </div>
    </div>
  )
}
