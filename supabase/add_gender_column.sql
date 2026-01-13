-- gender 컬럼 추가 (기존 products 테이블에)
ALTER TABLE products ADD COLUMN IF NOT EXISTS gender VARCHAR(10);

