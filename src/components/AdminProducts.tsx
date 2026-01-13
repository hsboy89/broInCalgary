import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import type { Product, DetailCategory } from '../types'

interface EditingProduct extends Product {
  editingName?: string
  editingPrice?: string
  editingStock?: string
  editingGender?: string
  editingCategoryId?: number
  editingDetailCategory?: DetailCategory
  editingSubcategory?: string
  editingSize?: string
  editingStockBySize?: Record<string, number>
}

export default function AdminProducts() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<EditingProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([])

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .order('name')

      if (error) throw error
      setCategories(data || [])
    } catch (error) {
      console.error('카테고리 조회 오류:', error)
    }
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(name)
        `)
        .order('created_at', { ascending: false })

      if (error) throw error
      setProducts(data || [])
    } catch (error) {
      console.error('상품 조회 오류:', error)
    } finally {
      setLoading(false)
    }
  }

  // 카테고리 매핑
  const categoryMapping: Record<DetailCategory, { subcategory?: string; gender?: string }> = {
    'all': {},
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

  // 역매핑: subcategory + gender → DetailCategory 찾기
  const findDetailCategory = (subcategory: string | null | undefined, gender: string | null | undefined): DetailCategory => {
    if (!subcategory) return 'all'
    
    // gender가 있는 경우 정확한 매칭 찾기
    if (gender) {
      for (const [detail, mapping] of Object.entries(categoryMapping)) {
        if (mapping.subcategory === subcategory && mapping.gender === gender) {
          return detail as DetailCategory
        }
      }
    }
    
    // gender가 없거나 매칭이 안 된 경우, subcategory만 매칭
    // 단, 여러 개가 있을 수 있으므로 첫 번째 것을 반환
    for (const [detail, mapping] of Object.entries(categoryMapping)) {
      if (mapping.subcategory === subcategory && !mapping.gender) {
        return detail as DetailCategory
      }
    }
    
    return 'all'
  }

  // 성별별 상세 카테고리
  const categoryItems = {
    women: [
      { name: '니트/스웨터', value: '니트/스웨터' as DetailCategory },
      { name: '티셔츠', value: '티셔츠' as DetailCategory },
      { name: '셔츠/블라우스', value: '셔츠/블라우스' as DetailCategory },
      { name: '아우터', value: '여성 아우터' as DetailCategory },
      { name: '팬츠', value: '팬츠' as DetailCategory },
      { name: '데님', value: '데님' as DetailCategory },
      { name: '원피스', value: '원피스' as DetailCategory },
      { name: '스커트', value: '스커트' as DetailCategory },
    ],
    men: [
      { name: '티셔츠', value: '티셔츠' as DetailCategory },
      { name: '셔츠', value: '셔츠' as DetailCategory },
      { name: '니트/스웨터', value: '니트/스웨터' as DetailCategory },
      { name: '아우터', value: '남성 아우터' as DetailCategory },
      { name: '팬츠', value: '팬츠' as DetailCategory },
      { name: '데님', value: '데님' as DetailCategory },
      { name: '언더웨어', value: '언더웨어' as DetailCategory },
    ],
    kids: [
      { name: '남아', value: '남아' as DetailCategory },
      { name: '여아', value: '여아' as DetailCategory },
    ],
    accessories: [
      { name: '모자', value: '모자' as DetailCategory },
      { name: '가방', value: '가방' as DetailCategory },
      { name: '신발', value: '신발' as DetailCategory },
      { name: '악세서리', value: '악세서리' as DetailCategory },
    ],
  }

  // 사이즈 옵션
  const sizeOptions = {
    women: ['XS', 'S', 'M'],
    men: ['S', 'M', 'L', 'XL'],
  }

  const startEditing = (product: EditingProduct) => {
    setEditingId(product.id)
    const detailCategory = findDetailCategory(product.subcategory, product.gender)
    
    // stock_by_size 초기화 (있으면 사용, 없으면 빈 객체)
    const initialStockBySize = product.stock_by_size && typeof product.stock_by_size === 'object'
      ? { ...product.stock_by_size }
      : {}
    
    setProducts(products.map(p => 
      p.id === product.id 
        ? {
            ...p,
            editingName: p.name,
            editingPrice: p.price.toString(),
            editingStock: p.stock.toString(),
            editingGender: p.gender || '',
            editingCategoryId: p.category_id,
            editingDetailCategory: detailCategory,
            editingSubcategory: p.subcategory || '',
            editingSize: p.size || '',
            editingStockBySize: initialStockBySize
          }
        : p
    ))
  }

  const cancelEditing = () => {
    setEditingId(null)
    setProducts(products.map(p => ({
      ...p,
      editingName: undefined,
      editingPrice: undefined,
      editingStock: undefined,
      editingGender: undefined,
      editingCategoryId: undefined,
      editingDetailCategory: undefined,
      editingSubcategory: undefined,
      editingSize: undefined,
      editingStockBySize: undefined
    })))
  }

  const handleGenderChange = (productId: number, genderOrCategory: string) => {
    // 키즈나 잡화의 경우 subcategory로 저장
    if (genderOrCategory === '키즈') {
      updateProductField(productId, 'editingSubcategory', '키즈')
      updateProductField(productId, 'editingGender', '')
      updateProductField(productId, 'editingDetailCategory', 'all' as DetailCategory)
      // 키즈/잡화는 사이즈별 재고 초기화
      updateProductField(productId, 'editingStockBySize', {})
    } else if (genderOrCategory === '잡화') {
      updateProductField(productId, 'editingSubcategory', '잡화')
      updateProductField(productId, 'editingGender', '')
      updateProductField(productId, 'editingDetailCategory', 'all' as DetailCategory)
      // 키즈/잡화는 사이즈별 재고 초기화
      updateProductField(productId, 'editingStockBySize', {})
    } else {
      // 여성/남성의 경우
      updateProductField(productId, 'editingGender', genderOrCategory)
      updateProductField(productId, 'editingSubcategory', '')
      updateProductField(productId, 'editingDetailCategory', 'all' as DetailCategory)
      // 성별 변경 시 사이즈별 재고 초기화 (새 사이즈 옵션이 적용되므로)
      updateProductField(productId, 'editingStockBySize', {})
    }
  }

  const handleDetailCategoryChange = (productId: number, category: DetailCategory) => {
    updateProductField(productId, 'editingDetailCategory', category)
    const mapping = categoryMapping[category]
    if (mapping?.gender) {
      updateProductField(productId, 'editingGender', mapping.gender)
    }
    if (mapping?.subcategory) {
      updateProductField(productId, 'editingSubcategory', mapping.subcategory)
    }
  }

  const updateProductField = (id: number, field: string, value: string | number | Record<string, number>) => {
    setProducts(products.map(p => 
      p.id === id ? { ...p, [field]: value } : p
    ))
  }

  const updateStockBySize = (productId: number, size: string, stock: number) => {
    setProducts(products.map(p => {
      if (p.id === productId) {
        const currentStockBySize = p.editingStockBySize || {}
        const newStockBySize = {
          ...currentStockBySize,
          [size]: stock
        }
        // 전체 재고 합계 계산
        const totalStock = Object.values(newStockBySize).reduce((sum, val) => sum + (val || 0), 0)
        return {
          ...p,
          editingStockBySize: newStockBySize,
          editingStock: totalStock.toString()
        }
      }
      return p
    }))
  }

  const saveProduct = async (product: EditingProduct) => {
    try {
      // 카테고리 매핑 정보 가져오기
      const mapping = product.editingDetailCategory && product.editingDetailCategory !== 'all' 
        ? categoryMapping[product.editingDetailCategory] 
        : {}
      const finalSubcategory = mapping?.subcategory || product.editingSubcategory || null
      const finalGender = mapping?.gender || product.editingGender || null

      // stock_by_size 계산 (있으면 사용, 없으면 전체 stock 사용)
      const stockBySize = product.editingStockBySize && Object.keys(product.editingStockBySize).length > 0
        ? product.editingStockBySize
        : null
      const totalStock = stockBySize
        ? Object.values(stockBySize).reduce((sum, val) => sum + (val || 0), 0)
        : parseInt(product.editingStock || '0')

      const updateData: any = {
        name: product.editingName,
        price: parseFloat(product.editingPrice || '0'),
        stock: totalStock,
        gender: finalGender,
        subcategory: finalSubcategory,
        size: product.editingSize || null,
        is_sold_out: totalStock === 0,
      }

      // stock_by_size가 있으면 추가
      if (stockBySize) {
        updateData.stock_by_size = stockBySize
      }

      if (product.editingCategoryId && product.editingCategoryId !== product.category_id) {
        updateData.category_id = product.editingCategoryId
      }

      const { error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', product.id)

      if (error) throw error

      alert('상품이 수정되었습니다.')
      setEditingId(null)
      fetchProducts()
    } catch (error) {
      console.error('상품 수정 오류:', error)
      alert('상품 수정 중 오류가 발생했습니다.')
    }
  }

  const deleteProduct = async (productId: number) => {
    if (!confirm('정말 삭제하시겠습니까?')) return

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId)

      if (error) throw error
      alert('상품이 삭제되었습니다.')
      fetchProducts()
    } catch (error) {
      console.error('상품 삭제 오류:', error)
      alert('상품 삭제 중 오류가 발생했습니다.')
    }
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
      <h2 className="text-3xl font-bold mb-6">데이터 관리</h2>
      
      {/* 탭 메뉴 */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <button
          onClick={() => navigate('/admin/users')}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 whitespace-nowrap"
        >
          회원
        </button>
        <button
          onClick={() => navigate('/admin/products')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold whitespace-nowrap"
        >
          상품
        </button>
        <button
          onClick={() => navigate('/admin/dashboard')}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 whitespace-nowrap"
        >
          주문
        </button>
        <button
          onClick={() => navigate('/admin/upload')}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 whitespace-nowrap"
        >
          상품 등록
        </button>
      </div>

      {/* 추가 상품 버튼 */}
      <div className="mb-6">
        <button
          onClick={() => navigate('/admin/upload')}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          추가 상품
        </button>
      </div>

      {/* 상품 목록 */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h3 className="text-xl font-semibold">상품 ({products.length}개)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이미지</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">상품명</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">카테고리</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">가격</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">재고</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">상태</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">작업</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map((product) => {
                const isEditing = editingId === product.id
                return (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {product.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center text-xs text-gray-400">
                          없음
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      {isEditing ? (
                        <input
                          type="text"
                          value={product.editingName || ''}
                          onChange={(e) => updateProductField(product.id, 'editingName', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                      ) : (
                        <>
                          <div className="font-medium">{product.name}</div>
                          {product.subcategory && (
                            <div className="text-xs text-gray-500">{product.subcategory}</div>
                          )}
                        </>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {isEditing ? (
                        <div className="space-y-3 min-w-[300px] max-w-[400px]">
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">브랜드</label>
                            <select
                              value={product.editingCategoryId || product.category_id}
                              onChange={(e) => updateProductField(product.id, 'editingCategoryId', parseInt(e.target.value))}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                            >
                              {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>
                                  {cat.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs text-gray-500 mb-2">성별/카테고리</label>
                            <div className="grid grid-cols-4 gap-1 mb-2">
                              <button
                                type="button"
                                onClick={() => handleGenderChange(product.id, '여성')}
                                className={`px-2 py-1 text-xs rounded transition-colors ${
                                  product.editingGender === '여성'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                여성
                              </button>
                              <button
                                type="button"
                                onClick={() => handleGenderChange(product.id, '남성')}
                                className={`px-2 py-1 text-xs rounded transition-colors ${
                                  product.editingGender === '남성'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                남성
                              </button>
                              <button
                                type="button"
                                onClick={() => handleGenderChange(product.id, '키즈')}
                                className={`px-2 py-1 text-xs rounded transition-colors ${
                                  product.subcategory === '키즈' || product.editingSubcategory === '키즈'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                키즈
                              </button>
                              <button
                                type="button"
                                onClick={() => handleGenderChange(product.id, '잡화')}
                                className={`px-2 py-1 text-xs rounded transition-colors ${
                                  product.subcategory === '잡화' || product.editingSubcategory === '잡화'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                잡화
                              </button>
                            </div>
                            {(product.editingGender || product.editingSubcategory || product.subcategory) && (
                              <div className="mt-2 max-h-32 overflow-y-auto">
                                <div className="grid grid-cols-2 gap-1">
                                  {product.editingGender === '여성' && categoryItems.women.map((item) => (
                                    <button
                                      key={item.value}
                                      type="button"
                                      onClick={() => handleDetailCategoryChange(product.id, item.value)}
                                      className={`px-2 py-1 text-xs text-left rounded transition-colors ${
                                        product.editingDetailCategory === item.value
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                      }`}
                                    >
                                      {item.name}
                                    </button>
                                  ))}
                                  {product.editingGender === '남성' && categoryItems.men.map((item) => (
                                    <button
                                      key={item.value}
                                      type="button"
                                      onClick={() => handleDetailCategoryChange(product.id, item.value)}
                                      className={`px-2 py-1 text-xs text-left rounded transition-colors ${
                                        product.editingDetailCategory === item.value
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                      }`}
                                    >
                                      {item.name}
                                    </button>
                                  ))}
                                  {(product.editingSubcategory === '키즈' || product.subcategory === '키즈') && categoryItems.kids.map((item) => (
                                    <button
                                      key={item.value}
                                      type="button"
                                      onClick={() => handleDetailCategoryChange(product.id, item.value)}
                                      className={`px-2 py-1 text-xs text-left rounded transition-colors ${
                                        product.editingDetailCategory === item.value
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                      }`}
                                    >
                                      {item.name}
                                    </button>
                                  ))}
                                  {(product.editingSubcategory === '잡화' || product.subcategory === '잡화') && categoryItems.accessories.map((item) => (
                                    <button
                                      key={item.value}
                                      type="button"
                                      onClick={() => handleDetailCategoryChange(product.id, item.value)}
                                      className={`px-2 py-1 text-xs text-left rounded transition-colors ${
                                        product.editingDetailCategory === item.value
                                          ? 'bg-blue-600 text-white'
                                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                      }`}
                                    >
                                      {item.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="whitespace-nowrap">
                          {(product.category as { name: string })?.name || '-'}
                          {product.gender && ` / ${product.gender}`}
                          {product.subcategory && ` / ${product.subcategory}`}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">
                      {isEditing ? (
                        <input
                          type="number"
                          step="0.01"
                          value={product.editingPrice || ''}
                          onChange={(e) => updateProductField(product.id, 'editingPrice', e.target.value)}
                          className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                      ) : (
                        `$${product.price.toLocaleString()}`
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {isEditing ? (
                        <div className="space-y-2 min-w-[200px]">
                          {/* 여성 사이즈별 재고 입력 */}
                          {product.editingGender === '여성' && (
                            <div className="space-y-1.5">
                              {sizeOptions.women.map((size) => (
                                <div key={size} className="flex items-center gap-2">
                                  <label className="text-xs text-gray-600 w-6">{size}:</label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={product.editingStockBySize?.[size] || ''}
                                    onChange={(e) => updateStockBySize(product.id, size, parseInt(e.target.value) || 0)}
                                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                                    placeholder="0"
                                  />
                                  <span className="text-xs text-gray-400">개</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {/* 남성 사이즈별 재고 입력 */}
                          {product.editingGender === '남성' && (
                            <div className="space-y-1.5">
                              {sizeOptions.men.map((size) => (
                                <div key={size} className="flex items-center gap-2">
                                  <label className="text-xs text-gray-600 w-6">{size}:</label>
                                  <input
                                    type="number"
                                    min="0"
                                    value={product.editingStockBySize?.[size] || ''}
                                    onChange={(e) => updateStockBySize(product.id, size, parseInt(e.target.value) || 0)}
                                    className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                                    placeholder="0"
                                  />
                                  <span className="text-xs text-gray-400">개</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {/* 키즈/잡화는 일반 재고 입력 */}
                          {product.editingGender !== '여성' && product.editingGender !== '남성' && (
                            <input
                              type="number"
                              min="0"
                              value={product.editingStock || ''}
                              onChange={(e) => updateProductField(product.id, 'editingStock', e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="재고"
                            />
                          )}
                          {/* 전체 재고 표시 */}
                          {product.editingStock && (
                            <div className="text-xs text-gray-500 pt-1 border-t border-gray-200">
                              총 재고: <span className="font-semibold">{product.editingStock}개</span>
                            </div>
                          )}
                        </div>
                      ) : product.stock_by_size && typeof product.stock_by_size === 'object' && Object.keys(product.stock_by_size).length > 0 ? (
                        <div className="text-xs space-y-0.5">
                          {Object.entries(product.stock_by_size as Record<string, number>).map(([size, stock]) => (
                            <div key={size} className="flex justify-between gap-2">
                              <span className="text-blue-600">{size}:</span>
                              <span className="font-semibold">{stock}개</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        `${product.stock}개`
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {product.is_sold_out || product.stock === 0 ? (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                          품절
                        </span>
                      ) : (
                        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          판매중
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {isEditing ? (
                        <>
                          <button
                            onClick={() => saveProduct(product)}
                            className="text-green-600 hover:text-green-900"
                          >
                            저장
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="text-gray-600 hover:text-gray-900"
                          >
                            취소
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => startEditing(product)}
                            className="text-blue-600 hover:text-blue-900"
                          >
                            수정
                          </button>
                          <button
                            onClick={() => deleteProduct(product.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            삭제
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        {products.length === 0 && (
          <div className="px-6 py-12 text-center text-gray-500">
            등록된 상품이 없습니다.
          </div>
        )}
      </div>
    </div>
  )
}
