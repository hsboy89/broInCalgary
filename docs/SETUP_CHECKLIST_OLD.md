# Supabase 설정 체크리스트

## 📋 단계별 설정 확인

### 1단계: Supabase 프로젝트 확인
- [ ] [Supabase Dashboard](https://app.supabase.com/project/zopddolowfrtrbrlrjxe) 접속
- [ ] 프로젝트 상태가 "Active"인지 확인
- [ ] 프로젝트가 "Paused" 상태라면 "Restore" 버튼 클릭

### 2단계: 데이터베이스 테이블 생성
- [ ] Dashboard → SQL Editor 메뉴로 이동
- [ ] 아래 SQL 스크립트를 복사하여 실행:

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
  subcategory VARCHAR(50),
  gender VARCHAR(10),
  is_sold_out BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Orders 테이블 생성
CREATE TABLE IF NOT EXISTS orders (
  id BIGSERIAL PRIMARY KEY,
  product_id BIGINT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  customer_name VARCHAR(100) NOT NULL,
  custom_id VARCHAR(20) NOT NULL,
  phone VARCHAR(20),
  address TEXT,
  notes TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 인덱스 생성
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

- [ ] SQL 실행 후 "Success" 메시지 확인
- [ ] Table Editor에서 `categories`, `products`, `orders` 테이블이 생성되었는지 확인

### 3단계: RLS (Row Level Security) 설정
- [ ] Dashboard → Authentication → Policies 메뉴로 이동
- [ ] 또는 Table Editor → 각 테이블 → RLS 활성화 해제 (테스트용)
- [ ] 또는 다음 정책 추가:
  - `categories`: SELECT 모두 허용
  - `products`: SELECT, INSERT, UPDATE 모두 허용
  - `orders`: SELECT, INSERT, UPDATE 모두 허용

### 4단계: Storage 버킷 생성
- [ ] Dashboard → Storage 메뉴로 이동
- [ ] "New bucket" 버튼 클릭
- [ ] 버킷 이름: `product-images`
- [ ] "Public bucket" 체크 (중요!)
- [ ] "Create bucket" 클릭
- [ ] 버킷이 생성되었는지 확인

### 5단계: Authentication 설정 확인
- [ ] Dashboard → Authentication → Settings 메뉴로 이동
- [ ] "Enable Email Signup"이 활성화되어 있는지 확인
- [ ] "Confirm email" 설정 확인 (테스트용으로는 비활성화 권장)

### 6단계: 관리자 계정 생성
- [ ] 브라우저에서 애플리케이션 접속
- [ ] 로그인 페이지에서 회원가입으로 전환
- [ ] 관리자 계정으로 회원가입:
  - 이메일: `admin@broincalgary.com` (또는 본인의 실제 이메일 주소)
  - 비밀번호: `admin123!@#`
- [ ] 회원가입 완료
- [ ] 동일한 계정으로 로그인
- [ ] 헤더에 "관리" 버튼이 표시되는지 확인

### 7단계: 일반 사용자 테스트
- [ ] 로그아웃
- [ ] 일반 사용자 계정으로 회원가입 시도
- [ ] Dashboard → Authentication → Users에서 사용자 확인
- [ ] 일반 사용자로 로그인 시 "관리" 버튼이 안 보이는지 확인

## ⚠️ 문제 해결

### 테이블이 보이지 않는 경우
1. SQL Editor에서 "Show all" 버튼 클릭
2. Table Editor에서 새로고침
3. 스키마가 "public"인지 확인

### 로그인이 안 되는 경우
1. Authentication → Users에서 사용자 확인
2. Authentication → Settings에서 이메일 확인 설정 확인
3. 브라우저 콘솔에서 오류 메시지 확인

### 503 오류가 계속 발생하는 경우
1. 프로젝트가 "Active" 상태인지 확인
2. 프로젝트 재시작 시도
3. 몇 분 기다린 후 다시 시도

