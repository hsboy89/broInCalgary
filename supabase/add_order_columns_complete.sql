-- orders 테이블에 user_id, selected_size, selected_quantity 컬럼 추가 (완전 버전)
-- Supabase SQL Editor에서 실행하세요

-- 1. user_id 컬럼 추가 (UUID 타입, auth.users.id와 연결)
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;

-- 2. selected_size 컬럼 추가
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS selected_size TEXT;

-- 3. selected_quantity 컬럼 추가
ALTER TABLE public.orders 
ADD COLUMN IF NOT EXISTS selected_quantity INTEGER DEFAULT 1;

-- 4. 인덱스 추가 (조회 성능 향상)
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);

-- 5. 컬럼이 제대로 추가되었는지 확인
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_schema = 'public' 
  AND table_name = 'orders'
  AND column_name IN ('user_id', 'selected_size', 'selected_quantity')
ORDER BY column_name;

-- 6. 기존 주문 데이터의 notes에서 사이즈와 수량 정보 추출 (선택사항)
-- notes에 JSON 형식으로 저장된 경우를 위한 마이그레이션
UPDATE public.orders
SET 
  selected_size = COALESCE(
    selected_size,
    CASE 
      WHEN notes IS NOT NULL AND notes::text LIKE '{%' THEN
        (notes::jsonb->>'size')::text
      ELSE NULL
    END
  ),
  selected_quantity = COALESCE(
    selected_quantity,
    CASE 
      WHEN notes IS NOT NULL AND notes::text LIKE '{%' THEN
        COALESCE((notes::jsonb->>'quantity')::integer, 1)
      ELSE 1
    END
  )
WHERE selected_size IS NULL OR selected_quantity IS NULL;

