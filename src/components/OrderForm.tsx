import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import type { Product } from '../types'

export default function OrderForm() {
  const { productId } = useParams<{ productId: string }>()
  const navigate = useNavigate()
  const { user, profile } = useAuth()
  const [product, setProduct] = useState<Product | null>(null)
  const [formData, setFormData] = useState({
    customer_name: '',
    custom_id: '',
    phone: '',
    address: '',
    notes: '',
  })
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [quantity, setQuantity] = useState<number>(1)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // 프로필 정보를 기본값으로 설정
  useEffect(() => {
    if (profile) {
      setFormData(prev => ({
        ...prev,
        customer_name: profile.name || prev.customer_name,
        address: profile.address || prev.address,
        phone: profile.phone || prev.phone,
      }))
    }
  }, [profile])

  useEffect(() => {
    if (productId) {
      fetchProduct()
    }
  }, [productId])

  const fetchProduct = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single()

      if (error) throw error
      setProduct(data)
    } catch (error) {
      console.error('상품 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!productId || !product) return

    // 사이즈별 재고가 있는 경우 사이즈 선택 필수
    let stockBySize: Record<string, number> | null = null
    if (product.stock_by_size) {
      try {
        stockBySize = typeof product.stock_by_size === 'string' 
          ? JSON.parse(product.stock_by_size) 
          : product.stock_by_size
      } catch (e) {
        console.error('stock_by_size 파싱 오류:', e)
      }
    }

    if (stockBySize && Object.keys(stockBySize).length > 0) {
      if (!selectedSize) {
        alert('사이즈를 선택해주세요.')
        return
      }
      if (quantity < 1) {
        alert('수량을 입력해주세요.')
        return
      }
      if (stockBySize[selectedSize] < quantity) {
        alert(`선택하신 사이즈의 재고가 부족합니다. (재고: ${stockBySize[selectedSize]}개)`)
        return
      }
    } else {
      if (quantity < 1) {
        alert('수량을 입력해주세요.')
        return
      }
      if (product.stock < quantity) {
        alert(`재고가 부족합니다. (재고: ${product.stock}개)`)
        return
      }
    }

    setSubmitting(true)
    try {
      // 기본 주문 데이터
      const baseOrderData: any = {
        product_id: parseInt(productId),
        customer_name: formData.customer_name,
        custom_id: formData.custom_id,
        phone: formData.phone,
        address: formData.address,
        status: 'pending',
      }

      // user_id 추가 (있으면)
      if (user?.id) {
        baseOrderData.user_id = user.id
      }

      // 첫 번째 시도: 모든 필드 포함
      const firstTryData = {
        ...baseOrderData,
        selected_size: selectedSize || null,
        selected_quantity: quantity,
        notes: formData.notes || null,
      }

      let { data: insertedOrder, error } = await supabase
        .from('orders')
        .insert(firstTryData)
        .select()
        .single()

      // 컬럼이 없는 경우 재시도
      if (error && (error.message?.includes('column') || error.message?.includes('schema cache'))) {
        console.warn('컬럼 오류 감지, 필드를 제외하고 재시도:', error.message)
        
        // 사이즈와 수량을 notes에 JSON으로 저장 (fallback)
        const orderInfo = {
          size: selectedSize || null,
          quantity: quantity,
          originalNotes: formData.notes || ''
        }

        const retryData: any = {
          ...baseOrderData,
          notes: JSON.stringify(orderInfo), // 사이즈와 수량을 notes에 JSON으로 저장
        }

        // selected_size 컬럼 오류가 아니면 포함
        if (selectedSize && !error.message?.includes('selected_size')) {
          retryData.selected_size = selectedSize
        }

        // selected_quantity 컬럼 오류가 아니면 포함
        if (quantity && !error.message?.includes('selected_quantity')) {
          retryData.selected_quantity = quantity
        }

        // user_id 컬럼 오류가 아니면 포함
        if (user?.id && !error.message?.includes('user_id')) {
          retryData.user_id = user.id
        }

        // 재시도
        const retryResult = await supabase
          .from('orders')
          .insert(retryData)
          .select()
          .single()

        if (retryResult.error) {
          console.error('주문 재시도 오류:', retryResult.error)
          throw new Error(
            `데이터베이스 스키마 오류입니다.\n\n` +
            `Supabase Dashboard → SQL Editor에서 다음 SQL을 실행하세요:\n\n` +
            `ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;\n` +
            `ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS selected_size TEXT;\n` +
            `ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS selected_quantity INTEGER DEFAULT 1;\n\n` +
            `SQL 실행 후 브라우저를 새로고침하고 다시 시도해주세요.`
          )
        }

        alert('주문이 접수되었습니다. 결제 페이지로 이동합니다.')
        navigate(`/payment/${retryResult.data.id}`)
        return
      }

      if (error) {
        console.error('주문 오류:', error)
        throw error
      }

      alert('주문이 접수되었습니다. 결제 페이지로 이동합니다.')
      navigate(`/payment/${insertedOrder.id}`)
    } catch (error: any) {
      console.error('주문 오류:', error)
      alert(error.message || '주문 처리 중 오류가 발생했습니다.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">상품을 찾을 수 없습니다.</p>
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
        <h2 className="text-2xl font-bold mb-6">주문서 작성</h2>

        {/* 상품 정보 */}
        <div className="bg-gray-50 p-4 rounded-lg mb-6">
          <h3 className="font-semibold mb-2">{product.name}</h3>
          <p className="text-xl font-bold text-blue-600">
            ${product.price.toLocaleString()}
          </p>
        </div>

        {/* 주문 폼 */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 사이즈 선택 (사이즈별 재고가 있는 경우) */}
          {(() => {
            let stockBySize: Record<string, number> | null = null
            if (product.stock_by_size) {
              try {
                stockBySize = typeof product.stock_by_size === 'string' 
                  ? JSON.parse(product.stock_by_size) 
                  : product.stock_by_size
              } catch (e) {
                console.error('stock_by_size 파싱 오류:', e)
              }
            }

            if (stockBySize && typeof stockBySize === 'object' && Object.keys(stockBySize).length > 0) {
              return (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    사이즈 <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-4 gap-3 mb-4">
                    {Object.entries(stockBySize).map(([size, stock]) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(size)
                          setQuantity(1) // 사이즈 변경 시 수량 초기화
                        }}
                        disabled={stock === 0}
                        className={`px-4 py-3 border-2 rounded-lg text-sm font-medium transition-all ${
                          selectedSize === size
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : stock === 0
                            ? 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'border-gray-300 bg-white text-gray-700 hover:border-gray-900'
                        }`}
                      >
                        <div className="font-semibold">{size}</div>
                        <div className="text-xs mt-1">
                          {stock === 0 ? '품절' : `재고: ${stock}개`}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )
            }
            return null
          })()}

          {/* 수량 선택 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              수량 <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
                className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center font-semibold text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                -
              </button>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 1
                  setQuantity(Math.max(1, val))
                }}
                className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-center font-semibold focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => {
                  let stockBySize: Record<string, number> | null = null
                  if (product.stock_by_size) {
                    try {
                      stockBySize = typeof product.stock_by_size === 'string' 
                        ? JSON.parse(product.stock_by_size) 
                        : product.stock_by_size
                    } catch (e) {
                      console.error('stock_by_size 파싱 오류:', e)
                    }
                  }

                  let maxQuantity = product.stock
                  if (stockBySize && Object.keys(stockBySize).length > 0 && selectedSize) {
                    maxQuantity = stockBySize[selectedSize] || 0
                  }

                  setQuantity(Math.min(maxQuantity, quantity + 1))
                }}
                disabled={(() => {
                  let stockBySize: Record<string, number> | null = null
                  if (product.stock_by_size) {
                    try {
                      stockBySize = typeof product.stock_by_size === 'string' 
                        ? JSON.parse(product.stock_by_size) 
                        : product.stock_by_size
                    } catch (e) {
                      console.error('stock_by_size 파싱 오류:', e)
                    }
                  }

                  if (stockBySize && Object.keys(stockBySize).length > 0) {
                    if (!selectedSize) return true
                    return quantity >= (stockBySize[selectedSize] || 0)
                  }
                  return quantity >= product.stock
                })()}
                className="w-10 h-10 border border-gray-300 rounded-lg flex items-center justify-center font-semibold text-gray-700 hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
              >
                +
              </button>
              <span className="text-sm text-gray-500 ml-2">
                {(() => {
                  let stockBySize: Record<string, number> | null = null
                  if (product.stock_by_size) {
                    try {
                      stockBySize = typeof product.stock_by_size === 'string' 
                        ? JSON.parse(product.stock_by_size) 
                        : product.stock_by_size
                    } catch (e) {
                      console.error('stock_by_size 파싱 오류:', e)
                    }
                  }

                  if (stockBySize && Object.keys(stockBySize).length > 0 && selectedSize) {
                    return `(재고: ${stockBySize[selectedSize] || 0}개)`
                  }
                  return `(재고: ${product.stock}개)`
                })()}
              </span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              성함 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.customer_name}
              onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              개인통관고유부호 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.custom_id}
              onChange={(e) => setFormData({ ...formData, custom_id: e.target.value })}
              placeholder="P로 시작하는 12자리 번호"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              관세청에서 발급받은 개인통관고유부호를 입력해주세요.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              연락처 <span className="text-red-500">*</span>
            </label>
            <input
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="010-1234-5678"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              배송 주소 <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              배송 요청사항 (선택)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={2}
              placeholder="배송 관련 특별 요청사항을 입력해주세요."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {submitting ? '처리 중...' : '주문 접수하기'}
          </button>
        </form>
      </div>
    </div>
  )
}

