-- RLS 강제 비활성화 (상품 조회 문제 해결)
-- Supabase SQL Editor에서 실행하세요

-- 1. RLS 상태 확인
SELECT 
  tablename, 
  rowsecurity,
  CASE WHEN rowsecurity THEN '활성화됨' ELSE '비활성화됨' END as status
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('products', 'categories', 'orders');

-- 2. 모든 정책 삭제
DROP POLICY IF EXISTS "Allow all operations" ON products;
DROP POLICY IF EXISTS "Allow all operations" ON categories;
DROP POLICY IF EXISTS "Allow all operations" ON orders;
DROP POLICY IF EXISTS "Users can view own profile" ON user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON user_profiles;

-- 3. RLS 강제 비활성화
ALTER TABLE products DISABLE ROW LEVEL SECURITY;
ALTER TABLE categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE orders DISABLE ROW LEVEL SECURITY;

-- 4. 최종 확인
SELECT 
  tablename, 
  rowsecurity,
  CASE WHEN rowsecurity THEN '⚠️ 여전히 활성화됨!' ELSE '✅ 비활성화됨' END as status
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('products', 'categories', 'orders');

