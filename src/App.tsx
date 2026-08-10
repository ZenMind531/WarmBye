import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './store/auth'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import MemoryWall from './pages/MemoryWall'
import MemoryCreate from './pages/MemoryCreate'
import Capsule from './pages/Capsule'
import CapsuleCreate from './pages/CapsuleCreate'
import CapsuleDetail from './pages/CapsuleDetail'
import Share from './pages/Share'
import ShareCreate from './pages/ShareCreate'
import ShareDetail from './pages/ShareDetail'
import Login from './pages/Login'
import Register from './pages/Register'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuth, loading } = useAuth()
  if (loading) return null
  if (!isAuth) return <Navigate to="/login" replace />
  return <>{children}</>
}

function GuestRoute({ children }: { children: React.ReactNode }) {
  const { isAuth, loading } = useAuth()
  if (loading) return null
  if (isAuth) return <Navigate to="/" replace />
  return <>{children}</>
}

function AuthenticatedApp() {
  return (
    <div className="app-shell">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
        <Route path="/memory" element={<ProtectedRoute><MemoryWall /></ProtectedRoute>} />
        <Route path="/memory/create" element={<ProtectedRoute><MemoryCreate /></ProtectedRoute>} />
        <Route path="/capsule" element={<ProtectedRoute><Capsule /></ProtectedRoute>} />
        <Route path="/capsule/create" element={<ProtectedRoute><CapsuleCreate /></ProtectedRoute>} />
        <Route path="/capsule/:id" element={<ProtectedRoute><CapsuleDetail /></ProtectedRoute>} />
        <Route path="/share" element={<ProtectedRoute><Share /></ProtectedRoute>} />
        <Route path="/share/create" element={<ProtectedRoute><ShareCreate /></ProtectedRoute>} />
        <Route path="/share/:id" element={<ProtectedRoute><ShareDetail /></ProtectedRoute>} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AuthenticatedApp />
      </BrowserRouter>
    </AuthProvider>
  )
}
