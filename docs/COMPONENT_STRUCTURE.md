# 컴포넌트 구조 문서

## 컴포넌트 개요

이 애플리케이션은 React 함수형 컴포넌트를 사용하며, TypeScript로 작성되었습니다.

## 컴포넌트 디렉토리 구조

```
src/
├── components/          # UI 컴포넌트
├── contexts/           # Context API
├── lib/                # 라이브러리 설정
└── types/              # TypeScript 타입 정의
```

## 컴포넌트 목록

### 1. Header.tsx
**역할**: 메인 네비게이션 헤더

**Props:**
- `selectedBrand`: 선택된 브랜드 (BrandTab)
- `setSelectedBrand`: 브랜드 변경 함수
- `selectedCategory`: 선택된 카테고리 (DetailCategory)
- `onCategorySelect`: 카테고리 선택 함수

**주요 기능:**
- 브랜드 탭 표시 (전체, POLO, TOMMY)
- 드롭다운 메뉴 (호버 시)
- 관리자 메뉴 (관리자만 표시)
- 로고 및 사용자 메뉴

**상태:**
- `hoveredBrand`: 현재 호버된 브랜드

### 2. Login.tsx
**역할**: 로그인 및 회원가입 페이지

**Props:**
- `onLogin`: 로그인 성공 시 콜백

**주요 기능:**
- 이메일/비밀번호 로그인
- 회원가입
- 로그인/회원가입 모드 전환

**상태:**
- `isSignUp`: 회원가입 모드 여부
- `email`, `password`: 입력값

### 3. ProductList.tsx
**역할**: 상품 목록 페이지

**Props:**
- `selectedBrand`: 선택된 브랜드
- `selectedCategory`: 선택된 카테고리

**주요 기능:**
- 상품 목록 조회 (Supabase)
- 브랜드/카테고리 필터링
- 상품 그리드 표시
- 상품 클릭 시 상세 페이지로 이동

**상태:**
- `products`: 상품 목록
- `filteredProducts`: 필터링된 상품 목록
- `loading`: 로딩 상태

### 4. ProductDetail.tsx
**역할**: 상품 상세 페이지

**주요 기능:**
- 상품 상세 정보 표시
- 사이즈별 재고 표시
- 주문 버튼

**상태:**
- `product`: 상품 정보
- `loading`: 로딩 상태

**URL 파라미터:**
- `id`: 상품 ID

### 5. OrderForm.tsx
**역할**: 주문서 작성 페이지

**주요 기능:**
- 주문 정보 입력 폼
- 사이즈 및 수량 선택
- 주문 제출
- 재고 검증

**상태:**
- `product`: 주문할 상품
- `selectedSize`: 선택된 사이즈
- `selectedQuantity`: 선택된 수량
- `formData`: 주문 정보 (이름, 개인통관고유부호, 주소 등)

**URL 파라미터:**
- `productId`: 상품 ID

### 6. Payment.tsx
**역할**: 결제 정보 페이지

**주요 기능:**
- 주문 정보 확인
- 결제 안내

**URL 파라미터:**
- `orderId`: 주문 ID

**상태:**
- `order`: 주문 정보

### 7. MyPage.tsx
**역할**: 마이페이지

**주요 기능:**
- 프로필 수정 (전화번호)
- 비밀번호 변경

**상태:**
- `activeTab`: 활성 탭 (프로필 수정, 비밀번호 변경)
- `phone`: 전화번호
- `password`: 새 비밀번호

### 8. AdminUpload.tsx
**역할**: 상품 등록 페이지 (관리자)

**주요 기능:**
- 새 상품 등록
- 이미지 업로드 (Supabase Storage)
- 카테고리 선택 (2단계)
- 사이즈별 재고 입력

**상태:**
- `selectedBrand`: 선택된 브랜드
- `selectedGender`: 선택된 성별
- `selectedDetailCategory`: 선택된 상세 카테고리
- `stockBySize`: 사이즈별 재고
- `formData`: 상품 정보

### 9. AdminProducts.tsx
**역할**: 상품 관리 페이지 (관리자)

