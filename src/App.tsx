import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import Header from './components/Header'
import Login from './components/Login'
import ProductList from './components/ProductList'
import ProductDetail from './components/ProductDetail'
import OrderForm from './components/OrderForm'
import Payment from './components/Payment'
import AdminUpload from './components/AdminUpload'
import AdminDashboard from './components/AdminDashboard'
import AdminProducts from './components/AdminProducts'
import AdminUsers from './components/AdminUsers'
import MyPage from './components/MyPage'
import type { BrandTab, DetailCategory } from './types'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading, profile } = useAuth()
  
  // 디버깅 로그
  console.log('🔐 AdminRoute 체크:')
  console.log('   - user:', user ? '있음' : '없음')
  console.log('   - user?.email:', user?.email)
  console.log('   - loading:', loading)
  console.log('   - isAdmin:', isAdmin, '(타입:', typeof isAdmin, ')')
  console.log('   - profile:', profile)
  console.log('   - profile?.role:', profile?.role)
  
  // profile.role도 함께 확인
  const isAdminByRole = profile?.role === 'admin'
  const isAdminByEmail = user?.email === 'hsboy89@naver.com'
  const finalIsAdmin = isAdmin || isAdminByRole || isAdminByEmail
  
  console.log('   - isAdminByRole:', isAdminByRole)
  console.log('   - isAdminByEmail:', isAdminByEmail)
  console.log('   - finalIsAdmin:', finalIsAdmin)
  
  if (loading) return <div className="min-h-screen flex items-center justify-center">로딩 중...</div>
  if (!user) return <Navigate to="/login" replace />
  if (!finalIsAdmin) {
    console.warn('❌ 관리자 권한 없음 - 접근 차단')
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">접근 권한이 없습니다</h2>
          <p>관리자만 접근할 수 있습니다.</p>
          <p className="text-sm text-gray-500 mt-2">이메일: {user?.email}</p>
          <p className="text-sm text-gray-500">isAdmin: {String(isAdmin)}</p>
          <p className="text-sm text-gray-500">profile?.role: {profile?.role || '없음'}</p>
        </div>
      </div>
    )
  }
  console.log('✅ 관리자 권한 확인 - 접근 허용')
  return <>{children}</>
}

function AppRoutes() {
  const [selectedBrand, setSelectedBrand] = useState<BrandTab>('ALL')
  const [selectedCategory, setSelectedCategory] = useState<DetailCategory>('all')
  const { user, isAdmin, signOut, loading } = useAuth()

  // 로그인 시 기본으로 "전체" 탭 선택
  useEffect(() => {
    if (user && !loading) {
      setSelectedBrand('ALL')
      setSelectedCategory('all')
    }
  }, [user, loading])

  // 로딩 중이면 로딩 화면 표시
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    )
  }

  // 로그인하지 않은 경우
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login onLogin={() => window.location.reload()} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <div className="min-h-screen bg-white">
      <Header 
        selectedBrand={selectedBrand} 
        setSelectedBrand={setSelectedBrand}
        selectedCategory={selectedCategory}
        onCategorySelect={setSelectedCategory}
      />
      <Routes>
        <Route path="/" element={<ProductList selectedBrand={selectedBrand} selectedCategory={selectedCategory} />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/order/:productId" element={<ProtectedRoute><OrderForm /></ProtectedRoute>} />
        <Route path="/payment/:orderId" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
        <Route path="/mypage" element={<ProtectedRoute><MyPage /></ProtectedRoute>} />
        <Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
        <Route path="/admin/products" element={<AdminRoute><AdminProducts /></AdminRoute>} />
        <Route path="/admin/upload" element={<AdminRoute><AdminUpload /></AdminRoute>} />
        <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/login" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  )
}

export default App

