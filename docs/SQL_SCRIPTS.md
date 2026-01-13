# SQL 스크립트 가이드

이 문서는 `supabase/` 폴더에 있는 SQL 스크립트들의 설명과 사용 방법을 제공합니다.

## 스크립트 목록

### 1. 스키마 관련

#### `schema.sql`
**목적**: 기본 데이터베이스 스키마 생성

**내용:**
- `categories` 테이블 생성 (Polo, Tommy 카테고리)
- `products` 테이블 생성
- `orders` 테이블 생성
- 인덱스 생성
- 트리거 생성 (updated_at 자동 갱신)

**사용 시기:**
- 프로젝트 초기 설정
- 새로운 Supabase 프로젝트 생성 시

**실행 방법:**
```sql
-- Supabase SQL Editor에서 실행
```

---

#### `create_users_table.sql`
**목적**: 사용자 프로필 테이블 생성

**내용:**
- `user_profiles` 테이블 생성
- RLS 정책 생성
- 트리거 생성 (새 사용자 가입 시 프로필 자동 생성)

**사용 시기:**
- 사용자 관리 기능 추가 시
- 초기 설정 후 사용자 프로필 테이블 생성

---

### 2. 컬럼 추가

#### `add_gender_column.sql`
**목적**: `products` 테이블에 `gender` 컬럼 추가

**내용:**
- `gender VARCHAR(10)` 컬럼 추가
- 남성/여성 구분을 위한 필드

---

#### `add_size_column.sql`
**목적**: `products` 테이블에 `size` 컬럼 추가 (레거시)

**내용:**
- `size VARCHAR(10)` 컬럼 추가
- **참고**: 현재는 `stock_by_size` (JSONB)를 사용하므로 이 컬럼은 레거시입니다.

---

#### `add_stock_by_size_column.sql`
**목적**: `products` 테이블에 `stock_by_size` 컬럼 추가

**내용:**
- `stock_by_size JSONB` 컬럼 추가
- 사이즈별 재고를 JSON 형태로 저장
- 예: `{"XS": 5, "S": 10, "M": 8}`

---

### 3. RLS (Row Level Security) 관련

#### `disable_rls_completely.sql`
**목적**: 개발 환경에서 RLS 완전 비활성화

**내용:**
- 모든 테이블의 RLS 정책 삭제
- RLS 비활성화 (`ALTER TABLE ... DISABLE ROW LEVEL SECURITY`)
- 적용 대상: `categories`, `products`, `orders`, `user_profiles`

**사용 시기:**
- 개발 환경
- RLS 정책 오류로 인한 접근 문제 해결

**⚠️ 주의**: 프로덕션 환경에서는 사용하지 마세요!

---

#### `enable_rls_with_open_policies.sql`
**목적**: RLS 활성화 및 모든 작업 허용 정책 생성

**내용:**
- RLS 활성화
- "Allow all operations" 정책 생성 (모든 사용자가 모든 작업 수행 가능)
- `user_profiles` 테이블의 특정 정책 생성

**사용 시기:**
- 프로덕션 환경 (보안 강화 필요 시)
- Supabase Security Advisor 경고 해결

---

#### `fix_rls_policies.sql`
**목적**: RLS 정책 오류 수정

**내용:**
- 기존 정책 삭제
- 정책 재생성 (중복 오류 방지)

**사용 시기:**
- "policy already exists" 오류 발생 시

---

#### `fix_rls_security_advisor.sql`
**목적**: Supabase Security Advisor 경고 해결

**내용:**
- "Policy Exists RLS Disabled" 경고 해결
- "RLS Disabled in Public" 경고 해결

---

#### `force_disable_rls.sql`
**목적**: RLS 강제 비활성화

**내용:**
- 모든 정책 삭제
- RLS 강제 비활성화

**사용 시기:**
- RLS 비활성화가 되지 않는 경우

---

### 4. 데이터 확인 및 디버깅

#### `check_data.sql`
**목적**: 데이터베이스 데이터 확인

**내용:**
- Categories 확인
- Products 개수 및 목록 확인
- 카테고리별 상품 개수 확인

**사용 시기:**
- 데이터 확인 필요 시
- 디버깅 시

