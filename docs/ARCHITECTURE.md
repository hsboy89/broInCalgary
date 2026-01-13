# 아키텍처 문서

## 프로젝트 개요

**서비스명**: Bro in Calgary  
**슬로건**: "캐나다 최저 세율 5%, 앨버타 직배송, 캘거리 사는 동생이 아울렛에서 주문 시 바로 배송"

Bro in Calgary는 캐나다 앨버타 주의 5% 세금 혜택을 활용한 직배송 쇼핑몰 플랫폼입니다. POLO와 TOMMY 브랜드 제품을 전문적으로 취급하며, 캘거리에 거주하는 동생이 현지 아울렛에서 직접 구매하여 배송하는 구조입니다.

## 시스템 아키텍처

```
┌─────────────────┐
│   React Client  │  (Vite + TypeScript + Tailwind CSS)
│   (Frontend)    │
└────────┬────────┘
         │
         │ REST API
         │
┌────────▼────────┐
│    Supabase     │
│  ┌───────────┐  │
│  │ PostgreSQL│  │  (Database)
│  └───────────┘  │
│  ┌───────────┐  │
│  │   Auth    │  │  (Authentication)
│  └───────────┘  │
│  ┌───────────┐  │
│  │  Storage  │  │  (Product Images)
│  └───────────┘  │
└─────────────────┘
```

## 기술 스택

### Frontend
- **React 19.2.3**: UI 프레임워크
- **TypeScript 5.9.3**: 타입 안전성
- **Vite 7.2.4**: 빌드 도구 및 개발 서버
- **React Router DOM 7.12.0**: 클라이언트 사이드 라우팅
- **Tailwind CSS 3.4.19**: 유틸리티 퍼스트 CSS 프레임워크

### Backend & Infrastructure
- **Supabase**: BaaS (Backend as a Service)
  - PostgreSQL: 데이터베이스
  - Auth: 사용자 인증
  - Storage: 이미지 저장소
  - Row Level Security (RLS): 데이터 보안

### 주요 라이브러리
- **@supabase/supabase-js 2.90.1**: Supabase 클라이언트
- **react-icons 5.5.0**: 아이콘 라이브러리

## 프로젝트 구조

```
broInCalgary/
├── docs/                    # 문서 폴더
├── public/                  # 정적 파일
├── src/
│   ├── components/          # React 컴포넌트
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminProducts.tsx
│   │   ├── AdminUpload.tsx
│   │   ├── AdminUsers.tsx
│   │   ├── Header.tsx
│   │   ├── Login.tsx
│   │   ├── MyPage.tsx
│   │   ├── OrderForm.tsx
│   │   ├── Payment.tsx
│   │   ├── ProductDetail.tsx
│   │   └── ProductList.tsx
│   ├── contexts/            # React Context
│   │   └── AuthContext.tsx
│   ├── lib/                 # 라이브러리 설정
│   │   └── supabase.ts
│   ├── types/               # TypeScript 타입 정의
│   │   └── index.ts
│   ├── App.tsx              # 메인 앱 컴포넌트
│   ├── main.tsx             # 진입점
│   └── style.css            # 전역 스타일
├── supabase/                # SQL 스크립트
│   ├── schema.sql
│   ├── create_users_table.sql
│   └── ...
├── .env                     # 환경 변수 (gitignore)
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

## 데이터 흐름

### 1. 사용자 인증 흐름
```
로그인 페이지 (Login.tsx)
    ↓
Supabase Auth
    ↓
AuthContext (세션 관리)
    ↓
Header / AdminRoute (권한 확인)
```

### 2. 상품 조회 흐름
```
ProductList.tsx
    ↓
Supabase Client (products 테이블 조회)
    ↓
필터링 (브랜드, 카테고리)
    ↓
UI 렌더링
```

### 3. 주문 처리 흐름
```
ProductDetail.tsx → 주문 버튼
    ↓
OrderForm.tsx (주문 정보 입력)
    ↓
orders 테이블 INSERT
    ↓
