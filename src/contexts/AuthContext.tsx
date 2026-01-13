import { createContext, useContext, useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

interface UserProfile {
  id: string
  email: string
  role: 'admin' | 'user'
  phone?: string
  name?: string
  address?: string
  created_at?: string
  updated_at?: string
}

interface AuthContextType {
  user: User | null
  profile: UserProfile | null
  isAdmin: boolean
  loading: boolean
  signOut: () => Promise<void>
  updatePassword: (newPassword: string) => Promise<void>
  updateProfile: (data: { phone?: string; name?: string; address?: string }) => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  signOut: async () => {},
  updatePassword: async () => {},
  updateProfile: async () => {},
  refreshProfile: async () => {},
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data: authUser } = await supabase.auth.getUser()
      if (!authUser.user) {
        return
      }

      const userEmail = authUser.user.email || ''
      const isAdminEmail = userEmail === 'hsboy89@naver.com'
      
      // 기본값 즉시 설정 (로딩 지연 방지)
      const initialRole = isAdminEmail ? 'admin' : 'user'
      setProfile({
        id: userId,
        email: userEmail,
        role: initialRole,
        name: undefined,
        address: undefined,
        phone: undefined,
      })
      setIsAdmin(isAdminEmail)

      // user_profiles 테이블에서 조회 시도 (비동기로 처리, 로딩 블로킹 안 함)
      try {
        const { data, error } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', userId)
          .single()

        if (error) {
          // 테이블이 없거나 프로필이 없으면 기본값 사용 (이미 설정됨)
          if (error.code === 'PGRST116') {
            // 프로필이 없는 경우 생성 시도
            try {
              const { data: newProfile, error: insertError } = await supabase
                .from('user_profiles')
                .insert({
                  id: userId,
                  email: authUser.user.email || '',
                  role: isAdminEmail ? 'admin' : 'user',
                })
                .select()
                .single()

              if (!insertError && newProfile) {
                setProfile(newProfile)
                setIsAdmin(newProfile.role === 'admin')
              }
            } catch (insertErr: any) {
              console.error('프로필 생성 오류:', insertErr)
            }
          }
          return
        }

        // 프로필 조회 성공 시 업데이트
        if (data) {
          setProfile(data)
          const roleIsAdmin = data.role === 'admin' || 
                            String(data.role).toLowerCase() === 'admin' ||
                            isAdminEmail
          setIsAdmin(roleIsAdmin)
        }
      } catch (err: any) {
        console.error('프로필 조회 오류:', err)
      }
    } catch (error: any) {
      console.error('프로필 조회 오류:', error)
      // 오류 발생 시에도 기본값 사용
      const { data: authUser } = await supabase.auth.getUser()
      if (authUser.user) {
        const isAdminEmail = authUser.user.email === 'hsboy89@naver.com'
        setProfile({
          id: userId,
          email: authUser.user.email || '',
          role: isAdminEmail ? 'admin' : 'user',
        })
        setIsAdmin(isAdminEmail)
      }
    }
  }

  useEffect(() => {
    let mounted = true

    // 현재 세션 확인
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) {
        setLoading(false)
        return
      }
      
      setUser(session?.user ?? null)
      if (session?.user) {
        // 기본값 즉시 설정하고 로딩 해제 (빠른 초기 로딩)
        const userEmail = session.user.email || ''
        const isAdminEmail = userEmail === 'hsboy89@naver.com'
        setProfile({
          id: session.user.id,
          email: userEmail,
          role: isAdminEmail ? 'admin' : 'user',
        })
        setIsAdmin(isAdminEmail)
        
        // 로딩 즉시 해제 (기본값 설정 후)
        if (mounted) {
          setLoading(false)
        }
        
        // user_profiles 조회는 비동기로 처리 (로딩 블로킹 안 함)
        fetchUserProfile(session.user.id).catch((error) => {
          console.error('프로필 로드 오류:', error)
        })
      } else {
        setProfile(null)
        setIsAdmin(false)
        if (mounted) {
          setLoading(false)
        }
      }
    }).catch((error) => {
      console.error('세션 조회 오류:', error)
      if (mounted) {
        console.log('🏁 세션 조회 오류 - 로딩 해제')
        setLoading(false)
      }
    })
    
    // 타임아웃: 1초 후 강제로 로딩 해제 (빠른 초기 로딩)
    const timeout = setTimeout(() => {
      if (mounted) {
        console.warn('⚠️ 로딩 타임아웃 (1초) - 강제로 로딩 해제')
        setLoading(false)
      }
    }, 1000)

    // 인증 상태 변경 리스너
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return
      
      setUser(session?.user ?? null)
      if (session?.user) {
        // 기본값 즉시 설정하고 로딩 해제 (빠른 초기 로딩)
        const userEmail = session.user.email || ''
        const isAdminEmail = userEmail === 'hsboy89@naver.com'
        setProfile({
          id: session.user.id,
          email: userEmail,
          role: isAdminEmail ? 'admin' : 'user',
        })
        setIsAdmin(isAdminEmail)
        
        // 로딩 즉시 해제 (기본값 설정 후)
        if (mounted) {
          setLoading(false)
        }
        
        // user_profiles 조회는 비동기로 처리 (로딩 블로킹 안 함)
        fetchUserProfile(session.user.id).catch((error) => {
          console.error('프로필 로드 오류:', error)
        })
      } else {
        setProfile(null)
        setIsAdmin(false)
        if (mounted) {
          setLoading(false)
        }
      }
    })

    return () => {
      mounted = false
      clearTimeout(timeout)
      subscription.unsubscribe()
    }
  }, [])

  const signOut = async () => {
    try {
      // 상태 먼저 초기화
      setUser(null)
      setProfile(null)
      setIsAdmin(false)
      
      // Supabase 로그아웃
      const { error } = await supabase.auth.signOut()
      if (error) {
        console.error('로그아웃 오류:', error)
      }
      
      // 페이지 새로고침으로 완전히 로그아웃
      window.location.href = '/login'
    } catch (error) {
      console.error('로그아웃 오류:', error)
      // 오류가 있어도 상태는 초기화하고 리다이렉트
      setUser(null)
      setProfile(null)
      setIsAdmin(false)
      window.location.href = '/login'
    }
  }

  const updatePassword = async (newPassword: string) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    })
    if (error) throw error
  }

  const updateProfile = async (data: { phone?: string; name?: string; address?: string }) => {
    if (!user) throw new Error('로그인이 필요합니다.')

    // null이 아닌 값만 업데이트
    const updateData: any = {}
    if (data.phone !== undefined) updateData.phone = data.phone || null
    if (data.name !== undefined) updateData.name = data.name || null
    if (data.address !== undefined) updateData.address = data.address || null

    // 첫 번째 시도: 모든 필드 업데이트
    let { error } = await supabase
      .from('user_profiles')
      .update(updateData)
      .eq('id', user.id)

    // 컬럼이 없는 경우 해당 필드를 제외하고 재시도
    if (error && (error.message?.includes('column') || error.message?.includes('schema cache'))) {
      console.warn('컬럼 오류 감지, 필드를 제외하고 재시도:', error.message)
      
      const retryData: any = {}
      if (data.phone !== undefined) retryData.phone = data.phone || null
      
      // name 컬럼 오류가 아니면 포함
      if (data.name !== undefined && !error.message?.includes('name')) {
        retryData.name = data.name || null
      }
      
      // address 컬럼 오류가 아니면 포함
      if (data.address !== undefined && !error.message?.includes('address')) {
        retryData.address = data.address || null
      }

      // 재시도
      const retryResult = await supabase
        .from('user_profiles')
        .update(retryData)
        .eq('id', user.id)

      if (retryResult.error) {
        console.error('프로필 업데이트 재시도 오류:', retryResult.error)
        throw new Error(
          `데이터베이스 스키마 오류입니다.\n\n` +
          `Supabase Dashboard → SQL Editor에서 다음 SQL을 실행하세요:\n\n` +
          `ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS name VARCHAR(100);\n` +
          `ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS address TEXT;\n\n` +
          `SQL 실행 후 브라우저를 새로고침하고 다시 시도해주세요.`
        )
      }
      
      // 재시도 성공 시 프로필 새로고침
      await fetchUserProfile(user.id)
      return
    }

    if (error) {
      console.error('프로필 업데이트 오류:', error)
      throw error
    }

    // 프로필 새로고침
    await fetchUserProfile(user.id)
  }

  const refreshProfile = async () => {
    if (user) {
      await fetchUserProfile(user.id)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        signOut,
        updatePassword,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