---

#### `check_products.sql`
**목적**: 상품 데이터 상세 확인

**내용:**
- 상품 개수 확인
- 카테고리별 상품 개수 확인
- 최신 상품 목록 확인
- 샘플 데이터 삽입 (테이블이 비어있는 경우)

**사용 시기:**
- 상품이 로드되지 않는 문제 해결 시

---

### 5. 통합 스크립트

#### `complete_update.sql`
**목적**: 여러 업데이트를 한 번에 실행

**내용:**
- `size`, `stock_by_size` 컬럼 추가
- RLS 정책 수정

**사용 시기:**
- 한 번에 여러 변경사항 적용 시

---

#### `fix_user_profiles_complete.sql`
**목적**: user_profiles 테이블 관련 모든 설정

**내용:**
- 트리거 삭제 및 재생성
- 함수 삭제 및 재생성
- 정책 삭제 및 재생성
- RLS 비활성화 (개발용)

**사용 시기:**
- user_profiles 관련 오류 발생 시
- "trigger already exists" 오류 발생 시

---

### 6. 샘플 데이터

#### `sample_data.sql`
**목적**: 테스트용 샘플 데이터 삽입

**내용:**
- 샘플 카테고리 데이터 (이미 존재하는 경우 건너뜀)
- 샘플 상품 데이터

**사용 시기:**
- 테스트 환경 설정
- 개발 시 샘플 데이터 필요 시

---

## 스크립트 실행 방법

### Supabase SQL Editor 사용

1. Supabase Dashboard → SQL Editor로 이동
2. 새 쿼리 작성
3. 스크립트 파일 내용 복사하여 붙여넣기
4. "Run" 클릭

### 주의사항

1. **순서**: 일부 스크립트는 순서가 중요합니다
   - `schema.sql` → 다른 스크립트들
   - `create_users_table.sql` → `fix_user_profiles_complete.sql`

2. **백업**: 프로덕션 환경에서는 실행 전 백업을 권장합니다

3. **테스트**: 개발 환경에서 먼저 테스트하세요

4. **RLS**: 개발 환경에서는 RLS를 비활성화하고, 프로덕션에서는 적절한 정책을 설정하세요

## 초기 설정 순서

새로운 Supabase 프로젝트를 설정할 때 다음 순서로 실행하세요:

1. `schema.sql` - 기본 스키마 생성
2. `create_users_table.sql` - 사용자 프로필 테이블 생성
3. `add_gender_column.sql` - gender 컬럼 추가
4. `add_stock_by_size_column.sql` - stock_by_size 컬럼 추가
5. `disable_rls_completely.sql` - 개발 환경: RLS 비활성화
   또는
   `enable_rls_with_open_policies.sql` - 프로덕션 환경: RLS 활성화
6. Storage에서 `product-images` 버킷 생성 (Public)

## 문제 해결

### "policy already exists" 오류

```sql
-- fix_rls_policies.sql 실행
-- 또는
-- 해당 정책을 먼저 DROP POLICY IF EXISTS로 삭제
```

### "trigger already exists" 오류

```sql
-- fix_user_profiles_complete.sql 실행
-- 또는
-- 해당 트리거를 먼저 DROP TRIGGER IF EXISTS로 삭제
```

### "table does not exist" 오류

- `schema.sql`을 먼저 실행했는지 확인
- 테이블 이름이 올바른지 확인

### RLS 정책 오류

- 개발 환경: `disable_rls_completely.sql` 실행
- 프로덕션 환경: `enable_rls_with_open_policies.sql` 실행

## 파일 위치

모든 SQL 스크립트는 프로젝트 루트의 `supabase/` 폴더에 있습니다:

```
supabase/
├── schema.sql
├── create_users_table.sql
├── add_gender_column.sql
├── add_size_column.sql
├── add_stock_by_size_column.sql
├── disable_rls_completely.sql
├── enable_rls_with_open_policies.sql
├── fix_rls_policies.sql
├── fix_rls_security_advisor.sql
├── force_disable_rls.sql
├── check_data.sql
├── check_products.sql
├── complete_update.sql
├── fix_user_profiles_complete.sql
└── sample_data.sql
```

