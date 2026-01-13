-- Add stock_by_size column to products table (JSONB for size-specific stock)
ALTER TABLE products
ADD COLUMN IF NOT EXISTS stock_by_size JSONB; -- { "XS": 5, "S": 10, "M": 8 } 형식

