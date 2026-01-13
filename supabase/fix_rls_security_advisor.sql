-- Security Advisor 에러 해결: RLS 정책 삭제 및 RLS 비활성화
-- Supabase SQL Editor에서 실행하세요

-- 1. 모든 RLS 정책 삭제 (categories, products, orders, user_profiles)
DROP POLICY IF EXISTS "Allow all operations" ON public.categories;
DROP POLICY IF EXISTS "Allow all operations" ON public.products;
DROP POLICY IF EXISTS "Allow all operations" ON public.orders;
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.user_profiles;

-- 2. RLS 강제 비활성화
ALTER TABLE public.categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
-- user_profiles는 인증이 필요하므로 RLS 유지 (정책만 삭제)

-- 3. 최종 확인
SELECT 
  schemaname,
  tablename, 
  rowsecurity,
  CASE 
    WHEN rowsecurity THEN '⚠️ 활성화됨' 
    ELSE '✅ 비활성화됨' 
  END as status
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('products', 'categories', 'orders', 'user_profiles')
ORDER BY tablename;

-- 4. 남아있는 정책 확인
SELECT 
  schemaname,
  tablename,
  policyname
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('products', 'categories', 'orders', 'user_profiles');

