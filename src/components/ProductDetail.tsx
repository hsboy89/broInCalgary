import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Product } from '../types'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      fetchProduct()
    }
  }, [id])

  const fetchProduct = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      setProduct(data)
    } catch (error) {
      console.error('상품 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">상품을 찾을 수 없습니다.</p>
      </div>
    )
  }

  // 사이즈별 재고가 있으면 합계로 판단, 없으면 전체 재고로 판단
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
  
  const totalStock = stockBySize && typeof stockBySize === 'object' && Object.keys(stockBySize).length > 0
    ? Object.values(stockBySize).reduce((sum: number, val: any) => sum + (Number(val) || 0), 0)
    : product.stock || 0
  const isSoldOut = product.is_sold_out || totalStock === 0

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <button
        onClick={() => navigate(-1)}
        className="mb-6 text-sm text-gray-600 hover:text-gray-900 transition-colors flex items-center gap-1"
      >
        <span>←</span>
        <span>뒤로 가기</span>
      </button>

      <div className="bg-white overflow-hidden">
        <div className="md:flex gap-12">
          <div className="md:w-1/2">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full aspect-square object-cover"
              />
            ) : (
              <div className="w-full aspect-square bg-gray-100 flex items-center justify-center">
                <span className="text-gray-400 text-sm">이미지 없음</span>
              </div>
            )}
          </div>
          <div className="md:w-1/2 py-6">
            <h1 className="text-2xl font-normal text-gray-900 mb-4 leading-tight">{product.name}</h1>
            <p className="text-3xl font-semibold text-gray-900 mb-6">
              ${product.price.toLocaleString()}
            </p>
            {product.description && (
              <p className="text-sm text-gray-600 mb-6 whitespace-pre-line leading-relaxed">
                {product.description}
              </p>
            )}
            <div className="mb-8 pb-8 border-b border-gray-200">
              {isSoldOut ? (
                <span className="inline-block px-4 py-2 bg-gray-100 text-gray-600 rounded-sm text-sm font-medium">
                  품절
                </span>
              ) : stockBySize && typeof stockBySize === 'object' && Object.keys(stockBySize).length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs font-medium text-gray-900 uppercase tracking-wide mb-3">사이즈별 재고</p>
                  <div className="flex gap-3">
                    {Object.entries(stockBySize).map(([size, stock]) => (
                      <div key={size} className="border border-gray-200 rounded-sm p-3 text-center min-w-[80px]">
                        <div className="text-xs text-gray-500 mb-1.5 uppercase tracking-wide">{size}</div>
                        <div className="text-base font-semibold text-gray-900">{stock}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-xs font-medium text-gray-900 uppercase tracking-wide mb-2">재고</p>
                  <span className="text-sm text-gray-600">
                    {product.stock}개
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={() => navigate(`/order/${product.id}`)}
              disabled={isSoldOut}
              className={`w-full py-3.5 text-sm font-medium transition-all duration-200 ${
                isSoldOut
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              {isSoldOut ? '품절' : '바로 구매'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

