import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import type { Product } from '../types'

interface BuyingFeedItem {
  id: number
  message: string
  image_url?: string
  created_at: string
  product?: Product
}

export default function BuyingFeed() {
  const [feedItems, setFeedItems] = useState<BuyingFeedItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchFeedItems()
    
    // 실시간 구독 설정
    const subscription = supabase
      .channel('buying-feed')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'products',
        },
        (payload) => {
          console.log('Change received!', payload)
          fetchFeedItems()
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  const fetchFeedItems = async () => {
    try {
      // 최근 등록된 상품들을 피드로 표시 (최근 5개)
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5)

      if (error) throw error

      const items: BuyingFeedItem[] = (data || []).map((product) => ({
        id: product.id,
        message: `동생이 지금 매장에 있어요! ${product.name} 새로 입고되었습니다.`,
        image_url: product.image_url,
        created_at: product.created_at,
        product: product,
      }))

      setFeedItems(items)
    } catch (error) {
      console.error('피드 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return null
  }

  if (feedItems.length === 0) {
    return null
  }

  return (
    <div className="bg-blue-50 border-b border-blue-200">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex-shrink-0 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          <h3 className="font-semibold text-blue-800">동생이 지금 매장에 있어요!</h3>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 hide-scrollbar">
          {feedItems.map((item) => (
            <div
              key={item.id}
              className="flex-shrink-0 bg-white rounded-lg shadow-sm overflow-hidden w-48"
            >
              {item.image_url && (
                <img
                  src={item.image_url}
                  alt={item.product?.name || '상품'}
                  className="w-full h-32 object-cover"
                />
              )}
              <div className="p-3">
                <p className="text-xs text-gray-600 mb-1 line-clamp-2">{item.message}</p>
                <p className="text-xs text-gray-400">
                  {new Date(item.created_at).toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

