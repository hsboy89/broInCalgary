-- RLS 정책 해결 방법
-- 방법 1: RLS 비활성화 (개발/테스트용)

-- Categories 테이블
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;

-- Products 테이블
ALTER TABLE products DISABLE ROW LEVEL SECURITY;

-- Orders 테이블
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;

-- 방법 2: RLS 활성화 + 모든 사용자 허용 정책 추가 (프로덕션용)
-- 아래 주석을 해제하고 방법 1을 주석 처리하면 됩니다

/*
-- Categories 테이블 정책
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all operations" ON categories;
CREATE POLICY "Allow all operations" ON categories
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Products 테이블 정책
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all operations" ON products;
CREATE POLICY "Allow all operations" ON products
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Orders 테이블 정책
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all operations" ON orders;
CREATE POLICY "Allow all operations" ON orders
  FOR ALL
  USING (true)
  WITH CHECK (true);
*/