**주요 기능:**
- 상품 목록 조회
- 상품 수정
- 상품 삭제
- 사이즈별 재고 관리

**상태:**
- `products`: 상품 목록
- `editingProduct`: 수정 중인 상품 정보
- `loading`: 로딩 상태

### 10. AdminDashboard.tsx
**역할**: 주문 관리 대시보드 (관리자)

**주요 기능:**
- 주문 목록 조회
- 주문 상태 변경
- 주문 상세 정보 확인

**상태:**
- `orders`: 주문 목록
- `loading`: 로딩 상태

### 11. AdminUsers.tsx
**역할**: 회원 관리 페이지 (관리자)

**주요 기능:**
- 사용자 목록 조회
- 사용자 정보 확인
- Supabase Dashboard 링크

**상태:**
- `users`: 사용자 목록
- `loading`: 로딩 상태

## Context 컴포넌트

### AuthContext.tsx
**역할**: 인증 상태 관리

**제공하는 값:**
- `user`: 현재 사용자 (User | null)
- `profile`: 사용자 프로필 (UserProfile | null)
- `isAdmin`: 관리자 여부 (boolean)
- `loading`: 로딩 상태 (boolean)
- `signOut`: 로그아웃 함수
- `updatePassword`: 비밀번호 변경 함수
- `updateProfile`: 프로필 수정 함수
- `refreshProfile`: 프로필 새로고침 함수

**주요 기능:**
- 세션 관리
- 사용자 프로필 조회
- 관리자 권한 확인
- 자동 로그인 상태 복원

**내부 상태:**
- `user`: 사용자 정보
- `profile`: 사용자 프로필
- `isAdmin`: 관리자 여부
- `loading`: 로딩 상태

## 공통 컴포넌트 패턴

### 1. 로딩 상태
대부분의 컴포넌트는 데이터를 가져올 때 로딩 상태를 표시합니다:

```typescript
if (loading) {
  return <div>로딩 중...</div>
}
```

### 2. 에러 처리
에러 발생 시 콘솔에 로그를 출력하고 사용자에게 알림을 표시합니다:

```typescript
try {
  // 작업 수행
} catch (error) {
  console.error('오류:', error)
  alert('오류가 발생했습니다.')
}
```

### 3. 상태 관리
로컬 상태는 `useState`로 관리하고, 전역 상태는 `AuthContext`를 사용합니다.

### 4. 데이터 fetching
Supabase 클라이언트를 사용하여 데이터를 가져옵니다:

```typescript
const { data, error } = await supabase
  .from('table_name')
  .select('*')
```

## 컴포넌트 간 통신

### Props 전달
- 부모 → 자식: Props를 통해 데이터 전달
- 자식 → 부모: 콜백 함수를 Props로 전달

### Context 사용
- 인증 관련 상태: `AuthContext` 사용
- 전역 상태: Context API 활용

### 라우팅
- 페이지 간 이동: React Router의 `useNavigate()` 사용
- 파라미터 전달: URL 파라미터 사용

## 스타일링

### Tailwind CSS
모든 컴포넌트는 Tailwind CSS 유틸리티 클래스를 사용하여 스타일링됩니다.

### 디자인 시스템
- **색상**: 회색 계열 중심 (H FASHION 스타일)
- **타이포그래피**: 시스템 폰트 사용
- **레이아웃**: 반응형 그리드 시스템

## 컴포넌트 생명주기

### useEffect 사용
- 데이터 fetching: 컴포넌트 마운트 시
- 이벤트 리스너: 구독 및 해제
- 상태 동기화: 의존성 배열 활용

### 예시:
```typescript
useEffect(() => {
  fetchProducts()
}, [selectedBrand, selectedCategory])
```

## 타입 정의

모든 컴포넌트의 Props와 상태는 TypeScript 타입으로 정의되어 있습니다. 타입 정의는 `src/types/index.ts`에 있습니다.

## 재사용 가능한 컴포넌트

현재는 대부분의 컴포넌트가 페이지 단위로 구성되어 있습니다. 향후 공통 UI 요소(Button, Input, Card 등)를 컴포넌트로 추출할 수 있습니다.

