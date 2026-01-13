import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import type { Order } from '../types'

export default function MyPage() {
  const { user, profile, updatePassword, updateProfile } = useAuth()
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [profileForm, setProfileForm] = useState({
    phone: '',
    name: '',
    address: '',
  })
  const [orders, setOrders] = useState<Order[]>([])
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'orders'>('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (profile) {
      setProfileForm({
        phone: profile.phone || '',
        name: profile.name || '',
        address: profile.address || '',
      })
    }
  }, [profile])

  useEffect(() => {
    if (user && activeTab === 'orders') {
      fetchOrders()
    }
  }, [user, activeTab])

  const fetchOrders = async () => {
    if (!user) return
    try {
      setOrdersLoading(true)
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          product:products(*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error('주문 내역 조회 오류:', error)
    } finally {
      setOrdersLoading(false)
    }
  }

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage({ type: 'error', text: '새 비밀번호가 일치하지 않습니다.' })
      return
    }

    if (passwordForm.newPassword.length < 6) {
      setMessage({ type: 'error', text: '비밀번호는 최소 6자 이상이어야 합니다.' })
      return
    }

    setLoading(true)
    try {
      await updatePassword(passwordForm.newPassword)
      setMessage({ type: 'success', text: '비밀번호가 변경되었습니다.' })
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || '비밀번호 변경 중 오류가 발생했습니다.' })
    } finally {
      setLoading(false)
    }
  }

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)

    setLoading(true)
    try {
      await updateProfile({
        phone: profileForm.phone || undefined,
        name: profileForm.name || undefined,
        address: profileForm.address || undefined,
      })
      setMessage({ type: 'success', text: '프로필이 업데이트되었습니다.' })
    } catch (error: any) {
      console.error('프로필 업데이트 오류:', error)
      let errorMessage = error.message || '프로필 업데이트 중 오류가 발생했습니다.'
      
      // 컬럼이 없는 경우 안내 메시지
      if (error.message?.includes('address') || error.message?.includes('name') || error.message?.includes('column')) {
        errorMessage = '데이터베이스 스키마 오류입니다.\n\nSupabase SQL Editor에서 다음 SQL을 실행해주세요:\n\nALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS name VARCHAR(100);\nALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS address TEXT;'
      }
      
      setMessage({ type: 'error', text: errorMessage })
    } finally {
      setLoading(false)
    }
  }

  if (!user || !profile) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-12 text-center">
        <p className="text-gray-600">로그인이 필요합니다.</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">마이페이지</h1>

      {/* 탭 메뉴 */}
      <div className="flex gap-2 mb-6 border-b border-gray-200">
        <button
          onClick={() => {
            setActiveTab('profile')
            setMessage(null)
          }}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'profile'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          프로필 수정
        </button>
        <button
          onClick={() => {
            setActiveTab('password')
            setMessage(null)
          }}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'password'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          비밀번호 변경
        </button>
        <button
          onClick={() => {
            setActiveTab('orders')
            setMessage(null)
          }}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'orders'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          주문 내역
        </button>
      </div>

      {/* 메시지 */}
      {message && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* 프로필 수정 */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-6">프로필 정보</h2>
          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                이메일
              </label>
              <input
                type="email"
                value={user.email || ''}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                역할
              </label>
              <input
                type="text"
                value={profile.role === 'admin' ? '관리자' : '일반 사용자'}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                이름
              </label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                placeholder="홍길동"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                연락처
              </label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="010-1234-5678"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                주소
              </label>
              <textarea
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                rows={3}
                placeholder="배송받을 주소를 입력해주세요"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? '저장 중...' : '프로필 저장'}
            </button>
          </form>
        </div>
      )}

      {/* 비밀번호 변경 */}
      {activeTab === 'password' && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-6">비밀번호 변경</h2>
          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                새 비밀번호
              </label>
              <input
                type="password"
                required
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="최소 6자 이상"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                새 비밀번호 확인
              </label>
              <input
                type="password"
                required
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="비밀번호를 다시 입력하세요"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? '변경 중...' : '비밀번호 변경'}
            </button>
          </form>
        </div>
      )}

      {/* 주문 내역 */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-6">주문 내역</h2>
          {ordersLoading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">로딩 중...</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">주문 내역이 없습니다.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">
                          {order.product?.name || '상품 정보 없음'}
                        </h3>
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            order.status === 'completed'
                              ? 'bg-green-100 text-green-800'
                              : order.status === 'shipping'
                              ? 'bg-blue-100 text-blue-800'
                              : order.status === 'paid' || order.status === 'buying_request'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {order.status === 'pending'
                            ? '결제 대기'
                            : order.status === 'paid'
                            ? '결제 완료'
                            : order.status === 'buying_request'
                            ? '바잉 요청'
                            : order.status === 'shipping'
                            ? '배송 준비 중'
                            : '배송 완료'}
                        </span>
                      </div>
                      {order.product && (
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>가격: ${order.product.price.toLocaleString()}</span>
                          {order.selected_size && (
                            <span>사이즈: {order.selected_size}</span>
                          )}
                          {order.selected_quantity && (
                            <span>수량: {order.selected_quantity}개</span>
                          )}
                        </div>
                      )}
                      <div className="text-xs text-gray-500 mt-2">
                        주문일: {order.created_at ? new Date(order.created_at).toLocaleString('ko-KR') : '-'}
                      </div>
                    </div>
                    {order.product?.image_url && (
                      <img
                        src={order.product.image_url}
                        alt={order.product.name}
                        className="w-20 h-20 object-cover rounded"
                      />
                    )}
                  </div>
                  <div className="border-t pt-3 mt-3 text-sm text-gray-600">
                    <div>받는 분: {order.customer_name}</div>
                    {order.address && <div className="mt-1">주소: {order.address}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

