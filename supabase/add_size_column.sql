-- Add size column to products table
ALTER TABLE products
ADD COLUMN IF NOT EXISTS size VARCHAR(10); -- XS, S, M, L, XL

