# Alberta Pick (Bro In Calgary)

캐나다 직배송 쇼핑몰 - 앨버타 5% 세금 혜택을 그대로, 100% 정품 직배송

## 프로젝트 개요

**서비스명**: Alberta Pick (앨버타 픽)  
**슬로건**: "캐나다에서 가장 저렴한 앨버타 5% 세금 혜택을 그대로, 100% 정품 직배송"

## 기술 스택

- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database/Auth/Storage**: Supabase
- **Routing**: React Router

## 주요 기능

### 사용자 기능 (한국 고객)

- **브랜드별 탭 쇼핑**: 상단 고정 탭을 통해 POLO와 TOMMY 제품군을 빠르게 전환
- **서브 카테고리 필터**: 상의/하의/잡화/키즈로 세부 카테고리 필터링
- **주문서 작성**: 개인통관고유부호 수집 기능이 포함된 간편 주문 양식
- **반응형 디자인**: 모바일 화면에 최적화된 UI

### 관리자/공급자 기능

- **현장 업로드**: 브랜드 선택 → 사진 촬영 → 가격 입력 → 즉시 게시
- **품절 처리**: 현지 재고 상황에 따른 품절 처리 버튼
- **주문 대시보드**: 입금 확인, 바잉 요청, 배송 준비 중 상태 관리

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env` 파일을 생성하고 Supabase 정보를 입력하세요:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Supabase 데이터베이스 설정

1. Supabase 프로젝트 생성
2. SQL Editor에서 `supabase/schema.sql` 파일의 내용을 실행하여 테이블 생성
3. Storage에서 `product-images` 버킷 생성 (Public)

### 4. 개발 서버 실행

```bash
npm run dev
```

### 5. 빌드

```bash
npm run build
```

## 데이터베이스 구조

### Categories 테이블
- `id`: 카테고리 ID
- `name`: 카테고리명 (Polo, Tommy)

### Products 테이블
- `id`: 상품 ID
- `category_id`: 카테고리 ID (외래키)
- `name`: 상품명
- `price`: 가격
- `stock`: 재고
- `description`: 상품 설명
- `image_url`: 이미지 URL
- `subcategory`: 서브 카테고리 (상의, 하의, 잡화, 키즈)
- `is_sold_out`: 품절 여부

### Orders 테이블
- `id`: 주문 ID
- `product_id`: 상품 ID (외래키)
- `customer_name`: 고객명
- `custom_id`: 개인통관고유부호
- `phone`: 연락처
- `address`: 배송 주소
- `notes`: 배송 요청사항
- `status`: 주문 상태 (pending, paid, buying_request, shipping, completed)

## 라우팅

- `/`: 메인 페이지 (상품 목록)
- `/product/:id`: 상품 상세 페이지
- `/order/:productId`: 주문서 작성 페이지
- `/admin/upload`: 관리자 업로드 페이지
- `/admin/dashboard`: 주문 대시보드 페이지

## 배포

### Vercel 배포 (권장)

```bash
npm run build
vercel deploy
```

환경 변수는 Vercel 대시보드에서 설정하세요.

## 문서

자세한 문서는 [`docs/`](./docs/) 폴더를 참고하세요:

- [아키텍처](./docs/ARCHITECTURE.md) - 시스템 아키텍처 및 기술 스택
- [데이터베이스 스키마](./docs/DATABASE_SCHEMA.md) - 데이터베이스 구조
- [설정 가이드](./docs/SETUP_GUIDE.md) - 초기 설정 방법
- [배포 가이드](./docs/DEPLOYMENT.md) - 배포 방법
- [인증 및 권한](./docs/AUTHENTICATION.md) - 인증 시스템 설명
- [SQL 스크립트](./docs/SQL_SCRIPTS.md) - SQL 스크립트 사용법
- [문제 해결](./docs/TROUBLESHOOTING.md) - 자주 발생하는 문제 해결

## 향후 계획

1. **1단계 (준비)**: 캘거리 한인 택배사 단가 확인 및 아울렛 베스트셀러 사진 확보
2. **2단계 (런칭)**: 무통장 입금 방식으로 사이트 오픈, 인스타그램 홍보
3. **3단계 (고도화)**: Vercel 배포 후 도메인 연결, 판매량 증가 시 서버 확장

## 라이선스

MIT

