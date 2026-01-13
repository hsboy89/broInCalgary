import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import type { BrandTab, DetailCategory } from '../types'

interface HeaderProps {
  selectedBrand: BrandTab
  setSelectedBrand: (brand: BrandTab) => void
  selectedCategory?: DetailCategory
  onCategorySelect?: (category: DetailCategory) => void
}

export default function Header({ 
  selectedBrand, 
  setSelectedBrand,
  selectedCategory = 'all',
  onCategorySelect
}: HeaderProps) {
  const navigate = useNavigate()
  const { isAdmin, signOut, profile, user } = useAuth()
  const [hoveredBrand, setHoveredBrand] = useState<BrandTab | null>(null)
  const [hoveredAdmin, setHoveredAdmin] = useState(false)
  
  // 관리자 여부를 여러 방법으로 확인
  const isAdminByRole = profile?.role === 'admin'
  const isAdminByEmail = user?.email === 'hsboy89@naver.com'
  const finalIsAdmin = isAdmin || isAdminByRole || isAdminByEmail
  
  // 디버깅: isAdmin 상태 확인
  console.log('🔍 Header 렌더링')
  console.log('   - isAdmin:', isAdmin, '(타입:', typeof isAdmin, ')')
  console.log('   - profile:', profile)
  console.log('   - profile?.role:', profile?.role)
  console.log('   - user?.email:', user?.email)
  console.log('   - isAdminByRole:', isAdminByRole)
  console.log('   - isAdminByEmail:', isAdminByEmail)
  console.log('   - finalIsAdmin:', finalIsAdmin)
  console.log('   - 관리자 탭 표시 여부:', finalIsAdmin)

  const handleCategoryClick = (category: DetailCategory) => {
    if (onCategorySelect) {
      onCategorySelect(category)
    }
    setHoveredBrand(null)
  }

  const handleMouseLeave = () => {
    // 마우스가 영역을 벗어나면 호버 상태 해제
    setHoveredBrand(null)
  }

  const handleAdminMouseLeave = () => {
    setHoveredAdmin(false)
  }

  const handleAdminItemClick = (path: string) => {
    navigate(path)
    setHoveredAdmin(false)
  }

  const handleBrandAllClick = (brand: BrandTab) => {
    // 브랜드 전체 보기 클릭
    setSelectedBrand(brand)
    setHoveredBrand(null)
    if (onCategorySelect) onCategorySelect('all')
    navigate('/')
  }

  const isDropdownOpen = (brand: BrandTab) => {
    return hoveredBrand === brand
  }

  // 카테고리별 아이템 정의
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

  const renderDropdownContent = (brand: BrandTab) => (
    <div className="grid grid-cols-4 gap-8">
      {/* 여성 */}
      <div>
        <h3 className="font-semibold text-xs text-gray-900 mb-4 pb-2 border-b border-gray-200 uppercase tracking-wide">여성</h3>
        <ul className="space-y-2.5">
          {categoryItems.women.map((item) => (
            <li key={item.value}>
              <button 
                onClick={() => handleCategoryClick(item.value)}
                className={`text-left w-full text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 ${
                  selectedCategory === item.value ? 'text-gray-900 font-medium' : ''
                }`}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* 남성 */}
      <div>
        <h3 className="font-semibold text-xs text-gray-900 mb-4 pb-2 border-b border-gray-200 uppercase tracking-wide">남성</h3>
        <ul className="space-y-2.5">
          {categoryItems.men.map((item) => (
            <li key={item.value}>
              <button 
                onClick={() => handleCategoryClick(item.value)}
                className={`text-left w-full text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 ${
                  selectedCategory === item.value ? 'text-gray-900 font-medium' : ''
                }`}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* 키즈 */}
      <div>
        <h3 className="font-semibold text-xs text-gray-900 mb-4 pb-2 border-b border-gray-200 uppercase tracking-wide">키즈</h3>
        <ul className="space-y-2.5">
          {categoryItems.kids.map((item) => (
            <li key={item.value}>
              <button 
                onClick={() => handleCategoryClick(item.value)}
                className={`text-left w-full text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 ${
                  selectedCategory === item.value ? 'text-gray-900 font-medium' : ''
                }`}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* 잡화 */}
      <div>
        <h3 className="font-semibold text-xs text-gray-900 mb-4 pb-2 border-b border-gray-200 uppercase tracking-wide">잡화</h3>
        <ul className="space-y-2.5">
          {categoryItems.accessories.map((item) => (
            <li key={item.value}>
              <button 
                onClick={() => handleCategoryClick(item.value)}
                className={`text-left w-full text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 ${
                  selectedCategory === item.value ? 'text-gray-900 font-medium' : ''
                }`}
              >
                {item.name}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6">
        {/* 로고 영역 */}
        <div className="flex items-start justify-between py-6">
          <div className="flex flex-col">
            <h1 
              onClick={() => {
                setSelectedBrand('ALL')
                navigate('/')
              }}
              className="text-3xl font-bold text-gray-900 cursor-pointer tracking-tight hover:text-gray-700 transition-colors"
            >
              Bro in Calgary
            </h1>
            <p className="text-xs text-gray-500 font-normal leading-relaxed mt-1.5">
              캐나다 최저 세율 5%, 앨버타 직배송, 캘거리 사는 브라더가 아울렛에서 주문 시 바로 배송
            </p>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            {finalIsAdmin && (
              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                관리자
              </span>
            )}
            <button
              onClick={() => navigate('/mypage')}
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              마이페이지
            </button>
            <button
              onClick={async () => {
                try {
                  await signOut()
                } catch (error) {
                  console.error('로그아웃 오류:', error)
                }
              }}
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              로그아웃
            </button>
          </div>
        </div>
        
        {/* 브랜드 메뉴 */}
        <div className="flex items-center gap-1 py-3 relative">
          {/* 전체 메뉴 */}
          <button
            onClick={() => {
              setSelectedBrand('ALL')
              setHoveredBrand(null)
              if (onCategorySelect) onCategorySelect('all')
              navigate('/')
            }}
            className={`px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
              selectedBrand === 'ALL'
                ? 'text-gray-900 border-b-2 border-gray-900'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            전체
          </button>
          
          {/* POLO 메뉴 */}
          <div 
            className="relative"
            onMouseEnter={() => setHoveredBrand('POLO')}
            onMouseLeave={handleMouseLeave}
          >
            <button
              onClick={() => {
                setSelectedBrand('POLO')
                if (onCategorySelect) onCategorySelect('all')
                navigate('/')
              }}
              className={`px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
                selectedBrand === 'POLO'
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              POLO
            </button>
            
            {/* POLO 카테고리 드롭다운 */}
            {isDropdownOpen('POLO') && (
              <div 
                className="absolute top-full left-0 w-auto bg-white shadow-2xl rounded-md border border-gray-100 z-50 p-8"
                style={{ marginTop: '0px', minWidth: '800px' }}
                onMouseEnter={() => setHoveredBrand('POLO')}
                onMouseLeave={handleMouseLeave}
              >
                {renderDropdownContent('POLO')}
                <div className="mt-8 pt-6 border-t border-gray-100">
                  <button
                    onClick={() => handleBrandAllClick('POLO')}
                    className="w-full text-center px-4 py-2.5 bg-gray-900 text-white rounded-sm hover:bg-gray-800 text-sm font-medium transition-colors duration-200"
                  >
                    전체 보기
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* TOMMY 메뉴 */}
          <div 
            className="relative"
            onMouseEnter={() => setHoveredBrand('TOMMY')}
            onMouseLeave={handleMouseLeave}
          >
            <button
              onClick={() => {
                setSelectedBrand('TOMMY')
                if (onCategorySelect) onCategorySelect('all')
                navigate('/')
              }}
              className={`px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
                selectedBrand === 'TOMMY'
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              TOMMY
            </button>
            
            {/* TOMMY 카테고리 드롭다운 */}
            {isDropdownOpen('TOMMY') && (
              <div 
                className="absolute top-full left-0 w-auto bg-white shadow-2xl rounded-md border border-gray-100 z-50 p-8"
                style={{ marginTop: '0px', minWidth: '800px' }}
                onMouseEnter={() => setHoveredBrand('TOMMY')}
                onMouseLeave={handleMouseLeave}
              >
                {renderDropdownContent('TOMMY')}
                <div className="mt-8 pt-6 border-t border-gray-100">
                  <button
                    onClick={() => handleBrandAllClick('TOMMY')}
                    className="w-full text-center px-4 py-2.5 bg-gray-900 text-white rounded-sm hover:bg-gray-800 text-sm font-medium transition-colors duration-200"
                  >
                    전체 보기
                  </button>
                </div>
              </div>
            )}
          </div>

          {finalIsAdmin && (
            <div 
              className="relative"
              onMouseEnter={() => {
                setHoveredAdmin(true)
                setHoveredBrand(null) // 다른 드롭다운 닫기
              }}
              onMouseLeave={handleAdminMouseLeave}
            >
              <button
                className={`px-5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  hoveredAdmin
                    ? 'text-gray-900 border-b-2 border-gray-900'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                관리
              </button>
              
              {/* 관리 드롭다운 */}
              {hoveredAdmin && (
                <div 
                  className="absolute top-full left-0 bg-white shadow-lg rounded-md border border-gray-100 z-50"
                  style={{ marginTop: '0px', minWidth: '160px' }}
                  onMouseEnter={() => setHoveredAdmin(true)}
                  onMouseLeave={handleAdminMouseLeave}
                >
                  <div className="py-2">
                    <button
                      onClick={() => handleAdminItemClick('/admin/users')}
                      className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                    >
                      회원 관리
                    </button>
                    <button
                      onClick={() => handleAdminItemClick('/admin/products')}
                      className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                    >
                      상품 관리
                    </button>
                    <button
                      onClick={() => handleAdminItemClick('/admin/dashboard')}
                      className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                    >
                      주문 관리
                    </button>
                    <button
                      onClick={() => handleAdminItemClick('/admin/upload')}
                      className="w-full text-left px-4 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                    >
                      상품 등록
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
