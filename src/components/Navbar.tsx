import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../store/auth'
import { User, LogOut, Eye, X } from 'lucide-react'

const items = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/memory', label: '记忆墙', icon: '🖼️' },
  { path: '/capsule', label: '时光胶囊', icon: '💊' },
  { path: '/share', label: '共忆空间', icon: '🤝' },
  { path: '/memorial', label: '实体纪念', icon: '📖' },
]

export default function Navbar() {
  const location = useLocation(); const active = location.pathname
  const { user, isAuth, login, register: registerUser, logout } = useAuth(); const nav = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showAuth, setShowAuth] = useState<'login' | 'register' | null>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const reset = () => { setName(''); setPhone(''); setPassword(''); setError(''); setLoading(false) }

  const handleLogin = async () => {
    setError('')
    if (!phone || !password) return setError('请填写手机号和密码')
    setLoading(true)
    try { await login(phone, password); setShowAuth(null); reset() }
    catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  const handleRegister = async () => {
    setError('')
    if (!name || !phone || !password) return setError('请填写所有字段')
    if (phone.length < 11) return setError('请输入正确的手机号')
    if (password.length < 6) return setError('密码至少 6 位')
    setLoading(true)
    try { await registerUser(name, phone, password); setShowAuth(null); reset() }
    catch (e: any) { setError(e.message) }
    finally { setLoading(false) }
  }

  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => { if (e.key === 'Enter') action() }

  const pillStyle: React.CSSProperties = {
    backdropFilter: 'blur(16px) saturate(180%)',
    WebkitBackdropFilter: 'blur(16px) saturate(180%)',
    background: 'rgba(250, 249, 245, 0.72)',
    border: '1px solid rgba(230, 223, 216, 0.6)',
    boxShadow: '0 8px 32px rgba(20,20,19,0.08), inset 0 1px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(255,255,255,0.2)',
    borderRadius: '999rem',
  }

  const linkStyle = (isActive: boolean): React.CSSProperties => ({
    fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif",
    color: isActive ? '#a9583e' : '#8e8b82',
    fontSize: 13, fontWeight: isActive ? 600 : 500,
    letterSpacing: '0.01em', WebkitTapHighlightColor: 'transparent',
    transition: 'color 0.25s ease, font-weight 0.25s ease',
  })

  return (
    <>
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50" style={{ width: 'calc(100% - 20px)', maxWidth: 640 }}>
        <div className="flex justify-center gap-0 sm:gap-0.5 px-1.5 sm:px-2 py-1.5 sm:py-2 relative" style={pillStyle}>
          {/* Nav links */}
          {items.map(item => {
            const isActive = active === item.path
            return (
              <Link key={item.path} to={item.path}
                className="flex items-center gap-1 sm:gap-1.5 no-underline py-2 px-1 sm:px-3 rounded-full select-none relative"
                style={linkStyle(isActive)}
                onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.color = '#141413' }}
                onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.color = '#8e8b82' }}
              >
                {isActive && <motion.div layoutId="nav-active-bg" className="absolute inset-1 rounded-full" style={{ background: 'rgba(204,120,92,0.18)' }} transition={{ type: 'spring', stiffness: 400, damping: 30 }} />}
                <span className="relative z-10" style={{ fontSize: 15, lineHeight: 1 }}>{item.icon}</span>
                <span className="hidden sm:inline relative z-10">{item.label}</span>
              </Link>
            )
          })}

          {/* Login / User — inside the pill */}
          {isAuth ? (
            <div className="relative">
              <button onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-1.5 no-underline py-2 px-2 sm:px-3 rounded-full select-none"
                style={linkStyle(false)}>
                <User className="w-4 h-4" />
                <span className="hidden sm:inline max-w-[56px] truncate">{user?.name}</span>
              </button>
              {showUserMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                  <div className="absolute right-0 top-full mt-2 bg-white rounded-xl shadow-lg border border-hairline py-1 z-50 min-w-[120px]" style={{ fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif" }}>
                    <div className="px-4 py-2 text-xs text-muted-soft border-b border-hairline">{user?.name}</div>
                    <button onClick={() => { logout(); nav('/'); setShowUserMenu(false) }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-ink hover:bg-[#f5f0e8] transition-colors"><LogOut className="w-3.5 h-3.5" /> 退出登录</button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button onClick={() => { reset(); setShowAuth('login') }}
              className="flex items-center gap-1.5 no-underline py-2 px-2 sm:px-3 rounded-full select-none"
              style={linkStyle(false)}>
              <span style={{ fontSize: 15, lineHeight: 1 }}>👤</span>
              <span className="hidden sm:inline">登录</span>
            </button>
          )}
        </div>
      </nav>

      {/* Auth modal overlay */}
      {showAuth && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center px-4"
          style={{ background: 'rgba(20,20,19,0.35)', backdropFilter: 'blur(4px)' }}
          onClick={() => setShowAuth(null)}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            className="bg-white rounded-2xl shadow-2xl p-5 sm:p-8 w-[90vw] max-w-sm relative"
            onClick={e => e.stopPropagation()}
            style={{ fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif" }}
          >
            <button onClick={() => setShowAuth(null)} className="absolute top-4 right-4 text-muted-soft hover:text-ink transition-colors"><X className="w-5 h-5" /></button>

            <h2 className="font-display text-2xl text-ink font-semibold mb-1">
              {showAuth === 'login' ? '欢迎回来' : '创建账号'}
            </h2>
            <p className="text-sm text-muted-soft mb-4">
              {showAuth === 'login' ? '登录你的时光告别账号' : '加入时光告别，让爱永不消逝'}
            </p>

            {showAuth === 'login' && (<>
              <div className="text-[11px] text-muted-soft mb-3 bg-[#f5f0e8] px-3 py-2 rounded-lg">
                体验账号：<span className="text-ink font-medium">13800000000</span>　密码：<span className="text-ink font-medium">123456</span>
              </div>
              <button onClick={async () => { try { await login('13800000000', '123456'); setShowAuth(null); reset() } catch(e: any) { setError(e.message) } }}
                className="w-full h-10 text-primary text-sm font-medium rounded-lg border border-primary/30 hover:bg-primary/5 transition-colors mb-3">
                一键体验
              </button>
            </>)}

            {error && <div className="text-xs text-red-500 mb-4 bg-red-50 px-3 py-2 rounded-lg">{error}</div>}

            <div className="space-y-3">
              {showAuth === 'register' && (
                <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => handleKeyDown(e, handleRegister)}
                  placeholder="你的名字" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
              )}
              <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                onKeyDown={e => handleKeyDown(e, showAuth === 'login' ? handleLogin : handleRegister)}
                placeholder="手机号" className="w-full h-11 px-4 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => handleKeyDown(e, showAuth === 'login' ? handleLogin : handleRegister)}
                  placeholder="密码" className="w-full h-11 px-4 pr-10 rounded-xl text-sm bg-[#f8f7f4] border border-hairline focus:border-primary focus:outline-none" />
                <button onClick={() => setShowPw(!showPw)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-soft hover:text-ink"><Eye className="w-4 h-4" /></button>
              </div>
              <button onClick={showAuth === 'login' ? handleLogin : handleRegister} disabled={loading}
                className="w-full h-11 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary-active transition-colors disabled:opacity-60">
                {loading ? '请稍候...' : showAuth === 'login' ? '登录' : '注册'}
              </button>
            </div>

            <p className="text-center text-xs text-muted mt-5">
              {showAuth === 'login' ? '还没有账号？' : '已有账号？'}
              <button onClick={() => { setShowAuth(showAuth === 'login' ? 'register' : 'login'); setError('') }}
                className="text-primary font-medium hover:underline ml-1">
                {showAuth === 'login' ? '去注册' : '去登录'}
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </>
  )
}
