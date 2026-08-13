import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../store/auth'

export default function Register() {
  const { register } = useAuth(); const nav = useNavigate()
  const [name, setName] = useState(''); const [phone, setPhone] = useState('')
  const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false)

  const handle = async () => {
    setError('')
    if (!name || !phone || !password) return setError('请填写所有字段')
    if (phone.length < 11) return setError('请输入正确的手机号')
      if (password.length < 8) return setError('密码至少 8 位')
    setLoading(true)
    try { await register(name, phone, password); nav('/') }
    catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#faf9f5' }}>
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 w-full max-w-sm" style={{ fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif" }}>
        <Link to="/" className="inline-flex items-center gap-2 text-muted hover:text-ink transition-colors mb-6"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回首页</span></Link>
        <h2 className="font-display text-2xl text-ink font-semibold mb-1">创建账号</h2>
        <p className="text-sm text-muted-soft mb-6">加入时光告别，让爱永不消逝</p>
        {error && <div className="text-xs text-red-500 mb-4 bg-red-50 px-3 py-2 rounded-lg">{error}</div>}
        <div className="space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handle()} placeholder="你的名字" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} onKeyDown={e => e.key === 'Enter' && handle()} placeholder="手机号" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handle()} placeholder="至少 6 位密码" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          <button onClick={handle} disabled={loading} className="w-full h-11 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-active transition-colors disabled:opacity-60">{loading ? '请稍候...' : '注册'}</button>
        </div>
        <p className="text-center text-xs text-muted mt-5">已有账号？<Link to="/login" className="text-primary font-medium hover:underline ml-1">去登录</Link></p>
      </div>
    </div>
  )
}
