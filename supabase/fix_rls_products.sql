-- RLS 정책 수정 - 상품 조회 문제 해결
-- 이 스크립트는 Supabase SQL Editor에서 실행하세요

-- 1. 기존 정책 삭제
DROP POLICY IF EXISTS "Allow all operations" ON products;
DROP POLICY IF EXISTS "Allow all operations" ON categories;
DROP POLICY IF EXISTS "Allow all operations" ON orders;

-- 2. RLS 비활성화 (개발/테스트용 - 가장 간단한 해결책)
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;

-- 또는 RLS를 유지하면서 모든 사용자에게 접근 허용하려면 아래 주석을 해제하세요:
/*
-- 3. RLS 활성화 + 모든 사용자 허용 정책
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations" ON products
  FOR ALL
  USING (true)
  WITH CHECK (true);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations" ON categories
  FOR ALL
  USING (true)
  WITH CHECK (true);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all operations" ON orders
  FOR ALL
  USING (true)
  WITH CHECK (true);
*/

