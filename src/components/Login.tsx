import { useState } from 'react'
import { supabase } from '../lib/supabase'

interface LoginProps {
  onLogin: () => void
}

export default function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (isLogin) {
        // admin 아이디로 로그인 시 관리자 이메일로 변환
        const loginEmail = email.toLowerCase().trim() === 'admin' 
          ? 'hsboy89@naver.com' 
          : email

        const { error } = await supabase.auth.signInWithPassword({
          email: loginEmail,
          password,
        })
        if (error) throw error
        onLogin()
      } else {
        // 회원가입
        const { data: authData, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        })
        if (signUpError) throw signUpError

        // 프로필 정보 저장 (이름, 주소)
        if (authData.user) {
          const { error: profileError } = await supabase
            .from('user_profiles')
            .update({
              name: name || null,
              address: address || null,
            })
            .eq('id', authData.user.id)

          if (profileError) {
            console.error('프로필 저장 오류:', profileError)
            // 프로필 저장 실패해도 회원가입은 성공으로 처리
          }
        }

        alert('회원가입이 완료되었습니다! 이메일 확인 후 로그인해주세요.')
        // 폼 초기화
        setName('')
        setAddress('')
      }
    } catch (error: any) {
      setError(error.message || '오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <h2 className="text-2xl font-bold text-center mb-6 text-blue-600">
          Bro in Calgary
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {isLogin ? '이메일 또는 아이디' : '이메일'}
            </label>
            <input
              type={isLogin ? "text" : "email"}
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder={isLogin ? "admin 또는 email@example.com" : "email@example.com"}
            />
            {isLogin && (
              <p className="text-xs text-gray-500 mt-1">
                관리자는 "admin"으로 로그인할 수 있습니다.
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              비밀번호
            </label>
            <input
              type="password"
              required
              autoComplete={isLogin ? "current-password" : "new-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="••••••••"
            />
          </div>
          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  이름 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required={!isLogin}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="홍길동"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  주소 <span className="text-red-500">*</span>
                </label>
                <textarea
                  required={!isLogin}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="배송받을 주소를 입력해주세요"
                />
              </div>
            </>
          )}
          {error && (
            <div className="text-red-600 text-sm text-center">{error}</div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? '처리 중...' : isLogin ? '로그인' : '회원가입'}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin)
              setError('')
              setName('')
              setAddress('')
            }}
            className="w-full text-sm text-gray-600 hover:text-blue-600"
          >
            {isLogin ? '회원가입' : '로그인'}으로 전환
          </button>
        </form>
      </div>
    </div>
  )
}

