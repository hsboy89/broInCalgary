import { createClient } from '@supabase/supabase-js'

// 환경 변수 확인
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

// 환경 변수가 없으면 경고
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Supabase 환경 변수가 설정되지 않았습니다!')
  console.error('VITE_SUPABASE_URL:', supabaseUrl || '없음')
  console.error('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey ? '설정됨 (길이: ' + supabaseAnonKey.length + ')' : '없음')
  console.error('💡 .env 파일을 확인하고 Vite 서버를 재시작하세요!')
}

console.log('🔧 Supabase 클라이언트 초기화:', {
  url: supabaseUrl ? '✅ 설정됨 (' + supabaseUrl + ')' : '❌ 없음',
  key: supabaseAnonKey ? '✅ 설정됨 (길이: ' + supabaseAnonKey.length + ')' : '❌ 없음',
})

// Supabase 클라이언트 생성
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  db: {
    schema: 'public',
  },
  global: {
    headers: {
      'apikey': supabaseAnonKey,
      'Authorization': `Bearer ${supabaseAnonKey}`,
    },
  },
})

// 클라이언트가 제대로 생성되었는지 확인
console.log('✅ Supabase 클라이언트 생성 완료')

