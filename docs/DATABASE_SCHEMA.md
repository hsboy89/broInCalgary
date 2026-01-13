# 데이터베이스 스키마 문서

## 데이터베이스 개요

PostgreSQL 데이터베이스를 사용하며, Supabase를 통해 관리됩니다.

## 테이블 구조

### 1. categories (카테고리)

브랜드 카테고리를 관리합니다.

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| id | BIGSERIAL | PRIMARY KEY | 카테고리 ID |
| name | VARCHAR(100) | NOT NULL, UNIQUE | 카테고리명 (Polo, Tommy) |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 생성일시 |

**초기 데이터:**
- Polo
- Tommy

### 2. products (상품)

상품 정보를 관리합니다.

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| id | BIGSERIAL | PRIMARY KEY | 상품 ID |
| category_id | BIGINT | NOT NULL, FOREIGN KEY | 카테고리 ID (categories.id) |
| name | VARCHAR(255) | NOT NULL | 상품명 |
| price | DECIMAL(10, 2) | NOT NULL | 가격 |
| stock | INTEGER | DEFAULT 0 | 전체 재고 (사이즈별 재고 사용 시 참고용) |
| stock_by_size | JSONB | | 사이즈별 재고 `{"XS": 5, "S": 10, "M": 8}` |
| description | TEXT | | 상품 설명 |
| image_url | TEXT | | 이미지 URL |
| subcategory | VARCHAR(50) | | 서브카테고리 (상의, 하의, 잡화, 키즈) |
| gender | VARCHAR(10) | | 성별 (남성, 여성) |
| size | VARCHAR(10) | | 사이즈 (레거시, 현재는 stock_by_size 사용) |
| is_sold_out | BOOLEAN | DEFAULT FALSE | 품절 여부 |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 생성일시 |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 수정일시 |

**외래키:**
- `category_id` → `categories(id)` ON DELETE CASCADE

**인덱스:**
- `idx_products_category_id` (category_id)
- `idx_products_subcategory` (subcategory)
- `idx_products_is_sold_out` (is_sold_out)

**트리거:**
- `update_products_updated_at`: UPDATE 시 updated_at 자동 갱신

### 3. orders (주문)

주문 정보를 관리합니다.

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| id | BIGSERIAL | PRIMARY KEY | 주문 ID |
| product_id | BIGINT | NOT NULL, FOREIGN KEY | 상품 ID (products.id) |
| customer_name | VARCHAR(100) | NOT NULL | 고객명 |
| custom_id | VARCHAR(20) | NOT NULL | 개인통관고유부호 |
| phone | VARCHAR(20) | | 연락처 |
| address | TEXT | | 배송 주소 |
| notes | TEXT | | 배송 요청사항 |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'pending' | 주문 상태 |
| selected_size | VARCHAR(10) | | 선택한 사이즈 |
| selected_quantity | INTEGER | | 주문 수량 |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 생성일시 |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 수정일시 |

**외래키:**
- `product_id` → `products(id)` ON DELETE RESTRICT

**인덱스:**
- `idx_orders_status` (status)
- `idx_orders_product_id` (product_id)
- `idx_orders_created_at` (created_at)

**트리거:**
- `update_orders_updated_at`: UPDATE 시 updated_at 자동 갱신

**주문 상태 (status):**
- `pending`: 주문 접수 (기본값)
- `paid`: 입금 확인
- `buying_request`: 바잉 요청
- `shipping`: 배송 준비 중
- `completed`: 배송 완료

### 4. user_profiles (사용자 프로필)

사용자 프로필 정보를 관리합니다.

| 컬럼명 | 타입 | 제약조건 | 설명 |
|--------|------|----------|------|
| id | UUID | PRIMARY KEY | 사용자 ID (auth.users.id와 동일) |
| email | VARCHAR(255) | NOT NULL | 이메일 |
| role | VARCHAR(20) | NOT NULL, DEFAULT 'user' | 역할 (admin, user) |
| phone | VARCHAR(20) | | 전화번호 |
| created_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 생성일시 |
| updated_at | TIMESTAMP WITH TIME ZONE | DEFAULT NOW() | 수정일시 |

**RLS 정책:**
- 사용자는 자신의 프로필 조회/수정 가능
- 관리자는 모든 프로필 조회/수정 가능

**트리거:**
- `handle_new_user`: 새 사용자 가입 시 자동으로 프로필 생성
- `update_user_profiles_updated_at`: UPDATE 시 updated_at 자동 갱신

## ERD (Entity Relationship Diagram)

```
categories
    │
    │ 1:N
    │
products ────── 1:N ────── orders
    │
    │ (image_url)
    │
Storage (product-images)
```

## 사이즈별 재고 관리

### stock_by_size 구조

```json
{
  "XS": 5,
  "S": 10,
  "M": 8,
  "L": 0,
  "XL": 3
}
```

### 사이즈 옵션

**여성 (Women):**
- XS, S, M

**남성 (Men):**
- S, M, L, XL

**키즈 (Kids):**
- 사이즈 옵션 상품별로 다름

## 서브카테고리 및 성별 분류

### 서브카테고리 (subcategory)
- `상의`: 니트/스웨터, 티셔츠, 셔츠/블라우스, 셔츠, 아우터
- `하의`: 팬츠, 데님, 원피스, 스커트
- `잡화`: 모자, 가방, 신발, 악세서리, 언더웨어
- `키즈`: 남아, 여아

### 성별 (gender)
- `남성`: 남성 전용 상품
- `여성`: 여성 전용 상품
- `null`: 성별 구분 없음 (잡화, 키즈 일부)

## 데이터 초기화

### 스키마 생성
```sql
-- supabase/schema.sql 실행
```

### 초기 데이터
```sql
-- 카테고리 초기 데이터
INSERT INTO categories (name) VALUES ('Polo'), ('Tommy')
ON CONFLICT (name) DO NOTHING;
```

## 스토리지 (Storage)

### 버킷: product-images
- **타입**: Public
- **용도**: 상품 이미지 저장
- **접근**: Public URL을 통한 직접 접근

## 인덱스 전략

성능 최적화를 위해 다음 컬럼에 인덱스가 설정되어 있습니다:

1. **products 테이블**
   - `category_id`: 브랜드별 조회
   - `subcategory`: 서브카테고리 필터링
   - `is_sold_out`: 품절 상품 필터링

2. **orders 테이블**
   - `status`: 주문 상태별 조회
   - `product_id`: 상품별 주문 조회
   - `created_at`: 날짜순 정렬

## 마이그레이션 히스토리

1. **초기 스키마**: categories, products, orders 테이블 생성
2. **gender 컬럼 추가**: 상품 성별 구분
3. **size 컬럼 추가**: 단일 사이즈 지원 (레거시)
4. **stock_by_size 컬럼 추가**: 사이즈별 재고 관리 (JSONB)
5. **user_profiles 테이블 추가**: 사용자 프로필 및 권한 관리
6. **orders 테이블 확장**: selected_size, selected_quantity 컬럼 추가

## SQL 스크립트 파일 위치

모든 SQL 스크립트는 `supabase/` 폴더에 있습니다:

- `schema.sql`: 기본 스키마
- `create_users_table.sql`: user_profiles 테이블 생성
- `add_gender_column.sql`: gender 컬럼 추가
- `add_size_column.sql`: size 컬럼 추가 (레거시)
- `add_stock_by_size_column.sql`: stock_by_size 컬럼 추가
- `disable_rls_completely.sql`: RLS 비활성화 (개발용)
- `enable_rls_with_open_policies.sql`: RLS 활성화 및 정책 설정

