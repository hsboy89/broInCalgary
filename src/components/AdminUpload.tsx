import { useState } from 'react'
import { supabase } from '../lib/supabase'
import type { BrandTab, DetailCategory } from '../types'

export default function AdminUpload() {
  const [selectedBrand, setSelectedBrand] = useState<BrandTab>('POLO')
  const [selectedGender, setSelectedGender] = useState<string>('')
  const [selectedDetailCategory, setSelectedDetailCategory] = useState<DetailCategory>('all')
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [stockBySize, setStockBySize] = useState<Record<string, number>>({})
  const [productName, setProductName] = useState('')
  const [price, setPrice] = useState('')
  const [stock, setStock] = useState('')
  const [description, setDescription] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  // 사이즈 옵션
  const sizeOptions = {
    women: ['XS', 'S', 'M'],
    men: ['S', 'M', 'L', 'XL'],
  }

  // 성별과 상세 카테고리 매핑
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

  const handleGenderChange = (gender: string) => {
    setSelectedGender(gender)
    setSelectedDetailCategory('all')
    setStockBySize({}) // 성별 변경 시 사이즈별 재고 초기화
  }

  const handleDetailCategoryChange = (category: DetailCategory) => {
    setSelectedDetailCategory(category)
    const mapping = categoryMapping[category]
    if (mapping?.gender) {
      setSelectedGender(mapping.gender)
    }
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!imageFile) {
      alert('이미지를 선택해주세요.')
      return
    }

    setUploading(true)
    try {
      // 카테고리 ID 조회
      const categoryName = selectedBrand === 'POLO' ? 'Polo' : 'Tommy'
      const { data: category, error: categoryError } = await supabase
        .from('categories')
        .select('id')
        .eq('name', categoryName)
        .single()

      if (categoryError) throw categoryError

      // 이미지 업로드
      const fileExt = imageFile.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`
      const filePath = `products/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, imageFile)

      if (uploadError) {
        if (uploadError.message.includes('Bucket not found') || uploadError.message.includes('not found')) {
          throw new Error('Storage 버킷이 존재하지 않습니다. Supabase Dashboard → Storage에서 "product-images" 버킷을 생성해주세요.')
        }
        throw uploadError
      }

      // Public URL 가져오기
      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath)

      // 카테고리 매핑 정보 가져오기
      const mapping = selectedDetailCategory !== 'all' ? categoryMapping[selectedDetailCategory] : {}
      const finalSubcategory = mapping?.subcategory || ''
      const finalGender = mapping?.gender || selectedGender || null

      // 사이즈별 재고 합계 계산 (stock_by_size가 있으면 합계, 없으면 기존 stock 사용)
      const totalStock = Object.keys(stockBySize).length > 0
        ? Object.values(stockBySize).reduce((sum, val) => sum + (val || 0), 0)
        : parseInt(stock) || 0

      // 상품 데이터 저장
      const { error: insertError } = await supabase
        .from('products')
        .insert({
          category_id: category.id,
          name: productName,
          price: parseFloat(price),
          stock: totalStock,
          description: description || null,
          image_url: publicUrl,
          subcategory: finalSubcategory || null,
          gender: finalGender,
          size: selectedSize || null,
          stock_by_size: Object.keys(stockBySize).length > 0 ? stockBySize : null,
          is_sold_out: false,
        })

      if (insertError) throw insertError

      alert('상품이 성공적으로 등록되었습니다!')
      // 폼 초기화
      setProductName('')
      setPrice('')
      setStock('')
      setDescription('')
      setSelectedGender('')
      setSelectedDetailCategory('all')
      setSelectedSize('')
      setStockBySize({})
      setImageFile(null)
      setImagePreview(null)
    } catch (error: any) {
      console.error('업로드 오류:', error)
      const errorMessage = error?.message || '상품 등록 중 오류가 발생했습니다.'
      
      if (errorMessage.includes('버킷') || errorMessage.includes('Bucket not found')) {
        alert(`❌ ${errorMessage}\n\n📋 해결 방법:\n1. Supabase Dashboard 접속\n2. Storage 메뉴로 이동\n3. "New bucket" 클릭\n4. 버킷 이름: product-images\n5. "Public bucket" 체크 후 생성`)
      } else if (errorMessage.includes('row-level security') || errorMessage.includes('RLS')) {
        if (errorMessage.includes('Storage') || errorMessage.includes('storage')) {
          alert(`❌ Storage 버킷 RLS 정책 오류: ${errorMessage}\n\n📋 해결 방법:\n1. Supabase Dashboard → Storage 접속\n2. "product-images" 버킷 클릭\n3. "Policies" 탭으로 이동\n4. "Disable RLS" 클릭\n또는\n5. "New policy" → "Allow public uploads" 정책 추가`)
        } else {
          alert(`❌ RLS 정책 오류: ${errorMessage}\n\n📋 해결 방법:\n1. Supabase Dashboard → SQL Editor 접속\n2. supabase/fix_rls_policies.sql 파일의 SQL 실행\n또는\n3. Table Editor → 각 테이블 → RLS 비활성화`)
        }
      } else {
        alert(`❌ ${errorMessage}`)
      }
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">현장 업로드</h2>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-6 space-y-4">
        {/* 브랜드 선택 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            브랜드 선택 <span className="text-red-500">*</span>
          </label>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => setSelectedBrand('POLO')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                selectedBrand === 'POLO'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              POLO
            </button>
            <button
              type="button"
              onClick={() => setSelectedBrand('TOMMY')}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                selectedBrand === 'TOMMY'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
            >
              TOMMY
            </button>
          </div>
        </div>

        {/* 성별/카테고리 선택 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            성별/카테고리 <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-4 gap-2 mb-4">
            <button
              type="button"
              onClick={() => handleGenderChange('여성')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                selectedGender === '여성'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              여성
            </button>
            <button
              type="button"
              onClick={() => handleGenderChange('남성')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                selectedGender === '남성'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              남성
            </button>
            <button
              type="button"
              onClick={() => handleGenderChange('키즈')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                selectedGender === '키즈'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              키즈
            </button>
            <button
              type="button"
              onClick={() => handleGenderChange('잡화')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                selectedGender === '잡화'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              잡화
            </button>
          </div>

          {/* 상세 카테고리 선택 */}
          {selectedGender && (
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                상세 카테고리
              </label>
              <div className="grid grid-cols-2 gap-2">
                {selectedGender === '여성' && categoryItems.women.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleDetailCategoryChange(item.value)}
                    className={`px-4 py-2 rounded-lg text-sm text-left transition-colors ${
                      selectedDetailCategory === item.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
                {selectedGender === '남성' && categoryItems.men.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleDetailCategoryChange(item.value)}
                    className={`px-4 py-2 rounded-lg text-sm text-left transition-colors ${
                      selectedDetailCategory === item.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
                {selectedGender === '키즈' && categoryItems.kids.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleDetailCategoryChange(item.value)}
                    className={`px-4 py-2 rounded-lg text-sm text-left transition-colors ${
                      selectedDetailCategory === item.value
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
                {selectedGender === '잡화' && categoryItems.accessories.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleDetailCategoryChange(item.value)}
                    className={`px-4 py-2 rounded-lg text-sm text-left transition-colors ${
                      selectedDetailCategory === item.value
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

        {/* 상품명 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            상품명 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* 가격 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            가격 (CAD) <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* 사이즈별 재고 */}
        {(selectedGender === '여성' || selectedGender === '남성') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              사이즈별 재고 {selectedGender === '여성' ? '(XS / S / M)' : '(S / M / L / XL)'} <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-3">
              {selectedGender === '여성' && sizeOptions.women.map((size) => (
                <div key={size}>
                  <label className="block text-xs text-gray-600 mb-1">{size}</label>
                  <input
                    type="number"
                    min="0"
                    value={stockBySize[size] || ''}
                    onChange={(e) => {
                      const value = e.target.value === '' ? 0 : parseInt(e.target.value) || 0
                      setStockBySize({ ...stockBySize, [size]: value })
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="0"
                  />
                </div>
              ))}
              {selectedGender === '남성' && sizeOptions.men.map((size) => (
                <div key={size}>
                  <label className="block text-xs text-gray-600 mb-1">{size}</label>
                  <input
                    type="number"
                    min="0"
                    value={stockBySize[size] || ''}
                    onChange={(e) => {
                      const value = e.target.value === '' ? 0 : parseInt(e.target.value) || 0
                      setStockBySize({ ...stockBySize, [size]: value })
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                    placeholder="0"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 재고 (사이즈별 재고가 없을 때 사용) */}
        {selectedGender !== '여성' && selectedGender !== '남성' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              재고 <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        )}

        {/* 설명 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            설명
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* 이미지 업로드 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            상품 이미지 <span className="text-red-500">*</span>
          </label>
          <input
            type="file"
            accept="image/*"
            required
            onChange={handleImageChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
          />
          {imagePreview && (
            <div className="mt-4">
              <img
                src={imagePreview}
                alt="미리보기"
                className="w-full max-w-md h-64 object-cover rounded-lg"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {uploading ? '업로드 중...' : '즉시 게시하기'}
        </button>
      </form>
    </div>
  )
}

