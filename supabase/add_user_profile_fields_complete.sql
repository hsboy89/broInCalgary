-- user_profiles 테이블에 name, address 컬럼 추가 (완전 버전)
-- Supabase SQL Editor에서 실행하세요

-- 1. name 컬럼 추가
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS name VARCHAR(100);

-- 2. address 컬럼 추가
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS address TEXT;

-- 3. 컬럼이 제대로 추가되었는지 확인
SELECT 
  column_name, 
  data_type, 
  character_maximum_length,
  is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'user_profiles'
  AND column_name IN ('name', 'address')
ORDER BY column_name;

-- 4. 기존 데이터 확인 (선택사항)
SELECT id, email, name, address, phone, role 
FROM public.user_profiles 
LIMIT 5;

