# 설정 가이드

## 목차
1. [환경 설정](#1-환경-설정)
2. [Supabase 설정](#2-supabase-설정)
3. [로컬 개발 환경 실행](#3-로컬-개발-환경-실행)
4. [관리자 계정 생성](#4-관리자-계정-생성)
5. [문제 해결](#5-문제-해결)

## 1. 환경 설정

### 1.1 Node.js 설치
Node.js 18 이상이 필요합니다.

다운로드: https://nodejs.org/

### 1.2 프로젝트 클론
```bash
git clone <repository-url>
cd broInCalgary
```

### 1.3 의존성 설치
```bash
npm install
```

## 2. Supabase 설정

### 2.1 Supabase 프로젝트 생성

1. [Supabase](https://supabase.com)에 가입
2. 새 프로젝트 생성
3. 프로젝트 URL과 Anon Key 확인
   - Settings → API → Project URL
   - Settings → API → Project API keys → anon public

### 2.2 환경 변수 설정

프로젝트 루트에 `.env` 파일 생성:

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

⚠️ **주의**: `.env` 파일은 `.gitignore`에 포함되어 있어 버전 관리에 포함되지 않습니다.

### 2.3 데이터베이스 스키마 생성

1. Supabase Dashboard → SQL Editor 이동
2. `supabase/schema.sql` 파일 내용 복사
3. SQL Editor에 붙여넣고 실행
4. "Success" 메시지 확인
5. Table Editor에서 다음 테이블이 생성되었는지 확인:
   - `categories`
   - `products`
   - `orders`

### 2.4 사용자 프로필 테이블 생성

1. SQL Editor에서 `supabase/create_users_table.sql` 파일 내용 실행
2. `user_profiles` 테이블이 생성되었는지 확인

### 2.5 추가 컬럼 추가 (필요 시)

프로젝트가 업데이트되면서 추가된 컬럼들을 설정합니다:

1. **gender 컬럼 추가**
   ```sql
   -- supabase/add_gender_column.sql 실행
   ```

2. **stock_by_size 컬럼 추가** (사이즈별 재고 관리)
   ```sql
   -- supabase/add_stock_by_size_column.sql 실행
   ```

### 2.6 RLS (Row Level Security) 설정

**개발 환경 (권장):**
- RLS를 완전히 비활성화하여 개발 편의성 확보
- SQL Editor에서 `supabase/disable_rls_completely.sql` 실행

**프로덕션 환경:**
- RLS를 활성화하고 적절한 정책 설정
- SQL Editor에서 `supabase/enable_rls_with_open_policies.sql` 실행

### 2.7 Storage 버킷 생성

1. Supabase Dashboard → Storage 이동
2. "New bucket" 버튼 클릭
3. 버킷 설정:
   - **이름**: `product-images`
   - **Public bucket**: ✅ 체크 (중요!)
4. "Create bucket" 클릭
5. 버킷이 생성되었는지 확인

### 2.8 Authentication 설정

1. Supabase Dashboard → Authentication → Settings 이동
2. **Email Auth** 확인:
   - "Enable Email Signup" 활성화
   - "Confirm email" 설정 (테스트용으로는 비활성화 권장)

## 3. 로컬 개발 환경 실행

### 3.1 개발 서버 시작

```bash
npm run dev
```

개발 서버가 `http://localhost:5173`에서 실행됩니다.

### 3.2 브라우저에서 확인

1. 브라우저에서 `http://localhost:5173` 접속
2. 로그인 페이지가 표시되는지 확인

### 3.3 빌드 (프로덕션)

```bash
npm run build
```

빌드 결과물은 `dist/` 폴더에 생성됩니다.

```bash
npm run preview
```

빌드된 결과물을 로컬에서 미리볼 수 있습니다.

## 4. 관리자 계정 생성

### 4.1 회원가입

1. 브라우저에서 애플리케이션 접속
2. 로그인 페이지에서 "회원가입" 모드로 전환
3. 관리자 이메일로 회원가입:
   - **이메일**: `hsboy89@naver.com` (또는 관리자 이메일)
   - **비밀번호**: 원하는 비밀번호

### 4.2 관리자 권한 설정

**방법 1: 자동 설정 (이메일 기반)**
- `hsboy89@naver.com`으로 가입하면 자동으로 관리자 권한 부여

**방법 2: 수동 설정 (Supabase Dashboard)**
1. Supabase Dashboard → Table Editor → `user_profiles` 이동
2. 해당 사용자의 `role` 컬럼을 `admin`으로 변경

### 4.3 관리자 기능 확인

1. 관리자 계정으로 로그인
2. 헤더에 "관리자" 배지가 표시되는지 확인
3. 헤더 상단에 관리자 메뉴가 표시되는지 확인:
   - 회원 관리
   - 상품 관리
   - 주문 관리
   - 상품 등록

## 5. 문제 해결

### 5.1 환경 변수가 인식되지 않는 경우

1. `.env` 파일이 프로젝트 루트에 있는지 확인
2. 환경 변수 이름이 `VITE_`로 시작하는지 확인
3. Vite 개발 서버를 재시작:
   ```bash
   # Ctrl+C로 서버 중지 후
   npm run dev
   ```

### 5.2 Supabase 503 오류

**증상**: `503 Service Unavailable` 오류 발생

**해결 방법:**
1. Supabase Dashboard 접속
2. 프로젝트 상태 확인:
   - "Paused" 상태인 경우 "Restore" 버튼 클릭
   - "Starting" 상태인 경우 2-5분 대기
3. 프로젝트가 "Active" 상태가 될 때까지 대기
4. 브라우저 새로고침

자세한 내용은 [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) 참조

### 5.3 테이블이 보이지 않는 경우

1. SQL Editor에서 "Show all" 버튼 클릭
2. Table Editor에서 새로고침
3. 스키마가 "public"인지 확인
4. SQL 스크립트를 다시 실행

### 5.4 로그인이 안 되는 경우

1. Supabase Dashboard → Authentication → Users에서 사용자 확인
2. Authentication → Settings에서 이메일 확인 설정 확인
3. 브라우저 콘솔(F12)에서 오류 메시지 확인
4. 환경 변수가 올바르게 설정되었는지 확인

### 5.5 이미지 업로드 오류

1. Storage 버킷 `product-images`가 생성되었는지 확인
2. 버킷이 "Public"으로 설정되었는지 확인
3. Storage → Policies에서 업로드 권한 확인

### 5.6 관리자 페이지가 보이지 않는 경우

1. 브라우저 콘솔에서 관리자 권한 확인 로그 확인
2. `user_profiles` 테이블에서 `role`이 `admin`인지 확인
3. 이메일이 `hsboy89@naver.com`인지 확인
4. 로그아웃 후 다시 로그인

### 5.7 상품이 로드되지 않는 경우

1. Supabase Dashboard → Table Editor → `products`에서 데이터 확인
2. RLS가 비활성화되었는지 확인 (개발 환경)
3. 브라우저 콘솔에서 오류 메시지 확인
4. `categories` 테이블에 데이터가 있는지 확인

## 체크리스트

설정이 완료되었는지 확인하기 위한 체크리스트:

- [ ] Node.js 설치 완료
- [ ] 프로젝트 클론 및 의존성 설치 완료
- [ ] Supabase 프로젝트 생성 완료
- [ ] `.env` 파일 생성 및 환경 변수 설정 완료
- [ ] 데이터베이스 스키마 생성 완료
- [ ] `user_profiles` 테이블 생성 완료
- [ ] Storage 버킷 `product-images` 생성 완료
- [ ] RLS 설정 완료 (개발 환경: 비활성화)
- [ ] 관리자 계정 생성 완료
- [ ] 개발 서버 실행 성공
- [ ] 로그인/회원가입 테스트 완료
- [ ] 관리자 페이지 접근 테스트 완료

## 추가 리소스

- [Supabase 공식 문서](https://supabase.com/docs)
- [React 공식 문서](https://react.dev)
- [Tailwind CSS 문서](https://tailwindcss.com/docs)
- [Vite 문서](https://vitejs.dev)

