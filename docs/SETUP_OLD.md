# Alberta Pick - Supabase 설정 가이드

## 1. 데이터베이스 스키마 생성

Supabase Dashboard → SQL Editor에서 다음 SQL을 실행하세요:

```sql
-- Categories 테이블 생성
CREATE TABLE IF NOT EXISTS categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 초기 카테고리 데이터 삽입
INSERT INTO categories (name) VALUES ('Polo'), ('Tommy')
ON CONFLICT (name) DO NOTHING;

-- Products 테이블 생성
CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  description TEXT,
  image_url TEXT,
  subcategory VARCHAR(50), -- 상의, 하의, 잡화, 키즈
  is_sold_out BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders 테이블 생성
CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  customer_name VARCHAR(100) NOT NULL,
  custom_id VARCHAR(20) NOT NULL, -- 개인통관고유부호
  phone VARCHAR(20),
  address TEXT,
  notes TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending, paid, buying_request, shipping, completed
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성 (성능 최적화)
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_subcategory ON products(subcategory);
CREATE INDEX IF NOT EXISTS idx_products_is_sold_out ON products(is_sold_out);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_product_id ON orders(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- updated_at 자동 업데이트 트리거 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Products 테이블 트리거
DROP TRIGGER IF EXISTS update_products_updated_at ON products;
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Orders 테이블 트리거
DROP TRIGGER IF EXISTS update_orders_updated_at ON orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

## 2. Storage 버킷 생성

1. Supabase Dashboard → Storage로 이동
2. "New bucket" 클릭
3. 버킷 이름: `product-images`
4. Public bucket 체크 (중요!)
5. "Create bucket" 클릭

## 3. RLS (Row Level Security) 정책 설정

### Categories 테이블
- Table Editor → categories → RLS policies
- "Enable RLS" 체크 해제 또는 모든 사용자 읽기 허용

### Products 테이블
- Table Editor → products → RLS policies
- "Enable RLS" 체크 해제 또는 모든 사용자 읽기/쓰기 허용
- 또는 다음 정책 추가:
  - SELECT: `true` (모든 사용자 읽기 허용)
  - INSERT: `true` (모든 사용자 쓰기 허용)
  - UPDATE: `true` (모든 사용자 수정 허용)

### Orders 테이블
- Table Editor → orders → RLS policies
- "Enable RLS" 체크 해제 또는 모든 사용자 읽기/쓰기 허용
- 또는 다음 정책 추가:
  - SELECT: `true` (모든 사용자 읽기 허용)
  - INSERT: `true` (모든 사용자 쓰기 허용)
  - UPDATE: `true` (모든 사용자 수정 허용)

### Storage 버킷
- Storage → product-images → Policies
- "Enable RLS" 체크 해제 또는 Public 읽기/쓰기 허용

## 4. 개발 서버 재시작

환경 변수 변경 후 개발 서버를 재시작하세요:

```bash
# 현재 실행 중인 서버 중지 (Ctrl+C)
npm run dev
```

## 5. 테스트

1. 메인 페이지: http://localhost:5173
2. 관리자 업로드: http://localhost:5173/admin/upload
3. 주문 대시보드: http://localhost:5173/admin/dashboard

