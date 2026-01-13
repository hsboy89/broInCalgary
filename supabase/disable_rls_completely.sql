-- RLS 완전 비활성화 (개발용)
-- Supabase SQL Editor에서 실행하세요

-- 1. 모든 정책 삭제
DROP POLICY IF EXISTS "Allow all operations" ON public.categories;
DROP POLICY IF EXISTS "Allow all operations" ON public.products;
DROP POLICY IF EXISTS "Allow all operations" ON public.orders;
DROP POLICY IF EXISTS "Allow all read" ON public.categories;
DROP POLICY IF EXISTS "Allow all read" ON public.products;
DROP POLICY IF EXISTS "Allow all read" ON public.orders;

-- user_profiles 정책도 삭제
DROP POLICY IF EXISTS "Users can view own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON public.user_profiles;

-- 2. RLS 완전 비활성화
ALTER TABLE public.categories DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles DISABLE ROW LEVEL SECURITY;

-- 3. 확인
SELECT 
  schemaname,
  tablename, 
  rowsecurity,
  CASE 
    WHEN rowsecurity THEN '❌ 활성화됨' 
    ELSE '✅ 비활성화됨' 
  END as status
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('products', 'categories', 'orders', 'user_profiles')
ORDER BY tablename;

