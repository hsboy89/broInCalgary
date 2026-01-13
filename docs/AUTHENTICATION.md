# 인증 및 권한 관리

## 인증 시스템 개요

Bro in Calgary는 Supabase Auth를 사용하여 사용자 인증 및 권한 관리를 구현합니다.

## 인증 구조

### 1. 사용자 인증 (Supabase Auth)

- **인증 방식**: 이메일/비밀번호 기반 인증
- **세션 관리**: JWT 토큰 기반, 자동 갱신
- **세션 저장**: 브라우저 로컬 스토리지

### 2. 사용자 프로필 (user_profiles 테이블)

사용자 가입 시 자동으로 `user_profiles` 테이블에 프로필이 생성됩니다.

**프로필 필드:**
- `id`: 사용자 ID (auth.users.id와 동일, UUID)
- `email`: 이메일 주소
- `role`: 역할 (`admin` 또는 `user`)
- `phone`: 전화번호 (선택사항)
- `created_at`: 생성일시
- `updated_at`: 수정일시

## 권한 관리

### 역할 (Role)

1. **user (일반 사용자)**
   - 상품 조회
   - 주문 생성
   - 마이페이지 접근

2. **admin (관리자)**
   - 모든 사용자 기능
   - 상품 등록/수정/삭제
   - 주문 관리
   - 회원 관리

### 관리자 권한 확인 방법

관리자 권한은 다음 세 가지 방법으로 확인됩니다:

1. **이메일 기반** (하드코딩)
   ```typescript
   user?.email === 'hsboy89@naver.com'
   ```

2. **프로필 기반**
   ```typescript
   profile?.role === 'admin'
   ```

3. **최종 확인**
   ```typescript
   const finalIsAdmin = isAdmin || isAdminByRole || isAdminByEmail
   ```

**우선순위:** 이메일 또는 프로필 중 하나라도 일치하면 관리자 권한 부여

## AuthContext

### 위치
`src/contexts/AuthContext.tsx`

### 제공하는 기능

```typescript
interface AuthContextType {
  user: User | null              // 현재 사용자 정보
  profile: UserProfile | null    // 사용자 프로필
  isAdmin: boolean               // 관리자 여부
  loading: boolean               // 로딩 상태
  signOut: () => Promise<void>   // 로그아웃
  updatePassword: (newPassword: string) => Promise<void>  // 비밀번호 변경
  updateProfile: (data: { phone?: string }) => Promise<void>  // 프로필 수정
  refreshProfile: () => Promise<void>  // 프로필 새로고침
}
```

### 사용 방법

```typescript
import { useAuth } from '../contexts/AuthContext'

function MyComponent() {
  const { user, isAdmin, signOut } = useAuth()
  
  if (!user) {
    // 로그인하지 않음
  }
  
  if (isAdmin) {
    // 관리자 기능
  }
}
```

## 인증 흐름

### 1. 로그인 흐름

```
Login.tsx
  ↓
supabase.auth.signInWithPassword()
  ↓
onAuthStateChange 이벤트 발생
  ↓
AuthContext에서 세션 확인
  ↓
fetchUserProfile() 실행
  ↓
user_profiles 테이블 조회/생성
  ↓
isAdmin 상태 설정
  ↓
Header / AdminRoute에서 권한 확인
```

### 2. 회원가입 흐름

```
Login.tsx (회원가입 탭)
  ↓
supabase.auth.signUp()
  ↓
트리거: handle_new_user()
  ↓
user_profiles 테이블에 프로필 자동 생성
  ↓
role 기본값: 'user' (이메일이 관리자 이메일이면 'admin')
```

### 3. 로그아웃 흐름

```
signOut() 호출
  ↓
supabase.auth.signOut()
  ↓
AuthContext 상태 초기화 (user, profile, isAdmin = null/false)
  ↓
window.location.href = '/login' (강제 리다이렉트)
```

## 보호된 라우트

### ProtectedRoute

