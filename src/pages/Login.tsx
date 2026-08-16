import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../store/auth'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    setError('')
    if (!phone || !password) return setError('请填写手机号和密码')
    setLoading(true)
    try { await login(phone, password); nav('/') } catch (loginError: unknown) { setError(loginError instanceof Error ? loginError.message : '登录失败，请稍后重试') } finally { setLoading(false) }
  }

  return <main className="min-h-screen bg-[#f1f1ea] px-5 pb-20 pt-24 text-[#26372e] sm:px-8"><div className="mx-auto max-w-5xl"><Link to="/" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]"><ArrowLeft className="h-4 w-4" /> 返回首页</Link><section className="mt-12 grid border-y border-[#26372e]/20 py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-16"><div><p className="text-xs tracking-[0.22em] text-[#65746a]">WELCOME BACK</p><h1 className="mt-5 font-display text-5xl font-normal tracking-[-0.04em] sm:text-6xl">回来看看，<br />也继续留下。</h1><p className="mt-6 max-w-sm text-sm leading-7 text-[#65746a]">登录后，你可以继续整理属于自己的影像、文字与时光胶囊。</p></div><div className="mt-12 border-t border-[#26372e]/20 pt-8 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0"><p className="text-sm font-medium">登录账号</p>{error && <p role="alert" className="mt-5 border border-[#8a5144]/25 bg-[#eee1d9] px-4 py-3 text-sm text-[#753d33]">{error}</p>}<div className="mt-6 space-y-5"><label className="block text-xs tracking-[0.14em] text-[#65746a]">手机号<input type="tel" value={phone} onChange={event => setPhone(event.target.value)} onKeyDown={event => event.key === 'Enter' && void handleLogin()} autoComplete="tel" placeholder="请输入手机号" className="mt-3 h-12 w-full border border-[#26372e]/30 bg-[#fafaf5] px-4 text-base tracking-normal outline-none placeholder:text-[#829087] focus:border-[#2f5a4b] focus:ring-4 focus:ring-[#2f5a4b]/15" /></label><label className="block text-xs tracking-[0.14em] text-[#65746a]">密码<div className="relative mt-3"><input type={showPassword ? 'text' : 'password'} value={password} onChange={event => setPassword(event.target.value)} onKeyDown={event => event.key === 'Enter' && void handleLogin()} autoComplete="current-password" placeholder="请输入密码" className="h-12 w-full border border-[#26372e]/30 bg-[#fafaf5] px-4 pr-12 text-base tracking-normal outline-none placeholder:text-[#829087] focus:border-[#2f5a4b] focus:ring-4 focus:ring-[#2f5a4b]/15" /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? '隐藏密码' : '显示密码'} className="absolute right-1 top-1 h-10 w-10 p-0 text-[#65746a] hover:text-[#26372e]">{showPassword ? <EyeOff className="mx-auto h-4 w-4" /> : <Eye className="mx-auto h-4 w-4" />}</button></div></label><button onClick={() => void handleLogin()} disabled={loading} className="h-12 w-full bg-[#2f5a4b] px-5 text-sm text-[#f7f7f1] hover:bg-[#263f35] disabled:opacity-60">{loading ? '登录中…' : '登录'}</button></div><p className="mt-7 text-sm text-[#65746a]">还没有账号？ <Link to="/register" className="border-b border-[#26372e] pb-0.5 text-[#26372e] hover:border-[#2f5a4b]">创建账号</Link></p></div></section></div></main>
}
