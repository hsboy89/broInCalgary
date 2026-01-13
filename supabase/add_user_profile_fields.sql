-- user_profiles 테이블에 name, address 컬럼 추가
-- Supabase SQL Editor에서 실행하세요

-- name 컬럼 추가
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS name VARCHAR(100);

-- address 컬럼 추가
ALTER TABLE public.user_profiles 
ADD COLUMN IF NOT EXISTS address TEXT;

