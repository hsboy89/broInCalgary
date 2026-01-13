-- RLS 활성화 + 모든 사용자 접근 허용 정책 (Security Advisor 경고 해결)
-- Supabase SQL Editor에서 실행하세요

-- 1. 기존 정책 삭제
DROP POLICY IF EXISTS "Allow all operations" ON public.categories;
DROP POLICY IF EXISTS "Allow all operations" ON public.products;
DROP POLICY IF EXISTS "Allow all operations" ON public.orders;
DROP POLICY IF EXISTS "Allow all read" ON public.categories;
DROP POLICY IF EXISTS "Allow all read" ON public.products;
DROP POLICY IF EXISTS "Allow all read" ON public.orders;

-- 2. RLS 활성화
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- 3. 모든 사용자 접근 허용 정책 생성 (개발용)
-- Categories 테이블
CREATE POLICY "Allow all operations" ON public.categories
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Products 테이블
CREATE POLICY "Allow all operations" ON public.products
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Orders 테이블
CREATE POLICY "Allow all operations" ON public.orders
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- 4. user_profiles RLS 활성화 및 정책 확인
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- user_profiles 정책이 없으면 생성
DO $$
BEGIN
  -- 자신의 프로필 조회 정책
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'user_profiles' 
    AND policyname = 'Users can view own profile'
  ) THEN
    CREATE POLICY "Users can view own profile" ON public.user_profiles
      FOR SELECT
      USING (auth.uid() = id);
  END IF;

  -- 자신의 프로필 업데이트 정책
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'user_profiles' 
    AND policyname = 'Users can update own profile'
  ) THEN
    CREATE POLICY "Users can update own profile" ON public.user_profiles
      FOR UPDATE
      USING (auth.uid() = id);
  END IF;

  -- 관리자 전체 조회 정책
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'user_profiles' 
    AND policyname = 'Admins can view all profiles'
  ) THEN
    CREATE POLICY "Admins can view all profiles" ON public.user_profiles
      FOR SELECT
      USING (
        EXISTS (
          SELECT 1 FROM public.user_profiles
          WHERE id = auth.uid() AND role = 'admin'
        )
      );
  END IF;

  -- 관리자 전체 업데이트 정책
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'user_profiles' 
    AND policyname = 'Admins can update all profiles'
  ) THEN
    CREATE POLICY "Admins can update all profiles" ON public.user_profiles
      FOR UPDATE
      USING (
        EXISTS (
          SELECT 1 FROM public.user_profiles
          WHERE id = auth.uid() AND role = 'admin'
        )
      );
  END IF;
END $$;

-- 5. 최종 확인
SELECT 
  schemaname,
  tablename, 
  rowsecurity,
  CASE 
    WHEN rowsecurity THEN '✅ 활성화됨' 
    ELSE '❌ 비활성화됨' 
  END as status
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('products', 'categories', 'orders', 'user_profiles')
ORDER BY tablename;

-- 6. 정책 확인
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd as operation
FROM pg_policies
WHERE schemaname = 'public'
AND tablename IN ('products', 'categories', 'orders')
ORDER BY tablename, policyname;

