# Supabase 503 오류 해결 방법

## 오류 설명
`503 Service Unavailable` 오류는 Supabase 프로젝트가 일시 중지되었거나 데이터베이스가 시작 중일 때 발생합니다.

## 해결 방법

### 1. Supabase Dashboard 확인
1. [Supabase Dashboard](https://app.supabase.com/project/zopddolowfrtrbrlrjxe) 접속
2. 프로젝트 상태 확인
   - 프로젝트가 "Paused" 상태인지 확인
   - 프로젝트가 "Starting" 상태인지 확인

### 2. 프로젝트 재개
프로젝트가 일시 중지된 경우:
1. Dashboard에서 프로젝트 선택
2. "Restore" 또는 "Resume" 버튼 클릭
3. 프로젝트가 완전히 시작될 때까지 2-5분 대기

### 3. 프로젝트 시작 확인
- 프로젝트가 "Active" 상태가 되어야 합니다
- Dashboard에서 "Database" 탭을 확인하여 연결 상태 확인

### 4. 브라우저 새로고침
- 프로젝트가 완전히 시작된 후 브라우저를 새로고침하세요
- 여전히 오류가 발생하면 몇 분 더 기다려보세요

## 임시 해결책
Supabase 무료 플랜에서는 비활성 기간 후 프로젝트가 자동으로 일시 중지됩니다. 프로젝트를 사용하기 전에 항상 Dashboard에서 프로젝트 상태를 확인하세요.

## 프로젝트 유지
프로젝트를 계속 활성 상태로 유지하려면:
- 정기적으로 프로젝트에 접근
- 또는 Supabase Pro 플랜으로 업그레이드 (자동 일시 중지 없음)