로그인이 필요한 라우트에 사용합니다.

```typescript
<Route path="/mypage" element={<ProtectedRoute><MyPage /></ProtectedRoute>} />
```

**동작:**
- `loading === true`: 로딩 화면 표시
- `user === null`: `/login`으로 리다이렉트
- `user !== null`: 자식 컴포넌트 렌더링

### AdminRoute

관리자 권한이 필요한 라우트에 사용합니다.

```typescript
<Route path="/admin/users" element={<AdminRoute><AdminUsers /></AdminRoute>} />
```

**동작:**
- `loading === true`: 로딩 화면 표시
- `user === null`: `/login`으로 리다이렉트
- `finalIsAdmin === false`: "접근 권한이 없습니다" 메시지 표시
- `finalIsAdmin === true`: 자식 컴포넌트 렌더링

## 사용자 프로필 관리

### 프로필 생성

새 사용자가 가입하면 `handle_new_user` 트리거가 실행되어 자동으로 프로필이 생성됩니다.

**트리거 위치:** `supabase/create_users_table.sql`

### 프로필 조회

`AuthContext`의 `fetchUserProfile()` 함수가 다음 순서로 프로필을 조회합니다:

1. `user_profiles` 테이블에서 조회
2. 프로필이 없으면 생성 시도
3. 이메일 기반으로 기본 role 설정 (`hsboy89@naver.com` → `admin`)
4. 프로필이 없어도 기본값으로 동작 (테이블 없음 등)

### 프로필 수정

마이페이지(`/mypage`)에서 사용자가 프로필을 수정할 수 있습니다:

- 전화번호 수정
- 비밀번호 변경

## 관리자 이메일 변경

현재 관리자 이메일은 하드코딩되어 있습니다: `hsboy89@naver.com`

**변경 방법:**

1. `src/contexts/AuthContext.tsx`에서 `isAdminEmail` 비교 부분 수정
2. `src/App.tsx`의 `AdminRoute`에서 `isAdminByEmail` 비교 부분 수정
3. `src/components/Header.tsx`에서 `isAdminByEmail` 비교 부분 수정

또는 Supabase `user_profiles` 테이블에서 해당 사용자의 `role`을 `'admin'`으로 설정하면 됩니다.

## RLS (Row Level Security)

### 개발 환경

개발 환경에서는 RLS를 비활성화하여 사용합니다:

```sql
-- supabase/disable_rls_completely.sql 실행
```

### 프로덕션 환경

프로덕션 환경에서는 적절한 RLS 정책을 설정해야 합니다:

```sql
-- supabase/enable_rls_with_open_policies.sql 실행
```

**user_profiles 테이블 RLS 정책:**
- 사용자는 자신의 프로필 조회/수정 가능
- 관리자는 모든 프로필 조회/수정 가능

## 문제 해결

### 관리자 권한이 인식되지 않는 경우

1. **콘솔 로그 확인**
   - `🔐 AdminRoute 체크:` 로그 확인
   - `isAdmin`, `isAdminByRole`, `isAdminByEmail` 값 확인

2. **Supabase 확인**
   - `user_profiles` 테이블에서 해당 사용자의 `role`이 `'admin'`인지 확인
   - 이메일이 `hsboy89@naver.com`인지 확인

3. **수동으로 관리자 권한 부여**
   ```sql
   UPDATE user_profiles
   SET role = 'admin'
   WHERE email = 'your-email@example.com';
   ```

### 로그아웃이 되지 않는 경우

`AuthContext`의 `signOut()` 함수는 `window.location.href = '/login'`으로 강제 리다이렉트를 수행합니다.

세션이 남아있다면 브라우저 캐시를 지우거나 시크릿 모드로 테스트해보세요.

### 세션이 복원되지 않는 경우

Supabase Auth는 브라우저 로컬 스토리지에 세션을 저장합니다. 브라우저 설정에서 쿠키/로컬 스토리지가 차단되어 있지 않은지 확인하세요.

