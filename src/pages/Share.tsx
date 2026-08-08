import { ArrowLeft, Plus, Users, MessageCircle, Crown } from 'lucide-react'
import { Link } from 'react-router-dom'

const deceased = [
  { id: 1, name: '陈国栋', relation: '父亲', dates: '1942 - 2023', avatar: 'https://picsum.photos/seed/chen/200/200', members: 8 },
  { id: 2, name: '李秀兰', relation: '母亲', dates: '1945 - 2024', avatar: 'https://picsum.photos/seed/li/200/200', members: 6 },
]

const messages = [
  { id: 1, user: '陈小明', content: '爸，今天路过你最爱去的那家面馆，进去吃了一碗。还是那个味道。想你了。', time: '2 小时前' },
  { id: 2, user: '陈小红', content: '今天翻到你年轻时的照片，真帅啊。', time: '昨天 14:30' },
  { id: 3, user: '李明', content: '陈叔，您教我的那些道理，我一直记在心里。', time: '3 天前' },
]

export default function Share() {
  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8" style={{ background: '#faf9f5' }}>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2 text-muted hover:text-ink transition-colors"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
          <h1 className="font-display text-2xl sm:text-3xl text-ink font-semibold">共忆空间</h1>
          <Link to="/share/create" className="bg-primary text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-primary-active transition-colors"><Plus className="w-5 h-5" /></Link>
        </div>

        {/* Deceased Cards */}
        {deceased.map(d => (
          <Link key={d.id} to={`/share/${d.id}`} className="block bg-white rounded-xl p-5 border border-hairline hover:shadow-md transition-shadow mb-3">
            <div className="flex items-center gap-4">
              <img src={d.avatar} alt={d.name} className="w-16 h-16 rounded-xl object-cover" />
              <div className="flex-1">
                <div className="flex items-center gap-2"><h3 className="font-display text-lg text-ink font-medium">{d.name}</h3><span className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(204,120,92,0.12)', color: '#a9583e' }}>{d.relation}</span></div>
                <p className="text-xs text-muted-soft mt-1">{d.dates}</p>
                <div className="flex items-center gap-1 mt-2 text-xs text-muted-soft"><Users className="w-3 h-3" /> {d.members} 位家人在此共缅</div>
              </div>
              <Crown className="w-4 h-4 text-primary" />
            </div>
          </Link>
        ))}

        {/* Recent messages */}
        <div className="mt-8">
          <h3 className="font-display text-lg text-ink font-medium mb-4">最近留言</h3>
          <div className="space-y-3">
            {messages.map(m => (
              <div key={m.id} className="bg-white rounded-xl p-4 border border-hairline">
                <div className="flex items-center gap-2 mb-2"><span className="font-medium text-sm text-ink">{m.user}</span><span className="text-xs text-muted-soft">{m.time}</span></div>
                <p className="text-sm text-body leading-relaxed">{m.content}</p>
                <div className="flex items-center gap-1 mt-3 text-xs text-primary"><MessageCircle className="w-3 h-3" /> 回复</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
