import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

interface User { id: string; name: string; phone: string; avatar?: string }
interface AuthCtx { user: User | null; login: (phone: string, password: string) => Promise<void>; register: (name: string, phone: string, password: string) => Promise<void>; logout: () => void; isAuth: boolean; loading: boolean }

const AuthContext = createContext<AuthCtx>({ user: null, login: async () => {}, register: async () => {}, logout: () => {}, isAuth: false, loading: true })

// Demo account — always available
const DEMO = { id: 'demo001', name: '时光旅人', phone: '13800000000', password: '123456' }

function getUsers(): Record<string, { id: string; name: string; phone: string; password: string }> {
  try { return JSON.parse(localStorage.getItem('wf_users') || '{}') } catch { return {} }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Seed demo account
    const users = getUsers()
    if (!users[DEMO.phone]) {
      users[DEMO.phone] = { id: DEMO.id, name: DEMO.name, phone: DEMO.phone, password: DEMO.password }
      localStorage.setItem('wf_users', JSON.stringify(users))
    }
    const saved = localStorage.getItem('wf_session')
    if (saved) { try { setUser(JSON.parse(saved)) } catch {} }
    setLoading(false)
  }, [])

  const login = async (phone: string, password: string) => {
    await new Promise(r => setTimeout(r, 600))
    const users = getUsers()
    if (!users[phone]) throw new Error('账号不存在，请先注册')
    if (users[phone].password !== password) throw new Error('密码错误')
    const u = { id: users[phone].id, name: users[phone].name, phone: users[phone].phone }
    setUser(u); localStorage.setItem('wf_session', JSON.stringify(u))
  }

  const register = async (name: string, phone: string, password: string) => {
    await new Promise(r => setTimeout(r, 600))
    const users = getUsers()
    if (users[phone]) throw new Error('该手机号已注册')
    const id = Date.now().toString(36)
    users[phone] = { id, name, phone, password }
    localStorage.setItem('wf_users', JSON.stringify(users))
    const u = { id, name, phone }
    setUser(u); localStorage.setItem('wf_session', JSON.stringify(u))
  }

  const logout = () => { setUser(null); localStorage.removeItem('wf_session') }

  return <AuthContext.Provider value={{ user, login, register, logout, isAuth: !!user, loading }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
