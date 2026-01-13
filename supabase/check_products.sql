-- 상품 데이터 확인 및 샘플 데이터 생성 스크립트
-- Supabase SQL Editor에서 실행하세요

-- 1. 현재 상품 개수 확인
SELECT COUNT(*) as total_products FROM products;

-- 2. 카테고리별 상품 개수 확인
SELECT 
  c.name as category_name,
  COUNT(p.id) as product_count
FROM categories c
LEFT JOIN products p ON c.id = p.category_id
GROUP BY c.id, c.name;

-- 3. 모든 상품 목록 확인
SELECT 
  p.id,
  p.name,
  p.price,
  p.stock,
  p.category_id,
  c.name as category_name,
  p.subcategory,
  p.gender,
  p.is_sold_out,
  p.created_at
FROM products p
LEFT JOIN categories c ON p.category_id = c.id
ORDER BY p.created_at DESC
LIMIT 20;

-- 4. 샘플 상품 데이터가 없으면 생성
-- 먼저 카테고리가 있는지 확인
SELECT id, name FROM categories;

-- 샘플 상품 추가 (카테고리가 있는 경우)
INSERT INTO products (category_id, name, price, stock, description, subcategory, image_url, is_sold_out)
SELECT 
  (SELECT id FROM categories WHERE name = 'Polo' LIMIT 1),
  'Polo Ralph Lauren 클래식 핏 케이블 니트 스웨터',
  89.99,
  5,
  '클래식한 디자인의 케이블 니트 스웨터입니다.',
  '상의',
  'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500',
  false
WHERE EXISTS (SELECT 1 FROM categories WHERE name = 'Polo')
ON CONFLICT DO NOTHING;

INSERT INTO products (category_id, name, price, stock, description, subcategory, image_url, is_sold_out)
SELECT 
  (SELECT id FROM categories WHERE name = 'Tommy' LIMIT 1),
  'Tommy Hilfiger 클래식 로고 티셔츠',
  49.99,
  10,
  '편안한 착용감의 클래식 로고 티셔츠입니다.',
  '상의',
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500',
  false
WHERE EXISTS (SELECT 1 FROM categories WHERE name = 'Tommy')
ON CONFLICT DO NOTHING;

-- 5. 최종 확인
SELECT COUNT(*) as final_product_count FROM products;

