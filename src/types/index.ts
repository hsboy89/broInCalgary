export interface Category {
  id: number
  name: string
  created_at?: string
}

export interface Product {
  id: number
  category_id: number
  name: string
  price: number
  stock: number
  description?: string
  image_url?: string
  subcategory?: string // 상의, 하의, 잡화, 키즈
  gender?: string // 남성, 여성
  size?: string // XS, S, M, L, XL (단일 사이즈용, 레거시)
  stock_by_size?: Record<string, number> // 사이즈별 재고 { "XS": 5, "S": 10, "M": 8 }
  is_sold_out?: boolean
  created_at?: string
}

export interface Order {
  id: number
  product_id: number
  user_id?: string // 주문한 사용자 ID
  customer_name: string
  custom_id: string // 개인통관고유부호
  status: 'pending' | 'paid' | 'buying_request' | 'shipping' | 'completed'
  phone?: string
  address?: string
  notes?: string
  selected_size?: string // 주문한 사이즈
  selected_quantity?: number // 주문 수량
  created_at?: string
  product?: Product
}

export type BrandTab = 'ALL' | 'POLO' | 'TOMMY'
export type SubCategory = 'all' | '상의' | '하의' | '잡화' | '키즈'
export type Gender = 'all' | '남성' | '여성'
export type DetailCategory = 
  | 'all'
  | '니트/스웨터' | '티셔츠' | '셔츠/블라우스' | '셔츠' | '남성 아우터' | '여성 아우터' | '팬츠' | '데님' | '원피스' | '스커트' | '언더웨어'
  | '남아' | '여아'
  | '모자' | '가방' | '신발' | '악세서리'

