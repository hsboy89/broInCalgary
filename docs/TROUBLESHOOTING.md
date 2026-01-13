# 문제 해결 가이드

이 문서는 개발 및 운영 중 발생할 수 있는 문제와 해결 방법을 정리합니다.

## 목차
1. [Supabase 관련 문제](#1-supabase-관련-문제)
2. [인증 관련 문제](#2-인증-관련-문제)
3. [데이터베이스 관련 문제](#3-데이터베이스-관련-문제)
4. [이미지 업로드 문제](#4-이미지-업로드-문제)
5. [빌드 및 배포 문제](#5-빌드-및-배포-문제)
6. [성능 문제](#6-성능-문제)

## 1. Supabase 관련 문제

### 1.1 503 Service Unavailable 오류

**증상:**
- API 요청 시 `503 Service Unavailable` 오류 발생
- 상품이 로드되지 않음
- 로그인이 안 됨

**원인:**
- Supabase 프로젝트가 일시 중지됨 (무료 플랜)
- 데이터베이스가 시작 중

**해결 방법:**

1. **Supabase Dashboard 확인**
   ```
   https://app.supabase.com/project/{your-project-ref}
   ```
   - 프로젝트 상태 확인
   - "Paused" 상태인 경우 "Restore" 버튼 클릭
   - "Starting" 상태인 경우 2-5분 대기

2. **프로젝트 재개**
   - Dashboard에서 "Restore" 또는 "Resume" 버튼 클릭
   - 프로젝트가 "Active" 상태가 될 때까지 대기 (2-5분)

3. **대기 후 재시도**
   - 프로젝트가 완전히 시작된 후 브라우저 새로고침
   - 여전히 오류가 발생하면 몇 분 더 대기

**예방 방법:**
- 정기적으로 프로젝트에 접근하여 활성 상태 유지
- 또는 Supabase Pro 플랜으로 업그레이드 (자동 일시 중지 없음)

### 1.2 연결 타임아웃

**증상:**
- API 요청이 10초 이상 걸림
- 타임아웃 오류 발생

**해결 방법:**
1. 인터넷 연결 확인
2. Supabase 프로젝트 상태 확인
3. 브라우저 콘솔에서 오류 메시지 확인
4. 환경 변수가 올바르게 설정되었는지 확인

### 1.3 환경 변수 인식 오류

**증상:**
- `VITE_SUPABASE_URL is not defined` 오류
- API 요청이 실패

**해결 방법:**
1. `.env` 파일이 프로젝트 루트에 있는지 확인
2. 환경 변수 이름이 `VITE_`로 시작하는지 확인:
   ```env
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
3. Vite 개발 서버 재시작:
   ```bash
   # 서버 중지 (Ctrl+C)
   npm run dev
   ```

## 2. 인증 관련 문제

### 2.1 로그인이 안 되는 경우

**증상:**
- 로그인 버튼 클릭 시 아무 반응 없음
- "Invalid login credentials" 오류

**해결 방법:**

1. **사용자 확인**
   - Supabase Dashboard → Authentication → Users에서 사용자 확인
   - 이메일이 올바른지 확인

2. **이메일 확인 설정**
   - Supabase Dashboard → Authentication → Settings
   - "Confirm email" 설정 확인
   - 테스트 환경에서는 비활성화 권장

3. **콘솔 오류 확인**
   - 브라우저 콘솔(F12)에서 오류 메시지 확인
   - 네트워크 탭에서 API 요청 상태 확인

4. **비밀번호 초기화**
   - Supabase Dashboard → Authentication → Users
   - 해당 사용자 선택 → "Reset password" 클릭

### 2.2 관리자 페이지 접근 불가

**증상:**
- 관리자로 로그인했는데 관리자 페이지가 보이지 않음
- "접근 권한이 없습니다" 메시지 표시

**해결 방법:**

1. **콘솔 로그 확인**
   - 브라우저 콘솔에서 관리자 권한 확인 로그 확인:
     ```
     🔐 AdminRoute 체크:
        - isAdmin: ...
        - profile?.role: ...
     ```

2. **user_profiles 테이블 확인**
   - Supabase Dashboard → Table Editor → `user_profiles`
   - 해당 사용자의 `role` 컬럼이 `admin`인지 확인
   - `role`이 `user`인 경우 `admin`으로 변경

3. **이메일 확인**
   - 관리자 이메일: `hsboy89@naver.com` (하드코딩)
   - 현재 로그인한 이메일이 맞는지 확인

4. **프로필 새로고침**
   - 로그아웃 후 다시 로그인
   - 또는 마이페이지에서 프로필 새로고침

### 2.3 세션 복원 오류

**증상:**
- 페이지 새로고침 시 로그아웃됨
- 세션이 유지되지 않음

**해결 방법:**
1. 브라우저 쿠키 설정 확인
2. Supabase Auth 설정 확인
3. `AuthContext`에서 세션 복원 로직 확인

## 3. 데이터베이스 관련 문제

### 3.1 테이블이 보이지 않는 경우

**증상:**
- Table Editor에 테이블이 표시되지 않음
- SQL 조회 결과가 없음

**해결 방법:**

1. **SQL 스크립트 재실행**
   - Supabase Dashboard → SQL Editor
   - `supabase/schema.sql` 내용 재실행
   - "Success" 메시지 확인

2. **스키마 확인**
   - SQL Editor에서 확인:
     ```sql
     SELECT table_name 
     FROM information_schema.tables 
     WHERE table_schema = 'public';
     ```

3. **Table Editor 새로고침**
   - Table Editor에서 새로고침
   - "Show all" 버튼 클릭

### 3.2 RLS 정책 오류

**증상:**
- `new row violates row-level security policy` 오류
- 데이터 삽입/수정 불가

**해결 방법:**

**개발 환경 (권장):**
```sql
-- RLS 완전 비활성화
-- supabase/disable_rls_completely.sql 실행
```

**프로덕션 환경:**
```sql
-- RLS 활성화 및 정책 설정
-- supabase/enable_rls_with_open_policies.sql 실행
```

### 3.3 데이터 조회 오류

**증상:**
- 상품이 로드되지 않음
- 주문 목록이 비어있음

**해결 방법:**

1. **데이터 확인**
   - Supabase Dashboard → Table Editor에서 데이터 확인
   - 테이블에 데이터가 있는지 확인

2. **RLS 정책 확인**
   - 개발 환경에서는 RLS 비활성화
   - 프로덕션 환경에서는 적절한 정책 설정

3. **콘솔 로그 확인**
   - 브라우저 콘솔에서 API 요청 로그 확인
   - 오류 메시지 확인

## 4. 이미지 업로드 문제

### 4.1 이미지 업로드 실패

**증상:**
- `Bucket not found` 오류
- `new row violates row-level security policy` 오류 (Storage)

**해결 방법:**

1. **버킷 확인**
   - Supabase Dashboard → Storage
   - `product-images` 버킷이 생성되었는지 확인
   - 버킷이 "Public"으로 설정되었는지 확인

2. **Storage 정책 확인**
   - Storage → Policies
   - 업로드 권한 정책 확인
   - 개발 환경에서는 "Allow uploads" 정책 추가

3. **파일 크기 확인**
   - 이미지 파일 크기 제한 확인 (기본 50MB)
   - 필요시 이미지 리사이징

### 4.2 이미지가 표시되지 않는 경우

**증상:**
- 상품 이미지가 표시되지 않음
- 404 오류 또는 CORS 오류

**해결 방법:**

1. **이미지 URL 확인**
   - 브라우저 콘솔에서 이미지 URL 확인
   - URL이 올바른지 확인

2. **버킷 공개 설정 확인**
   - Storage → `product-images` 버킷
   - "Public bucket" 설정 확인

3. **CORS 설정 확인**
   - Storage → Settings → CORS
   - 필요한 도메인 추가

## 5. 빌드 및 배포 문제

### 5.1 빌드 오류

**증상:**
- `npm run build` 실행 시 오류 발생

**해결 방법:**

1. **TypeScript 오류 확인**
   ```bash
   npm run build
   ```
   - 오류 메시지 확인
   - 타입 오류 수정

2. **의존성 확인**
   ```bash
   npm install
   ```

3. **캐시 삭제**
   ```bash
   rm -rf node_modules dist
   npm install
   npm run build
   ```

### 5.2 배포 후 환경 변수 오류

**증상:**
- 배포 후 API 요청 실패
- 환경 변수가 인식되지 않음

**해결 방법:**

1. **Vercel 배포 시**
   - Vercel Dashboard → Project → Settings → Environment Variables
   - 환경 변수 추가:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - 재배포

2. **다른 플랫폼 배포 시**
   - 해당 플랫폼의 환경 변수 설정 방법 확인
   - 환경 변수 이름이 `VITE_`로 시작하는지 확인

## 6. 성능 문제

### 6.1 페이지 로딩이 느린 경우

**해결 방법:**

1. **이미지 최적화**
   - 이미지 크기 최적화
   - WebP 형식 사용 고려
   - Lazy loading 구현

2. **데이터 페이징**
   - 상품 목록에 페이지네이션 추가
   - 무한 스크롤 구현

3. **코드 스플리팅**
   - React.lazy() 사용
   - 라우트별 코드 스플리팅

### 6.2 API 요청이 느린 경우

**해결 방법:**

1. **인덱스 확인**
   - 데이터베이스 인덱스 설정 확인
   - 필요한 컬럼에 인덱스 추가

2. **캐싱**
   - React Query 또는 SWR 도입
   - 데이터 캐싱 구현

3. **쿼리 최적화**
   - 필요한 컬럼만 선택
   - 불필요한 JOIN 제거

## 추가 도움말

문제가 해결되지 않는 경우:

1. **브라우저 콘솔 확인**
   - F12 → Console 탭
   - 오류 메시지 확인

2. **네트워크 탭 확인**
   - F12 → Network 탭
   - API 요청 상태 확인

3. **Supabase Dashboard 확인**
   - Logs 탭에서 서버 로그 확인
   - Database 탭에서 쿼리 성능 확인

4. **문서 참조**
   - [Supabase 공식 문서](https://supabase.com/docs)
   - [React 공식 문서](https://react.dev)
   - [프로젝트 문서](./SETUP_GUIDE.md)

