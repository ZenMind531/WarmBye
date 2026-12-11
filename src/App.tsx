import { lazy, Suspense, type ReactNode } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './store/auth'
import Navbar from './components/Navbar'

const Home = lazy(() => import('./pages/Home'))
const MemoryWall = lazy(() => import('./pages/MemoryWall'))
const MemoryCreate = lazy(() => import('./pages/MemoryCreate'))
const Capsule = lazy(() => import('./pages/Capsule'))
const CapsuleCreate = lazy(() => import('./pages/CapsuleCreate'))
const CapsuleDetail = lazy(() => import('./pages/CapsuleDetail'))
const Share = lazy(() => import('./pages/Share'))
const ShareCreate = lazy(() => import('./pages/ShareCreate'))
const ShareDetail = lazy(() => import('./pages/ShareDetail'))
const CareSupport = lazy(() => import('./pages/CareSupport'))
const AdminAssessments = lazy(() => import('./pages/AdminAssessments'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))

function PageFallback() {
  return (
    <main className="min-h-screen bg-[#f1f1ea] px-5 pt-28 text-[#65746a]">
      <div className="mx-auto max-w-5xl animate-pulse">
        <div className="h-4 w-28 bg-[#d9ddd2]" />
        <div className="mt-10 h-12 max-w-md bg-[#d9ddd2]" />
        <div className="mt-5 h-4 max-w-lg bg-[#e2e5dd]" />
      </div>
    </main>
  )
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuth, loading } = useAuth()
  if (loading) return null
  if (!isAuth) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AdminRoute({ children }: { children: ReactNode }) {
  const { isAuth, isAdmin, loading } = useAuth()
  if (loading) return null
  if (!isAuth) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/care" replace />
  return <>{children}</>
}

function GuestRoute({ children }: { children: ReactNode }) {
  const { isAuth, loading } = useAuth()
  if (loading) return null
  if (isAuth) return <Navigate to="/" replace />
  return <>{children}</>
}

function AuthenticatedApp() {
  return (
    <div className="app-shell">
      <Navbar />
      <Suspense fallback={<PageFallback />}>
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
          <Route path="/care" element={<ProtectedRoute><CareSupport /></ProtectedRoute>} />
          <Route path="/admin/assessments" element={<AdminRoute><AdminAssessments /></AdminRoute>} />
        </Routes>
      </Suspense>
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