products 테이블 UPDATE (재고 차감)
    ↓
Payment.tsx (결제 정보)
```

### 4. 관리자 기능 흐름
```
AdminRoute (권한 확인)
    ↓
AdminUpload / AdminProducts / AdminDashboard
    ↓
Supabase Client (CRUD 작업)
    ↓
Storage (이미지 업로드)
```

## 상태 관리

### Context API
- **AuthContext**: 사용자 인증 상태, 프로필, 관리자 권한 관리

### Local State
- 각 컴포넌트는 필요한 로컬 상태를 `useState`로 관리
- 브랜드/카테고리 선택 상태는 `App.tsx`에서 관리하고 하위 컴포넌트로 전달

## 라우팅 구조

자세한 내용은 [API_ROUTES.md](./API_ROUTES.md) 참조

### 공개 라우트
- `/login`: 로그인/회원가입

### 보호된 라우트 (로그인 필요)
- `/`: 상품 목록
- `/product/:id`: 상품 상세
- `/order/:productId`: 주문서 작성
- `/payment/:orderId`: 결제 정보
- `/mypage`: 마이페이지

### 관리자 라우트 (관리자 권한 필요)
- `/admin/users`: 회원 관리
- `/admin/products`: 상품 관리
- `/admin/upload`: 상품 등록
- `/admin/dashboard`: 주문 관리

## 인증 및 권한 관리

### 사용자 역할
- **user**: 일반 사용자
- **admin**: 관리자 (상품 관리, 주문 관리, 회원 관리)

### 권한 확인 방법
1. 이메일 기반: `hsboy89@naver.com` (하드코딩)
2. 프로필 기반: `user_profiles.role === 'admin'`
3. 둘 중 하나라도 일치하면 관리자 권한 부여

### RLS (Row Level Security)
개발 환경에서는 RLS를 비활성화하여 사용합니다. 프로덕션 환경에서는 적절한 정책을 설정해야 합니다.

## 성능 최적화

### 이미지 최적화
- Supabase Storage에 이미지 저장
- Public URL로 직접 접근
- 필요시 CDN 활용 가능

### 데이터베이스 최적화
- 인덱스 설정 (category_id, subcategory, status 등)
- 페이지네이션 고려 (현재 미구현)

### 프론트엔드 최적화
- React.lazy()를 통한 코드 스플리팅 (고려 사항)
- 이미지 lazy loading
- 컴포넌트 메모이제이션 (필요 시)

## 보안 고려사항

### 환경 변수
- `.env` 파일에 Supabase 키 저장
- `.gitignore`에 포함하여 버전 관리 제외

### 인증
- Supabase Auth를 통한 JWT 기반 인증
- 세션 자동 갱신

### 데이터 보안
- RLS 정책 (프로덕션 환경)
- 입력값 검증
- SQL Injection 방지 (Supabase Client 사용)

## 배포 전략

### 개발 환경
- 로컬: `npm run dev` (Vite 개발 서버)
- 포트: 5173

### 프로덕션 환경 (권장)
- **Vercel**: 정적 사이트 호스팅
- 환경 변수: Vercel Dashboard에서 설정
- 자동 배포: Git 연동

### 빌드
```bash
npm run build
```
빌드 결과물은 `dist/` 폴더에 생성됩니다.

## 향후 개선 사항

1. **코드 스플리팅**: 라우트별 코드 스플리팅으로 초기 로딩 시간 단축
2. **상태 관리**: 복잡한 상태는 Redux 또는 Zustand 도입 고려
3. **캐싱**: React Query 또는 SWR을 통한 데이터 캐싱
4. **페이지네이션**: 상품 목록 페이지네이션 구현
5. **검색 기능**: 상품 검색 기능 추가
6. **실시간 알림**: Supabase Realtime을 통한 주문 상태 업데이트
7. **결제 연동**: 실제 결제 시스템 연동 (아임포트, 토스페이먼츠 등)
8. **이미지 최적화**: 이미지 리사이징, WebP 형식 지원

