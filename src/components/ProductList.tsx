import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Product, BrandTab, SubCategory, Gender, DetailCategory } from '../types'

interface ProductListProps {
  selectedBrand: BrandTab
  selectedCategory?: DetailCategory
}

export default function ProductList({ selectedBrand, selectedCategory = 'all' }: ProductListProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [selectedSubCategory, setSelectedSubCategory] = useState<SubCategory>('all')
  const [selectedGender, setSelectedGender] = useState<Gender>('all')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  const subCategories: SubCategory[] = ['all', '상의', '하의', '잡화', '키즈']
  const genders: Gender[] = ['all', '남성', '여성']

  // 상세 카테고리 매핑
  const categoryMapping: Record<string, { subcategory?: string; gender?: string }> = {
    '니트/스웨터': { subcategory: '상의' },
    '티셔츠': { subcategory: '상의' },
    '셔츠/블라우스': { subcategory: '상의', gender: '여성' },
    '셔츠': { subcategory: '상의', gender: '남성' },
    '남성 아우터': { subcategory: '상의', gender: '남성' },
    '여성 아우터': { subcategory: '상의', gender: '여성' },
    '팬츠': { subcategory: '하의' },
    '데님': { subcategory: '하의' },
    '원피스': { subcategory: '하의', gender: '여성' },
    '스커트': { subcategory: '하의', gender: '여성' },
    '언더웨어': { subcategory: '잡화', gender: '남성' },
    '남아': { subcategory: '키즈', gender: '남성' },
    '여아': { subcategory: '키즈', gender: '여성' },
    '모자': { subcategory: '잡화' },
    '가방': { subcategory: '잡화' },
    '신발': { subcategory: '잡화' },
    '악세서리': { subcategory: '잡화' },
  }

  useEffect(() => {
    // 카테고리 선택에 따라 필터 상태 먼저 설정
    if (selectedCategory !== 'all') {
      const mapping = categoryMapping[selectedCategory]
      if (mapping) {
        if (mapping.subcategory) {
          setSelectedSubCategory(mapping.subcategory as SubCategory)
        }
        if (mapping.gender) {
          setSelectedGender(mapping.gender as Gender)
        }
      }
    } else {
      setSelectedSubCategory('all')
      setSelectedGender('all')
    }
    
    // 상품 조회
    fetchProducts()
  }, [selectedBrand, selectedCategory])

  useEffect(() => {
    // 로딩 중이 아닐 때만 필터링
    if (!loading) {
      filterProducts()
    }
  }, [products, selectedSubCategory, selectedGender, selectedCategory, loading])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      console.log('🛒 상품 조회 시작 - 브랜드:', selectedBrand)
      console.log('🔗 Supabase URL:', import.meta.env.VITE_SUPABASE_URL)
      console.log('🔑 Supabase Key 존재:', !!import.meta.env.VITE_SUPABASE_ANON_KEY)
      
      if (selectedBrand === 'ALL') {
        // 전체 브랜드 상품 조회
        console.log('📡 API 요청 시작: products 테이블 전체 조회')
        const startTime = Date.now()
        
        console.log('⏳ await 시작...')
        console.log('📡 쿼리 빌더 시작...')
        console.log('🔍 Supabase 클라이언트:', {
          url: supabase.supabaseUrl,
          hasKey: !!supabase.supabaseKey
        })
        
        // 직접 요청 - fetch로 직접 테스트
        let queryResult: any
        try {
          console.log('🚀 supabase.from("products").select() 호출 직전...')
          
          // 직접 fetch로 테스트
          const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
          const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
          
          console.log('🌐 직접 fetch 테스트 시작...')
          console.log('URL:', `${supabaseUrl}/rest/v1/products`)
          console.log('Key 존재:', !!supabaseKey)
          
          const fetchStartTime = Date.now()
          const fetchResponse = await fetch(`${supabaseUrl}/rest/v1/products?select=*&order=created_at.desc`, {
            method: 'GET',
            headers: {
              'apikey': supabaseKey,
              'Authorization': `Bearer ${supabaseKey}`,
              'Content-Type': 'application/json',
              'Prefer': 'count=exact'
            }
          })
          
          const fetchEndTime = Date.now()
          console.log('📡 fetch 응답 시간:', fetchEndTime - fetchStartTime, 'ms')
          console.log('📡 fetch 상태:', fetchResponse.status, fetchResponse.statusText)
          console.log('📡 fetch 헤더:', Object.fromEntries(fetchResponse.headers.entries()))
          
          if (!fetchResponse.ok) {
            const errorText = await fetchResponse.text()
            console.error('❌ fetch 오류:', errorText)
            throw new Error(`HTTP ${fetchResponse.status}: ${errorText}`)
          }
          
          const data = await fetchResponse.json()
          const countHeader = fetchResponse.headers.get('content-range')
          const count = countHeader ? parseInt(countHeader.split('/')[1]) : data.length
          
          queryResult = {
            data: data,
            error: null,
            count: count
          }
          
          console.log('✅ fetch 완료!')
        } catch (fetchError: any) {
          console.error('❌ fetch 중 오류 발생:', fetchError)
          console.error('오류 타입:', typeof fetchError)
          console.error('오류 메시지:', fetchError?.message)
          console.error('오류 스택:', fetchError?.stack)
          
          // Supabase 클라이언트로 재시도
          console.log('🔄 Supabase 클라이언트로 재시도...')
          try {
            queryResult = await supabase
              .from('products')
              .select('*', { count: 'exact' })
              .order('created_at', { ascending: false })
            console.log('✅ Supabase 클라이언트 재시도 완료!')
          } catch (supabaseError: any) {
            console.error('❌ Supabase 클라이언트 재시도 실패:', supabaseError)
            throw fetchError // 원래 fetch 오류를 throw
          }
        }
        
        const endTime = Date.now()
        console.log('📡 API 응답 시간:', endTime - startTime, 'ms')
        console.log('📡 전체 응답:', queryResult)
        console.log('📡 응답 데이터:', { 
          dataLength: queryResult?.data?.length || 0, 
          error: queryResult?.error ? {
            message: queryResult.error.message,
            code: queryResult.error.code,
            details: queryResult.error.details,
            hint: queryResult.error.hint
          } : null, 
          count: queryResult?.count 
        })
        
        const { data, error, count } = queryResult || {}
        
        if (error) {
          console.error('❌ 상품 조회 오류 (ALL):', error)
          console.error('오류 전체:', JSON.stringify(error, null, 2))
          console.error('오류 코드:', error.code)
          console.error('오류 메시지:', error.message)
          console.error('오류 상세:', error.details)
          console.error('오류 힌트:', error.hint)
          
          // 네트워크 오류인지 확인
          if (error.message?.includes('fetch') || error.message?.includes('network')) {
            alert('네트워크 오류가 발생했습니다. 인터넷 연결을 확인해주세요.')
          } else if (error.code === 'PGRST301' || error.message?.includes('permission') || error.message?.includes('RLS')) {
            alert('권한 오류: RLS 정책을 확인해주세요.\nSupabase SQL Editor에서 disable_rls_completely.sql을 실행하세요.')
          } else {
            alert('상품 조회 오류: ' + error.message + '\n콘솔을 확인해주세요.')
          }
          setProducts([])
          return
        }
        
        console.log('✅ 전체 상품 조회 성공:', data?.length || 0, '개 (count:', count, ')')
        if (data && data.length > 0) {
          console.log('📦 상품 목록:', data.map(p => ({ id: p.id, name: p.name, category_id: p.category_id })))
          console.log('📦 첫 번째 상품 샘플:', data[0])
          setProducts(data)
        } else {
          console.warn('⚠️ 상품이 없습니다!')
          console.warn('💡 Supabase Dashboard에서 products 테이블에 데이터가 있는지 확인해주세요.')
          console.warn('💡 Table Editor > products 테이블을 확인하세요.')
          setProducts([])
        }
      } else {
        const categoryName = selectedBrand === 'POLO' ? 'Polo' : 'Tommy'
        console.log('🔍 카테고리 조회:', categoryName)
        
        // 직접 fetch로 카테고리 ID 조회
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
        const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
        
        console.log('🌐 카테고리 fetch 테스트 시작...')
        const categoryFetchResponse = await fetch(`${supabaseUrl}/rest/v1/categories?name=eq.${categoryName}&select=id`, {
          method: 'GET',
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
          }
        })
        
        if (!categoryFetchResponse.ok) {
          const errorText = await categoryFetchResponse.text()
          console.error('❌ 카테고리 fetch 오류:', errorText)
          throw new Error(`카테고리 조회 실패: ${errorText}`)
        }
        
        const categoryData = await categoryFetchResponse.json()
        if (!categoryData || categoryData.length === 0) {
          console.error('❌ 카테고리를 찾을 수 없습니다:', categoryName)
          setProducts([])
          return
        }
        
        const category = categoryData[0]
        console.log('✅ 카테고리 조회 성공:', categoryName, 'ID:', category.id)

        // 해당 카테고리의 상품 조회 (fetch 사용)
        console.log('📡 API 요청 시작: products 테이블 조회 (category_id:', category.id, ')')
        const productsFetchResponse = await fetch(`${supabaseUrl}/rest/v1/products?category_id=eq.${category.id}&select=*&order=created_at.desc`, {
          method: 'GET',
          headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'count=exact'
          }
        })
        
        if (!productsFetchResponse.ok) {
          const errorText = await productsFetchResponse.text()
          console.error('❌ 상품 fetch 오류:', errorText)
          throw new Error(`상품 조회 실패: ${errorText}`)
        }
        
        const data = await productsFetchResponse.json()
        const countHeader = productsFetchResponse.headers.get('content-range')
        const count = countHeader ? parseInt(countHeader.split('/')[1]) : data.length
        
        console.log('📡 API 응답:', { data, count })
        console.log(`✅ ${categoryName} 상품 조회 성공:`, data?.length || 0, '개 (count:', count, ')')
        
        if (data && data.length > 0) {
          console.log('📦 상품 목록:', data.map(p => ({ id: p.id, name: p.name })))
          console.log('📦 첫 번째 상품 샘플:', data[0])
          setProducts(data)
          // 상품 설정 후 즉시 필터링
          setTimeout(() => filterProducts(), 0)
        } else {
          console.warn(`⚠️ ${categoryName} 상품이 없습니다!`)
          console.warn('💡 Supabase Dashboard에서 products 테이블에 category_id=' + category.id + '인 상품이 있는지 확인해주세요.')
          setProducts([])
          setFilteredProducts([])
        }
      }
    } catch (error) {
      console.error('❌ 상품 조회 오류:', error)
      setProducts([]) // 오류 시 빈 배열로 설정
    } finally {
      setLoading(false)
    }
  }

  const filterProducts = () => {
    // products가 비어있거나 로딩 중이면 필터링하지 않음
    if (products.length === 0 || loading) {
      setFilteredProducts([])
      return
    }
    
    let filtered = products
    console.log('필터링 시작 - 전체 상품:', products.length, '개')
    console.log('선택된 카테고리:', selectedCategory)
    console.log('선택된 서브카테고리:', selectedSubCategory)
    console.log('선택된 성별:', selectedGender)

    // 상세 카테고리 필터링
    if (selectedCategory !== 'all') {
      const mapping = categoryMapping[selectedCategory]
      if (mapping) {
        // subcategory와 gender로 필터링
        if (mapping.subcategory) {
          filtered = filtered.filter(p => p.subcategory === mapping.subcategory)
          console.log('서브카테고리 필터링 후:', filtered.length, '개')
        }
        if (mapping.gender) {
          filtered = filtered.filter(p => p.gender === mapping.gender)
          console.log('성별 필터링 후:', filtered.length, '개')
        }
      } else {
        // 매핑이 없는 경우 이름으로 필터링 (fallback)
        const categoryName = selectedCategory.toLowerCase()
        filtered = filtered.filter(p => {
          const productName = p.name?.toLowerCase() || ''
          const description = p.description?.toLowerCase() || ''
          
          if (selectedCategory === '니트/스웨터') {
            return productName.includes('니트') || productName.includes('스웨터') || 
                   description.includes('니트') || description.includes('스웨터')
          }
          if (selectedCategory === '티셔츠') {
            return productName.includes('티셔츠') || productName.includes('티') || 
                   description.includes('티셔츠') || description.includes('티')
          }
          if (selectedCategory === '셔츠/블라우스') {
            return productName.includes('셔츠') || productName.includes('블라우스') || 
                   description.includes('셔츠') || description.includes('블라우스')
          }
          if (selectedCategory === '남성 아우터' || selectedCategory === '여성 아우터') {
            return productName.includes('아우터') || productName.includes('재킷') || 
                   productName.includes('코트') || description.includes('아우터')
          }
          if (selectedCategory === '팬츠') {
            return productName.includes('팬츠') || productName.includes('바지') || 
                   description.includes('팬츠') || description.includes('바지')
          }
          if (selectedCategory === '데님') {
            return productName.includes('데님') || productName.includes('청바지') || 
                   description.includes('데님') || description.includes('청바지')
          }
          if (selectedCategory === '원피스') {
            return productName.includes('원피스') || description.includes('원피스')
          }
          if (selectedCategory === '스커트') {
            return productName.includes('스커트') || description.includes('스커트')
          }
          if (selectedCategory === '언더웨어') {
            return productName.includes('언더웨어') || productName.includes('속옷') || 
                   description.includes('언더웨어') || description.includes('속옷')
          }
          if (selectedCategory === '남아') {
            return productName.includes('남아') || productName.includes('키즈') || 
                   description.includes('남아') || description.includes('키즈')
          }
          if (selectedCategory === '여아') {
            return productName.includes('여아') || productName.includes('키즈') || 
                   description.includes('여아') || description.includes('키즈')
          }
          if (selectedCategory === '모자') {
            return productName.includes('모자') || productName.includes('캡') || 
                   description.includes('모자') || description.includes('캡')
          }
          if (selectedCategory === '가방') {
            return productName.includes('가방') || productName.includes('백') || 
                   description.includes('가방') || description.includes('백')
          }
          if (selectedCategory === '신발') {
            return productName.includes('신발') || productName.includes('슈즈') || 
                   description.includes('신발') || description.includes('슈즈')
          }
          if (selectedCategory === '악세서리') {
            return productName.includes('악세서리') || productName.includes('액세서리') || 
                   description.includes('악세서리') || description.includes('액세서리')
          }
          return true
        })
      }
    }

    console.log('최종 필터링된 상품:', filtered.length, '개')
    setFilteredProducts(filtered)
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600">로딩 중...</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      {/* 상품 그리드 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            onClick={() => navigate(`/product/${product.id}`)}
            className="bg-white cursor-pointer group"
          >
            {/* 이미지 영역 */}
            <div className="relative overflow-hidden aspect-square mb-3">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                  <span className="text-gray-400 text-sm">이미지 없음</span>
                </div>
              )}
              {product.is_sold_out || (product.stock === 0 && (!product.stock_by_size || Object.keys(product.stock_by_size).length === 0)) && (
                <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center">
                  <span className="text-white font-semibold text-sm">품절</span>
                </div>
              )}
            </div>
            
            {/* 상품 정보 */}
            <div className="space-y-1">
              <h3 className="text-sm text-gray-900 line-clamp-2 leading-snug font-normal group-hover:text-gray-700 transition-colors mb-1">
                {product.name}
              </h3>
              <p className="text-base font-semibold text-gray-900 mb-1">
                ${product.price.toLocaleString()}
              </p>
              {(() => {
                // stock_by_size 처리 (JSONB 타입이 문자열일 수 있으므로 파싱 처리)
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
                
                if (isSoldOut) {
                  return null // 이미지 위에 품절 표시
                } else if (stockBySize && typeof stockBySize === 'object' && Object.keys(stockBySize).length > 0) {
                  return (
                    <div className="text-xs text-gray-600 pt-1">
                      {Object.entries(stockBySize).map(([size, stock], index) => (
                        <span key={size}>
                          <span className="font-medium text-gray-700">{size}</span>
                          <span className="text-gray-600">:{stock}</span>
                          {index < Object.entries(stockBySize).length - 1 && ' '}
                        </span>
                      ))}
                    </div>
                  )
                } else {
                  return <span className="text-xs text-gray-500 pt-1">재고: {product.stock}개</span>
                }
              })()}
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-20">
          <p className="text-gray-400 text-sm">상품이 없습니다.</p>
        </div>
      )}
    </div>
  )
}

