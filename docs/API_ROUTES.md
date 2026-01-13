# API 및 라우팅 문서

## 라우팅 구조

이 애플리케이션은 React Router DOM을 사용하여 클라이언트 사이드 라우팅을 구현합니다.

## 라우트 목록

### 1. 공개 라우트

#### `/login`
- **컴포넌트**: `Login`
- **설명**: 로그인 및 회원가입 페이지
- **접근 제한**: 없음 (로그인 시 자동으로 `/`로 리다이렉트)

### 2. 보호된 라우트 (로그인 필요)

모든 보호된 라우트는 `ProtectedRoute` 컴포넌트로 감싸져 있습니다.

#### `/` (홈)
- **컴포넌트**: `ProductList`
- **설명**: 상품 목록 페이지
- **Props**: 
  - `selectedBrand`: 선택된 브랜드 (ALL, POLO, TOMMY)
  - `selectedCategory`: 선택된 카테고리
- **기능**: 
  - 브랜드별 필터링
  - 카테고리별 필터링
  - 상품 그리드 표시

#### `/product/:id`
- **컴포넌트**: `ProductDetail`
- **설명**: 상품 상세 페이지
- **Params**: `id` (상품 ID)
- **기능**: 
  - 상품 상세 정보 표시
  - 사이즈별 재고 표시
  - 주문 버튼

#### `/order/:productId`
- **컴포넌트**: `OrderForm`
- **설명**: 주문서 작성 페이지
- **Params**: `productId` (상품 ID)
- **기능**: 
  - 주문 정보 입력 (이름, 개인통관고유부호, 주소 등)
  - 사이즈 및 수량 선택
  - 주문 제출

#### `/payment/:orderId`
- **컴포넌트**: `Payment`
- **설명**: 결제 정보 페이지
- **Params**: `orderId` (주문 ID)
- **기능**: 
  - 주문 정보 확인
  - 결제 안내

#### `/mypage`
- **컴포넌트**: `MyPage`
- **설명**: 마이페이지
- **기능**: 
  - 프로필 수정
  - 비밀번호 변경

### 3. 관리자 라우트 (관리자 권한 필요)

모든 관리자 라우트는 `AdminRoute` 컴포넌트로 감싸져 있으며, 관리자 권한이 없으면 접근이 차단됩니다.

#### `/admin/users`
- **컴포넌트**: `AdminUsers`
- **설명**: 회원 관리 페이지
- **기능**: 
  - 사용자 목록 조회
  - 사용자 정보 확인
  - Supabase Dashboard 링크

#### `/admin/products`
- **컴포넌트**: `AdminProducts`
- **설명**: 상품 관리 페이지
- **기능**: 
  - 상품 목록 조회
  - 상품 수정
  - 상품 삭제
  - 사이즈별 재고 관리

#### `/admin/upload`
- **컴포넌트**: `AdminUpload`
- **설명**: 상품 등록 페이지
- **기능**: 
  - 새 상품 등록
  - 이미지 업로드
  - 카테고리 선택 (2단계: 성별/메인카테고리 → 상세카테고리)
  - 사이즈별 재고 입력

#### `/admin/dashboard`
- **컴포넌트**: `AdminDashboard`
- **설명**: 주문 관리 대시보드
- **기능**: 
  - 주문 목록 조회
  - 주문 상태 변경 (입금 확인, 바잉 요청, 배송 준비 중 등)
  - 주문 상세 정보 확인

## 라우트 보호 메커니즘

### ProtectedRoute
```typescript
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}
```

### AdminRoute
```typescript
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, loading, profile } = useAuth()
  if (loading) return <LoadingScreen />
  if (!user) return <Navigate to="/login" replace />
  
  // 관리자 권한 확인 (이메일 또는 role)
  const isAdminByRole = profile?.role === 'admin'
  const isAdminByEmail = user?.email === 'hsboy89@naver.com'
  const finalIsAdmin = isAdmin || isAdminByRole || isAdminByEmail
  
  if (!finalIsAdmin) return <AccessDenied />
  return <>{children}</>
}
```

## Supabase API 엔드포인트

애플리케이션은 Supabase REST API를 통해 데이터베이스와 통신합니다.

### Base URL
```
https://{project-ref}.supabase.co/rest/v1/
```

### 주요 엔드포인트

#### 1. Categories
- **GET** `/categories`: 카테고리 목록 조회
- **GET** `/categories?name=eq.{name}`: 특정 카테고리 조회

