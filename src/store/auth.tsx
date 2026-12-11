import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { clearToken, request, setToken } from '../api'

interface ApiUser { id: number; nickname: string; phone: string; avatarUrl?: string; isAdmin?: boolean }
export interface User { id: string; name: string; phone: string; avatar?: string; isAdmin: boolean }
interface AuthCtx {
  user: User | null
  login: (phone: string, password: string) => Promise<void>
  register: (name: string, phone: string, password: string) => Promise<void>
  logout: () => void
  isAuth: boolean
  isAdmin: boolean
  loading: boolean
}

const AuthContext = createContext<AuthCtx>({
  user: null,
  login: async () => {},
  register: async () => {},
  logout: () => {},
  isAuth: false,
  isAdmin: false,
  loading: true,
})

function toUser(user: ApiUser): User {
  return {
    id: String(user.id),
    name: user.nickname,
    phone: user.phone,
    avatar: user.avatarUrl,
    isAdmin: Boolean(user.isAdmin),
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const restore = async () => {
      try {
        const savedUser = await request<ApiUser>('/auth/me')
        setUser(toUser(savedUser))
      } catch {
        clearToken()
        localStorage.removeItem('wf_session')
      } finally {
        setLoading(false)
      }
    }
    void restore()
    const handleUnauthorized = () => { clearToken(); setUser(null) }
    window.addEventListener('warmbye:unauthorized', handleUnauthorized)
    return () => window.removeEventListener('warmbye:unauthorized', handleUnauthorized)
  }, [])

  const login = async (phone: string, password: string) => {
    const result = await request<{ token: string; user: ApiUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    })
    const nextUser = toUser(result.user)
    setToken(result.token)
    setUser(nextUser)
  }

  const register = async (name: string, phone: string, password: string) => {
    const result = await request<{ token: string; user: ApiUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nickname: name, phone, password }),
    })
    setToken(result.token)
    setUser(toUser(result.user))
  }

  const logout = () => { clearToken(); setUser(null); localStorage.removeItem('wf_session') }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuth: !!user, isAdmin: Boolean(user?.isAdmin), loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
