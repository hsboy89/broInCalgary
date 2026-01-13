-- Products 테이블에 사이즈 관련 컬럼 추가
ALTER TABLE products
ADD COLUMN IF NOT EXISTS size VARCHAR(10);

ALTER TABLE products
ADD COLUMN IF NOT EXISTS stock_by_size JSONB;

-- 기존 정책 삭제 (이미 존재하는 경우)
DROP POLICY IF EXISTS "Allow all operations" ON products;
DROP POLICY IF EXISTS "Allow all operations" ON categories;
DROP POLICY IF EXISTS "Allow all operations" ON orders;

-- Products 테이블 정책 재생성
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations" ON products
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Categories 테이블 정책 재생성
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations" ON categories
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Orders 테이블 정책 재생성
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations" ON orders
  FOR ALL
  USING (true)
  WITH CHECK (true);

