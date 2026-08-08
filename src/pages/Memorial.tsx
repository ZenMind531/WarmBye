import { ArrowLeft, ArrowRight, Package } from 'lucide-react'
import { Link } from 'react-router-dom'

const products = [
  { id: 'book', icon: '📖', title: '纪念册', desc: '精选照片与文字，排版成精美纪念册。硬壳精装，A4 开本，80 页起。', price: '¥199', features: ['硬壳精装封面', 'A4 横版/竖版可选', '80-200 页可选', '覆膜保护'] },
  { id: 'card', icon: '💳', title: '二维码纪念卡', desc: 'NFC 芯片 + 二维码，扫码即看记忆。随身携带，永不褪色。', price: '¥29', features: ['NFC 芯片嵌入', '支持图文视频', '金属/木质可选', '精美礼盒包装'] },
  { id: 'frame', icon: '🖼️', title: '定制相框', desc: '高品质实木相框，内置电子墨水屏循环播放照片。', price: '¥89', features: ['实木边框', '电子墨水屏', 'WiFi 远程更新', '内置电池续航 6 月'] },
]

const orders = [
  { id: 'WB20240801', product: '纪念册', status: '已发货', date: '2024-08-01', amount: 199 },
  { id: 'WB20240715', product: '二维码纪念卡 x2', status: '已完成', date: '2024-07-15', amount: 58 },
]

const statusColors: Record<string, string> = { '已发货': '#5B7F5E', '已完成': '#A8B4A8', '制作中': '#cc785c' }

export default function Memorial() {
  return (
    <div className="min-h-screen pt-24 pb-20 px-4 sm:px-6 lg:px-8" style={{ background: '#faf9f5' }}>
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link to="/" className="flex items-center gap-2 text-muted hover:text-ink transition-colors"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
          <h1 className="font-display text-2xl sm:text-3xl text-ink font-semibold">实体纪念</h1>
          <div className="w-10" />
        </div>

        {/* Products */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {products.map(p => (
            <div key={p.id} className="bg-white rounded-xl p-6 border border-hairline flex flex-col">
              <div className="text-4xl mb-3">{p.icon}</div>
              <h3 className="font-display text-xl text-ink font-medium">{p.title}</h3>
              <p className="text-sm text-body mt-2 leading-relaxed flex-1">{p.desc}</p>
              <ul className="mt-4 space-y-1.5 mb-4">
                {p.features.map(f => <li key={f} className="text-xs text-muted-soft flex items-center gap-1.5"><span className="w-1 h-1 rounded-full bg-primary" />{f}</li>)}
              </ul>
              <div className="flex items-center justify-between pt-4 border-t border-hairline">
                <span className="font-display text-xl text-ink font-semibold">{p.price}<span className="text-xs text-muted-soft font-sans font-normal"> 起</span></span>
                <Link to={`/memorial/order/${p.id}`} className="flex items-center gap-1.5 bg-primary text-white px-4 py-2 rounded-full text-xs font-medium hover:bg-primary-active transition-colors">下单 <ArrowRight className="w-3.5 h-3.5" /></Link>
              </div>
            </div>
          ))}
        </div>

        {/* Orders */}
        {orders.length > 0 && (
          <div>
            <h3 className="font-display text-lg text-ink font-medium mb-4 flex items-center gap-2"><Package className="w-4 h-4 text-primary" /> 我的订单</h3>
            <div className="space-y-2">
              {orders.map(o => (
                <div key={o.id} className="bg-white rounded-xl p-4 border border-hairline flex items-center justify-between">
                  <div>
                    <p className="text-sm text-ink font-medium">{o.product}</p>
                    <p className="text-xs text-muted-soft mt-0.5">{o.id} · {o.date}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium" style={{ color: statusColors[o.status] }}>{o.status}</span>
                    <p className="text-sm text-ink font-medium mt-0.5">¥{o.amount}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