#### 2. Products
- **GET** `/products`: 상품 목록 조회
- **GET** `/products?id=eq.{id}`: 특정 상품 조회
- **GET** `/products?category_id=eq.{categoryId}`: 카테고리별 상품 조회
- **POST** `/products`: 상품 등록 (관리자)
- **PATCH** `/products?id=eq.{id}`: 상품 수정 (관리자)
- **DELETE** `/products?id=eq.{id}`: 상품 삭제 (관리자)

#### 3. Orders
- **GET** `/orders`: 주문 목록 조회
- **GET** `/orders?id=eq.{id}`: 특정 주문 조회
- **GET** `/orders?status=eq.{status}`: 상태별 주문 조회
- **POST** `/orders`: 주문 생성
- **PATCH** `/orders?id=eq.{id}`: 주문 수정 (관리자)

#### 4. User Profiles
- **GET** `/user_profiles?id=eq.{userId}`: 사용자 프로필 조회
- **PATCH** `/user_profiles?id=eq.{userId}`: 프로필 수정

#### 5. Storage
- **POST** `/storage/v1/object/product-images/{filename}`: 이미지 업로드
- **GET** `/storage/v1/object/public/product-images/{filename}`: 이미지 조회

### 인증

모든 API 요청에는 다음 헤더가 포함됩니다:

```
apikey: {VITE_SUPABASE_ANON_KEY}
Authorization: Bearer {VITE_SUPABASE_ANON_KEY}
Content-Type: application/json
```

인증이 필요한 요청의 경우, Supabase Auth에서 받은 JWT 토큰을 `Authorization` 헤더에 포함해야 합니다.

## 헤더 네비게이션

헤더에는 다음 네비게이션 요소가 포함됩니다:

### 브랜드 탭
- **전체**: 모든 브랜드 상품 표시
- **POLO**: POLO 브랜드 상품 표시 (드롭다운 메뉴 포함)
- **TOMMY**: TOMMY 브랜드 상품 표시 (드롭다운 메뉴 포함)

### 드롭다운 메뉴 (POLO/TOMMY 호버 시)
- **여성**: 니트/스웨터, 티셔츠, 셔츠/블라우스, 아우터, 팬츠, 데님, 원피스, 스커트
- **남성**: 티셔츠, 셔츠, 니트/스웨터, 아우터, 팬츠, 데님, 언더웨어
- **키즈**: 남아, 여아
- **잡화**: 모자, 가방, 신발, 악세서리

### 사용자 메뉴
- **마이페이지**: `/mypage`로 이동
- **로그아웃**: 로그아웃 처리
- **관리자 배지**: 관리자 권한이 있을 때 표시

### 관리자 메뉴 (관리자만 표시)
- **회원 관리**: `/admin/users`
- **상품 관리**: `/admin/products`
- **주문 관리**: `/admin/dashboard`
- **상품 등록**: `/admin/upload`

## URL 파라미터 및 쿼리

### URL 파라미터
- `/product/:id`: 상품 ID
- `/order/:productId`: 상품 ID
- `/payment/:orderId`: 주문 ID

### 쿼리 파라미터 (내부 상태)
- 브랜드 선택: `selectedBrand` (ALL, POLO, TOMMY)
- 카테고리 선택: `selectedCategory` (상세 카테고리명)

## 라우팅 로직

### App.tsx
```typescript
function AppRoutes() {
  const { user, loading } = useAuth()
  
  // 로딩 중
  if (loading) return <LoadingScreen />
  
  // 로그인하지 않은 경우
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }
  
  // 로그인한 경우
  return (
    <div>
      <Header />
      <Routes>
        {/* 라우트 정의 */}
      </Routes>
    </div>
  )
}
```

### 네비게이션 함수
- `useNavigate()`: 프로그래밍 방식 네비게이션
- `Link` 컴포넌트: 선언적 네비게이션 (현재 사용하지 않음)

## 오류 처리

### 404 (Not Found)
- 정의되지 않은 라우트는 `/login`으로 리다이렉트 (로그인 안 됨) 또는 `/`로 리다이렉트 (로그인 됨)

### 403 (Forbidden)
- 관리자 권한이 없는 사용자가 관리자 라우트 접근 시 접근 거부 메시지 표시

### 401 (Unauthorized)
- 로그인이 필요한 라우트에 미로그인 사용자가 접근 시 `/login`으로 리다이렉트

