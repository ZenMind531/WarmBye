import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../store/auth'

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    setError('')
    if (!name || !phone || !password) return setError('请填写所有字段')
    if (phone.length < 11) return setError('请输入正确的手机号')
    if (password.length < 8) return setError('密码至少需要 8 位')
    setLoading(true)
    try { await register(name, phone, password); nav('/') } catch (registerError: unknown) { setError(registerError instanceof Error ? registerError.message : '注册失败，请稍后重试') } finally { setLoading(false) }
  }

  return <main className="min-h-screen bg-[#f1f1ea] px-5 pb-20 pt-24 text-[#26372e] sm:px-8"><div className="mx-auto max-w-5xl"><Link to="/" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]"><ArrowLeft className="h-4 w-4" /> 返回首页</Link><section className="mt-12 grid border-y border-[#26372e]/20 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-16"><div><p className="text-xs tracking-[0.22em] text-[#65746a]">CREATE A PRIVATE SPACE</p><h1 className="mt-5 font-display text-5xl font-normal tracking-[-0.04em] sm:text-6xl">从这一刻起，<br />慢慢收好时光。</h1><p className="mt-6 max-w-sm text-sm leading-7 text-[#65746a]">创建一个私密的记忆空间，把值得回看的片段安静地留在这里。</p></div><div className="mt-12 border-t border-[#26372e]/20 pt-8 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0"><p className="text-sm font-medium">创建账号</p>{error && <p role="alert" className="mt-5 border border-[#8a5144]/25 bg-[#eee1d9] px-4 py-3 text-sm text-[#753d33]">{error}</p>}<div className="mt-6 space-y-5"><label className="block text-xs tracking-[0.14em] text-[#65746a]">你的名字<input value={name} onChange={event => setName(event.target.value)} onKeyDown={event => event.key === 'Enter' && void handleRegister()} autoComplete="name" placeholder="如何称呼你" className="mt-3 h-12 w-full border border-[#26372e]/30 bg-[#fafaf5] px-4 text-base tracking-normal outline-none placeholder:text-[#829087] focus:border-[#2f5a4b] focus:ring-4 focus:ring-[#2f5a4b]/15" /></label><label className="block text-xs tracking-[0.14em] text-[#65746a]">手机号<input type="tel" value={phone} onChange={event => setPhone(event.target.value)} onKeyDown={event => event.key === 'Enter' && void handleRegister()} autoComplete="tel" placeholder="请输入手机号" className="mt-3 h-12 w-full border border-[#26372e]/30 bg-[#fafaf5] px-4 text-base tracking-normal outline-none placeholder:text-[#829087] focus:border-[#2f5a4b] focus:ring-4 focus:ring-[#2f5a4b]/15" /></label><label className="block text-xs tracking-[0.14em] text-[#65746a]">设置密码<input type="password" value={password} onChange={event => setPassword(event.target.value)} onKeyDown={event => event.key === 'Enter' && void handleRegister()} autoComplete="new-password" placeholder="至少 8 位" className="mt-3 h-12 w-full border border-[#26372e]/30 bg-[#fafaf5] px-4 text-base tracking-normal outline-none placeholder:text-[#829087] focus:border-[#2f5a4b] focus:ring-4 focus:ring-[#2f5a4b]/15" /></label><button onClick={() => void handleRegister()} disabled={loading} className="h-12 w-full bg-[#2f5a4b] px-5 text-sm text-[#f7f7f1] hover:bg-[#263f35] disabled:opacity-60">{loading ? '创建中…' : '创建账号'}</button></div><p className="mt-7 text-sm text-[#65746a]">已经有账号？ <Link to="/login" className="border-b border-[#26372e] pb-0.5 text-[#26372e] hover:border-[#2f5a4b]">去登录</Link></p></div></section></div></main>
}
