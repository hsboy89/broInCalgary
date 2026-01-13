-- 샘플 상품 데이터 추가
-- 먼저 카테고리가 있는지 확인하고 없으면 생성
INSERT INTO categories (name) VALUES ('Polo'), ('Tommy')
ON CONFLICT (name) DO NOTHING;

-- Polo 카테고리 상품들
INSERT INTO products (category_id, name, price, stock, description, subcategory, image_url, is_sold_out)
SELECT 
  (SELECT id FROM categories WHERE name = 'Polo'),
  name,
  price,
  stock,
  description,
  subcategory,
  image_url,
  is_sold_out
FROM (VALUES
  ('Polo Ralph Lauren 클래식 핏 케이블 니트 스웨터', 89.99, 5, '클래식한 디자인의 케이블 니트 스웨터입니다. 편안한 착용감과 고급스러운 질감을 자랑합니다.', '상의', 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500', false),
  ('Polo Ralph Lauren 코튼 옥스포드 셔츠', 79.99, 8, '비즈니스 캐주얼에 완벽한 코튼 옥스포드 셔츠입니다.', '상의', 'https://images.unsplash.com/photo-1594938291221-94ad1b687b61?w=500', false),
  ('Polo Ralph Lauren 클래식 핏 청바지', 99.99, 6, '편안한 착용감의 클래식 핏 청바지입니다.', '하의', 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500', false),
  ('Polo Ralph Lauren 베이스볼 캡', 34.99, 10, '클래식한 디자인의 베이스볼 캡입니다.', '잡화', 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500', false),
  ('Polo Ralph Lauren 키즈 티셔츠', 39.99, 7, '아이들을 위한 편안한 코튼 티셔츠입니다.', '키즈', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=500', false)
) AS v(name, price, stock, description, subcategory, image_url, is_sold_out)
ON CONFLICT DO NOTHING;

-- Tommy 카테고리 상품들
INSERT INTO products (category_id, name, price, stock, description, subcategory, image_url, is_sold_out)
SELECT 
  (SELECT id FROM categories WHERE name = 'Tommy'),
  name,
  price,
  stock,
  description,
  subcategory,
  image_url,
  is_sold_out
FROM (VALUES
  ('Tommy Hilfiger 클래식 로고 맨투맨', 74.99, 8, '편안한 착용감의 클래식 로고 맨투맨입니다.', '상의', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500', false),
  ('Tommy Hilfiger 후드 집업', 89.99, 5, '따뜻하고 편안한 후드 집업입니다.', '상의', 'https://images.unsplash.com/photo-1556821842-8b5e2e1b8b8b?w=500', false),
  ('Tommy Hilfiger 코튼 쇼츠', 49.99, 10, '시원하고 편안한 코튼 쇼츠입니다.', '하의', 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500', false),
  ('Tommy Hilfiger 언더웨어 세트', 29.99, 15, '고급스러운 코튼 언더웨어 3팩 세트입니다.', '잡화', 'https://images.unsplash.com/photo-1583496661160-fb5886a0133a?w=500', false),
  ('Tommy Hilfiger 키즈 후드티', 54.99, 6, '아이들을 위한 편안한 후드티입니다.', '키즈', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500', false)
) AS v(name, price, stock, description, subcategory, image_url, is_sold_out)
ON CONFLICT DO NOTHING;

