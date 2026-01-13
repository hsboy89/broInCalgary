# 배포 가이드

## 배포 개요

Bro in Calgary는 정적 사이트로 빌드되어 배포됩니다. Vite를 사용하여 빌드하면 `dist/` 폴더에 정적 파일이 생성됩니다.

## 빌드

### 개발 환경 빌드

```bash
npm run build
```

빌드 결과물은 `dist/` 폴더에 생성됩니다.

### 빌드 확인

```bash
npm run preview
```

로컬에서 빌드된 결과물을 미리 볼 수 있습니다.

## 배포 플랫폼

### 1. Vercel (권장)

Vercel은 React 애플리케이션 배포에 최적화되어 있으며, Git 연동을 통한 자동 배포를 지원합니다.

#### 초기 설정

1. **Vercel 계정 생성**
   - [https://vercel.com](https://vercel.com)에서 계정 생성

2. **프로젝트 연결**
   - Vercel Dashboard에서 "New Project" 클릭
   - Git 저장소 연결 (GitHub, GitLab 등)
   - 프로젝트 선택 및 설정

3. **환경 변수 설정**
   - Vercel Dashboard → Project → Settings → Environment Variables
   - 다음 변수 추가:
     ```
     VITE_SUPABASE_URL=your_supabase_project_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

4. **빌드 설정**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

5. **배포**
   - Git에 push하면 자동으로 배포됩니다
   - 또는 Vercel CLI 사용:
     ```bash
     npm install -g vercel
     vercel login
     vercel
     ```

#### 도메인 연결

1. Vercel Dashboard → Project → Settings → Domains
2. 원하는 도메인 추가
3. DNS 설정에 CNAME 레코드 추가 (Vercel에서 제공하는 값)

### 2. Netlify

Netlify도 정적 사이트 배포에 적합합니다.

#### 초기 설정

1. **Netlify 계정 생성**
   - [https://www.netlify.com](https://www.netlify.com)에서 계정 생성

2. **프로젝트 연결**
   - Netlify Dashboard → "Add new site" → "Import an existing project"
   - Git 저장소 연결

3. **빌드 설정**
   - Build command: `npm run build`
   - Publish directory: `dist`

4. **환경 변수 설정**
   - Netlify Dashboard → Site settings → Environment variables
   - 다음 변수 추가:
     ```
     VITE_SUPABASE_URL=your_supabase_project_url
     VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```

### 3. GitHub Pages

GitHub Pages는 무료로 정적 사이트를 호스팅할 수 있습니다.

#### 설정 방법

1. **package.json에 배포 스크립트 추가**
   ```json
   {
     "scripts": {
       "deploy": "npm run build && gh-pages -d dist"
     }
   }
   ```

2. **gh-pages 설치**
   ```bash
   npm install --save-dev gh-pages
   ```

3. **배포**
   ```bash
   npm run deploy
   ```

4. **GitHub 저장소 설정**
   - Settings → Pages
   - Source: gh-pages branch

### 4. 기타 플랫폼

- **AWS S3 + CloudFront**: 정적 사이트 호스팅
- **Azure Static Web Apps**: Microsoft Azure 서비스
- **Cloudflare Pages**: Cloudflare CDN 활용

## 환경 변수 관리

### 로컬 환경

`.env` 파일에 환경 변수를 설정합니다:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

⚠️ **주의**: `.env` 파일은 `.gitignore`에 포함되어 있어 Git에 커밋되지 않습니다.

### 프로덕션 환경

각 배포 플랫폼의 환경 변수 설정 메뉴에서 다음 변수를 설정하세요:

- `VITE_SUPABASE_URL`: Supabase 프로젝트 URL
- `VITE_SUPABASE_ANON_KEY`: Supabase Anon Key

## Supabase 설정

### 프로덕션 환경 준비

1. **RLS 정책 설정**
   - 프로덕션 환경에서는 RLS를 활성화하고 적절한 정책을 설정해야 합니다
   - `supabase/enable_rls_with_open_policies.sql` 참고

2. **Storage 버킷 설정**
   - `product-images` 버킷이 Public으로 설정되어 있는지 확인
   - CORS 설정 확인 (필요 시)

3. **도메인 화이트리스트 (선택사항)**
   - Supabase Dashboard → Authentication → URL Configuration
   - 배포된 도메인을 추가

## 빌드 최적화

### 코드 스플리팅

현재는 모든 코드가 하나의 번들로 빌드됩니다. 라우트별 코드 스플리팅을 구현하면 초기 로딩 시간을 단축할 수 있습니다.

**구현 예시:**
```typescript
import { lazy, Suspense } from 'react'

const ProductList = lazy(() => import('./components/ProductList'))
const ProductDetail = lazy(() => import('./components/ProductDetail'))

// ...
<Suspense fallback={<div>로딩 중...</div>}>
  <Routes>
    <Route path="/" element={<ProductList />} />
  </Routes>
</Suspense>
```

### 이미지 최적화

- 이미지는 Supabase Storage에 저장
- 필요시 CDN 활용
- WebP 형식 지원 고려

## 배포 체크리스트

배포 전 다음 사항을 확인하세요:

- [ ] 환경 변수가 올바르게 설정되었는가?
- [ ] Supabase RLS 정책이 프로덕션에 맞게 설정되었는가?
- [ ] Storage 버킷이 Public으로 설정되어 있는가?
- [ ] 빌드가 성공적으로 완료되는가?
- [ ] 배포된 사이트에서 로그인이 정상적으로 작동하는가?
- [ ] 관리자 페이지에 접근할 수 있는가?
- [ ] 상품 이미지가 정상적으로 표시되는가?
- [ ] 주문 기능이 정상적으로 작동하는가?

## 모니터링

### Vercel Analytics

Vercel을 사용하는 경우 Vercel Analytics를 활성화하여 사이트 성능을 모니터링할 수 있습니다.

### Supabase Dashboard

Supabase Dashboard에서 다음을 확인할 수 있습니다:

- 데이터베이스 사용량
- API 요청 수
- 인증 로그
- Storage 사용량

## 문제 해결

### 빌드 실패

1. **타입 에러**
   ```bash
   npm run build
   ```
   타입 에러가 있으면 먼저 수정하세요.

2. **의존성 문제**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

### 환경 변수가 적용되지 않는 경우

1. 환경 변수 이름이 `VITE_`로 시작하는지 확인
2. 배포 플랫폼에서 환경 변수가 올바르게 설정되었는지 확인
3. 빌드 후 환경 변수가 번들에 포함되었는지 확인 (빌드 후 다시 배포)

### 배포 후 기능이 작동하지 않는 경우

1. 브라우저 콘솔에서 에러 확인
2. 네트워크 탭에서 API 요청 확인
3. Supabase Dashboard에서 로그 확인
4. CORS 설정 확인

