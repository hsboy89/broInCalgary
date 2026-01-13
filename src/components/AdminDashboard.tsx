import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Order } from '../types'

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    fetchOrders()
  }, [filterStatus])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      let query = supabase
        .from('orders')
        .select(`
          *,
          product:products(*)
        `)
        .order('created_at', { ascending: false })

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus)
      }

      const { data, error } = await query

      if (error) throw error
      setOrders(data || [])
    } catch (error) {
      console.error('주문 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: number, newStatus: Order['status']) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId)

      if (error) throw error
      fetchOrders()
    } catch (error) {
      console.error('주문 상태 업데이트 오류:', error)
      alert('주문 상태 업데이트 중 오류가 발생했습니다.')
    }
  }

  const markProductSoldOut = async (productId: number) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_sold_out: true, stock: 0 })
        .eq('id', productId)

      if (error) throw error
      alert('품절 처리되었습니다.')
      fetchOrders()
    } catch (error) {
      console.error('품절 처리 오류:', error)
      alert('품절 처리 중 오류가 발생했습니다.')
    }
  }

  const getStatusLabel = (status: Order['status']) => {
    const labels: Record<Order['status'], string> = {
      pending: '입금 대기',
      paid: '입금 확인',
      buying_request: '바잉 요청',
      shipping: '배송 준비 중',
      completed: '배송 완료',
    }
    return labels[status]
  }

  const getStatusColor = (status: Order['status']) => {
    const colors: Record<Order['status'], string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-blue-100 text-blue-800',
      buying_request: 'bg-purple-100 text-purple-800',
      shipping: 'bg-green-100 text-green-800',
      completed: 'bg-gray-100 text-gray-800',
    }
    return colors[status]
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">주문 대시보드</h2>

      {/* 필터 */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {['all', 'pending', 'paid', 'buying_request', 'shipping', 'completed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition-colors ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {status === 'all' ? '전체' : getStatusLabel(status as Order['status'])}
          </button>
        ))}
      </div>

      {/* 주문 목록 */}
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="bg-white rounded-lg shadow-md p-6"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <h3 className="font-semibold text-lg">{order.customer_name}</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {getStatusLabel(order.status)}
                  </span>
                </div>
                {order.product && (
                  <div className="flex gap-4 mb-2">
                    {order.product.image_url && (
                      <img
                        src={order.product.image_url}
                        alt={order.product.name}
                        className="w-20 h-20 object-cover rounded"
                      />
                    )}
                    <div>
                      <p className="font-medium">{order.product.name}</p>
                      <p className="text-blue-600 font-semibold">
                        ${order.product.price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
                <div className="text-sm text-gray-600 space-y-1">
                  <p>개인통관고유부호: {order.custom_id}</p>
                  <p>연락처: {order.phone}</p>
                  <p>주소: {order.address}</p>
                  {order.selected_size && (
                    <p>사이즈: {order.selected_size}</p>
                  )}
                  {order.selected_quantity && (
                    <p>수량: {order.selected_quantity}개</p>
                  )}
                  {order.notes && (() => {
                    // notes가 JSON 형식인 경우 파싱해서 originalNotes만 표시
                    try {
                      const parsed = JSON.parse(order.notes)
                      if (parsed.originalNotes) {
                        return <p>요청사항: {parsed.originalNotes}</p>
                      }
                    } catch (e) {
                      // JSON이 아니면 그대로 표시
                    }
                    return <p>요청사항: {order.notes}</p>
                  })()}
                  <p>주문일: {new Date(order.created_at || '').toLocaleString('ko-KR')}</p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                {order.status === 'pending' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'paid')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    입금 확인
                  </button>
                )}
                {order.status === 'paid' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'buying_request')}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    바잉 요청
                  </button>
                )}
                {order.status === 'buying_request' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'shipping')}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    배송 준비 중
                  </button>
                )}
                {order.status === 'shipping' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'completed')}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    배송 완료
                  </button>
                )}
                {order.product && (
                  <button
                    onClick={() => markProductSoldOut(order.product_id)}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    품절 처리
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {orders.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          주문이 없습니다.
        </div>
      )}
    </div>
  )
}

