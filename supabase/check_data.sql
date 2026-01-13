-- 데이터 확인만 수행 (샘플 데이터 삽입 없음)
-- Supabase SQL Editor에서 실행하세요

-- 1. Categories 확인
SELECT '=== Categories ===' as info;
SELECT * FROM public.categories ORDER BY name;

-- 2. Products 개수 확인
SELECT '=== Products Count ===' as info;
SELECT COUNT(*) as total_products FROM public.products;

-- 3. Products 전체 목록 (최신순)
SELECT '=== Products (최신 20개) ===' as info;
SELECT 
  p.id,
  p.name,
  p.price,
  c.name as category,
  p.stock,
  p.stock_by_size,
  p.is_sold_out,
  p.subcategory,
  p.gender,
  p.created_at
FROM public.products p
LEFT JOIN public.categories c ON p.category_id = c.id
ORDER BY p.created_at DESC
LIMIT 20;

-- 4. 카테고리별 상품 개수
SELECT '=== 카테고리별 상품 개수 ===' as info;
SELECT 
  c.name as category,
  COUNT(p.id) as product_count
FROM public.categories c
LEFT JOIN public.products p ON c.id = p.category_id
GROUP BY c.id, c.name
ORDER BY c.name;

