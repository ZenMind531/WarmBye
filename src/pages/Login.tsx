import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye } from 'lucide-react'
import { useAuth } from '../store/auth'

export default function Login() {
  const { login } = useAuth(); const nav = useNavigate()
  const [phone, setPhone] = useState(''); const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false); const [error, setError] = useState(''); const [loading, setLoading] = useState(false)

  const handle = async () => {
    setError('')
    if (!phone || !password) return setError('请填写手机号和密码')
    setLoading(true)
    try { await login(phone, password); nav('/') }
    catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: '#faf9f5' }}>
      <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 w-full max-w-sm" style={{ fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif" }}>
        <Link to="/" className="inline-flex items-center gap-2 text-muted hover:text-ink transition-colors mb-6"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回首页</span></Link>
        <h2 className="font-display text-2xl text-ink font-semibold mb-1">欢迎回来</h2>
        <p className="text-sm text-muted-soft mb-4">登录你的时光告别账号</p>
        <div className="text-[11px] text-muted-soft mb-3 bg-[#f5f0e8] px-3 py-2 rounded-lg">
          体验账号：<span className="text-ink font-medium">13800000000</span>　密码：<span className="text-ink font-medium">123456</span>
        </div>
        <button onClick={async () => { try { await login('13800000000', '123456'); nav('/') } catch(e: any) { setError(e.message) } }}
          className="w-full h-10 text-primary text-sm font-medium rounded-lg border border-primary/30 hover:bg-primary/5 transition-colors mb-3">
          一键体验
        </button>
        {error && <div className="text-xs text-red-500 mb-4 bg-red-50 px-3 py-2 rounded-lg">{error}</div>}
        <div className="space-y-3">
          <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} onKeyDown={e => e.key === 'Enter' && handle()} placeholder="手机号" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
          <div className="relative">
            <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handle()} placeholder="密码" className="w-full h-11 px-4 pr-10 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
            <button onClick={() => setShowPw(!showPw)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-soft hover:text-ink"><Eye className="w-4 h-4" /></button>
          </div>
          <button onClick={handle} disabled={loading} className="w-full h-11 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-active transition-colors disabled:opacity-60">{loading ? '请稍候...' : '登录'}</button>
        </div>
        <p className="text-center text-xs text-muted mt-5">还没有账号？<Link to="/register" className="text-primary font-medium hover:underline ml-1">去注册</Link></p>
      </div>
    </div>
  )
}
