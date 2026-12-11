import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../store/auth'
import { getReadyCapsuleCount } from '../store/capsuleStore'
import { ClipboardList, LogOut, User } from 'lucide-react'

const items = [
  { path: '/', label: '首页' },
  { path: '/memory', label: '记忆墙' },
  { path: '/capsule', label: '时光胶囊' },
  { path: '/share', label: '共忆空间' },
  { path: '/care', label: '心灵关怀' },
]

export default function Navbar() {
  const location = useLocation()
  const active = location.pathname
  const { user, isAuth, isAdmin, logout } = useAuth()
  const nav = useNavigate()
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [readyCapsules, setReadyCapsules] = useState(0)

  useEffect(() => {
    if (!isAuth) {
      setReadyCapsules(0)
      return
    }
    void getReadyCapsuleCount().then(setReadyCapsules).catch(() => {})
  }, [isAuth, active])

  const pillStyle: React.CSSProperties = {
    background: '#f7f7f1',
    border: '1px solid rgba(38, 55, 46, 0.18)',
    borderRadius: '0',
  }

  const linkStyle = (isActive: boolean): React.CSSProperties => ({
    fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif",
    color: isActive ? '#f7f7f1' : '#65746a',
    fontSize: 13,
    fontWeight: isActive ? 600 : 500,
    letterSpacing: '0.01em',
    WebkitTapHighlightColor: 'transparent',
    transition: 'color 0.25s ease, font-weight 0.25s ease',
  })

  return (
    <nav className="warmbye-nav fixed left-1/2 top-4 z-50 -translate-x-1/2" style={{ width: 'calc(100% - 16px)', maxWidth: 680 }}>
      <div className="relative flex items-center justify-center gap-0 px-1 py-1.5 sm:gap-0.5 sm:px-2 sm:py-2" style={pillStyle}>
        {items.map(item => {
          const isActive = item.path === '/' ? active === '/' : active === item.path || active.startsWith(`${item.path}/`)
          return (
            <Link
              key={item.path}
              to={item.path}
              className="relative flex select-none items-center gap-1 rounded-full px-1.5 py-2 no-underline sm:gap-1.5 sm:px-3"
              style={linkStyle(isActive)}
              onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = '#26372e' }}
              onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = '#65746a' }}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-active-bg"
                  className="absolute inset-1 rounded-full"
                  style={{ background: '#2f5a4b' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="nav-label relative z-10 whitespace-nowrap">
                {item.label}
                {item.path === '/capsule' && readyCapsules > 0 && (
                  <span
                    title={`${readyCapsules} 颗时光胶囊已到开启时间`}
                    aria-label={`${readyCapsules} 颗时光胶囊可开启`}
                    className={`ml-1 inline-block h-1.5 w-1.5 rounded-full align-middle ${isActive ? 'bg-[#f7f7f1]' : 'bg-[#2f5a4b]'}`}
                  />
                )}
              </span>
            </Link>
          )
        })}

        {isAuth ? (
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              aria-label="用户菜单"
              className="flex select-none items-center gap-1.5 rounded-full px-2 py-2 no-underline sm:px-3"
              style={linkStyle(active.startsWith('/admin'))}
            >
              {active.startsWith('/admin') && (
                <motion.div
                  layoutId="nav-active-bg"
                  className="absolute inset-1 rounded-full"
                  style={{ background: '#2f5a4b' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <User className="relative z-10 h-4 w-4" />
              <span className="nav-user-name relative z-10 hidden max-w-[64px] truncate sm:inline">{user?.name}</span>
            </button>
            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                <div
                  className="absolute right-0 top-full z-50 mt-2 min-w-[148px] rounded-xl border border-hairline bg-white py-1 shadow-lg"
                  style={{ fontFamily: "'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif" }}
                >
                  <div className="border-b border-hairline px-4 py-2 text-xs text-muted-soft">{user?.name}</div>
                  {isAdmin && (
                    <Link
                      to="/admin/assessments"
                      onClick={() => setShowUserMenu(false)}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-ink no-underline transition-colors hover:bg-[#f5f0e8]"
                    >
                      <ClipboardList className="h-3.5 w-3.5 text-[#2f5a4b]" /> 科研评估后台
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      logout()
                      nav('/')
                      setShowUserMenu(false)
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-ink transition-colors hover:bg-[#f5f0e8]"
                  >
                    <LogOut className="h-3.5 w-3.5" /> 退出登录
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <button
            onClick={() => nav('/login')}
            className="flex select-none items-center gap-1.5 rounded-full px-2 py-2 no-underline sm:px-3"
            style={linkStyle(active === '/login' || active === '/register')}
          >
            <User className="h-4 w-4" />
            <span className="nav-login-label hidden sm:inline">登录</span>
          </button>
        )}
      </div>
    </nav>
  )
}
