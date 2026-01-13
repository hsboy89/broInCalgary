import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Order, Product } from '../types'

export default function Payment() {
  const { orderId } = useParams<{ orderId: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [order, setOrder] = useState<Order | null>(null)
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)

  useEffect(() => {
    if (orderId) {
      fetchOrder()
    }
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select(`
          *,
          product:products(*)
        `)
        .eq('id', orderId)
        .single()

      if (error) throw error
      setOrder(data)
      setProduct(data.product)
    } catch (error) {
      console.error('주문 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePayment = async () => {
    if (!orderId || !order || !product) return

    setProcessing(true)
    try {
      // 주문 정보에서 사이즈와 수량 가져오기
      let orderSize: string | null = order.selected_size || null
      let orderQuantity: number = order.selected_quantity || 1

      // notes에서 사이즈와 수량 파싱 (레거시 지원)
      if (!orderSize && order.notes) {
        try {
          const notesData = JSON.parse(order.notes)
          orderSize = notesData.size || null
          orderQuantity = notesData.quantity || 1
        } catch (e) {
          // notes가 JSON이 아닌 경우 무시
        }
      }

      // 재고 차감 처리
      if (product.stock_by_size && typeof product.stock_by_size === 'object' && Object.keys(product.stock_by_size).length > 0) {
        // 사이즈별 재고 차감
        if (orderSize) {
          const currentStockBySize = { ...product.stock_by_size }
          const currentStock = currentStockBySize[orderSize] || 0
          
          if (currentStock < orderQuantity) {
            alert(`재고가 부족합니다. (현재 재고: ${currentStock}개)`)
            setProcessing(false)
            return
          }

          currentStockBySize[orderSize] = currentStock - orderQuantity
          const totalStock = Object.values(currentStockBySize).reduce((sum, val) => sum + val, 0)

          // 상품 재고 업데이트
          const { error: stockError } = await supabase
            .from('products')
            .update({
              stock_by_size: currentStockBySize,
              stock: totalStock,
              is_sold_out: totalStock === 0,
            })
            .eq('id', product.id)

          if (stockError) throw stockError
        }
      } else {
        // 일반 재고 차감
        if (product.stock < orderQuantity) {
          alert(`재고가 부족합니다. (현재 재고: ${product.stock}개)`)
          setProcessing(false)
          return
        }

        const newStock = product.stock - orderQuantity

        // 상품 재고 업데이트
        const { error: stockError } = await supabase
          .from('products')
          .update({
            stock: newStock,
            is_sold_out: newStock === 0,
          })
          .eq('id', product.id)

        if (stockError) throw stockError
      }

      // 주문 상태를 'paid'로 변경
      const { error } = await supabase
        .from('orders')
        .update({ status: 'paid' })
        .eq('id', orderId)

      if (error) throw error

      alert('결제가 완료되었습니다! 주문 내역은 마이페이지에서 확인하실 수 있습니다.')
      navigate('/mypage')
    } catch (error) {
      console.error('결제 오류:', error)
      alert('결제 처리 중 오류가 발생했습니다: ' + (error as any).message)
    } finally {
      setProcessing(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  if (!order || !product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">주문을 찾을 수 없습니다.</p>
      </div>
    )
  }

  if (order.status !== 'pending') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-2xl font-bold mb-4">결제 완료</h2>
          <p className="text-gray-600 mb-4">
            이 주문은 이미 처리되었습니다.
          </p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            메인으로 돌아가기
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-blue-600 hover:underline"
      >
        ← 뒤로 가기
      </button>

      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-6">결제</h2>

        {/* 주문 정보 */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-4">주문 정보</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">상품명:</span>
              <span className="font-medium">{product.name}</span>
            </div>
            {order.selected_size && (
              <div className="flex justify-between">
                <span className="text-gray-600">사이즈:</span>
                <span className="font-medium">{order.selected_size}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">수량:</span>
              <span className="font-medium">{order.selected_quantity || 1}개</span>
            </div>
            <div className="flex justify-between border-t pt-2 mt-2">
              <span className="text-gray-600 font-semibold">총 결제금액:</span>
              <span className="text-xl font-bold text-blue-600">
                ${((product.price * (order.selected_quantity || 1))).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* 배송 정보 */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-4">배송 정보</h3>
          <div className="space-y-2 text-sm">
            <div>
              <span className="text-gray-600">받는 분:</span>
              <span className="ml-2 font-medium">{order.customer_name}</span>
            </div>
            <div>
              <span className="text-gray-600">연락처:</span>
              <span className="ml-2 font-medium">{order.phone}</span>
            </div>
            <div>
              <span className="text-gray-600">주소:</span>
              <span className="ml-2 font-medium">{order.address}</span>
            </div>
          </div>
        </div>

        {/* 결제 정보 */}
        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-4">결제 안내</h3>
          <p className="text-sm text-gray-700 mb-2">
            • 테스트 결제: 실제 결제가 진행되지 않습니다.
          </p>
          <p className="text-sm text-gray-700 mb-2">
            • 결제 완료 후 관리자가 입금 확인 및 바잉을 진행합니다.
          </p>
          <p className="text-sm text-gray-700">
            • 실제 운영 시에는 무통장 입금 또는 결제 게이트웨이가 연결됩니다.
          </p>
        </div>

        {/* 결제 버튼 */}
        <button
          onClick={handlePayment}
          disabled={processing}
          className="w-full py-4 bg-green-600 text-white rounded-lg font-semibold text-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {processing ? '결제 처리 중...' : `결제하기 ($${((product.price * (order.selected_quantity || 1))).toLocaleString()})`}
        </button>
      </div>
    </div>
  )
}

