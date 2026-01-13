-- user_profiles 테이블 스키마 확인
-- Supabase SQL Editor에서 실행하여 컬럼이 제대로 추가되었는지 확인하세요

-- 1. 모든 컬럼 확인
SELECT 
  column_name, 
  data_type, 
  character_maximum_length,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'user_profiles'
ORDER BY ordinal_position;

-- 2. name, address 컬럼이 있는지 확인
SELECT 
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'user_profiles' 
        AND column_name = 'name'
    ) THEN '✅ name 컬럼 존재'
    ELSE '❌ name 컬럼 없음'
  END as name_status,
  CASE 
    WHEN EXISTS (
      SELECT 1 FROM information_schema.columns 
      WHERE table_schema = 'public' 
        AND table_name = 'user_profiles' 
        AND column_name = 'address'
    ) THEN '✅ address 컬럼 존재'
    ELSE '❌ address 컬럼 없음'
  END as address_status;

-- 3. 컬럼이 없으면 추가
DO $$
BEGIN
  -- name 컬럼 추가
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'user_profiles' 
      AND column_name = 'name'
  ) THEN
    ALTER TABLE public.user_profiles ADD COLUMN name VARCHAR(100);
    RAISE NOTICE 'name 컬럼이 추가되었습니다.';
  ELSE
    RAISE NOTICE 'name 컬럼이 이미 존재합니다.';
  END IF;

  -- address 컬럼 추가
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
      AND table_name = 'user_profiles' 
      AND column_name = 'address'
  ) THEN
    ALTER TABLE public.user_profiles ADD COLUMN address TEXT;
    RAISE NOTICE 'address 컬럼이 추가되었습니다.';
  ELSE
    RAISE NOTICE 'address 컬럼이 이미 존재합니다.';
  END IF;
END $$;

-- 4. 최종 확인
SELECT 
  column_name, 
  data_type
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'user_profiles'
  AND column_name IN ('name', 'address')
ORDER BY column_name;

