import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

interface UserProfile {
  id: string
  email: string
  role: 'admin' | 'user'
  phone?: string
  created_at?: string
  updated_at?: string
}

interface EditingUser {
  id: string
  email: string
  role: 'admin' | 'user'
  phone?: string
}

export default function AdminUsers() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(true)
  const [editingUser, setEditingUser] = useState<EditingUser | null>(null)

  useEffect(() => {
    console.log('🔄 AdminUsers 컴포넌트 마운트 - fetchUsers 호출')
    // 컴포넌트 마운트 시 즉시 fetchUsers 호출
    const loadUsers = async () => {
      await fetchUsers()
    }
    loadUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      console.log('📋 사용자 조회 시작...')
      setLoading(true)
      
      // 직접 await 사용 (타임아웃 제거 - 에러 처리로 대체)
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .order('created_at', { ascending: false })

      console.log('📋 사용자 조회 결과:', { data, error })

      if (error) {
        console.error('❌ 사용자 조회 오류:', error)
        console.error('오류 코드:', error.code)
        console.error('오류 메시지:', error.message)
        console.error('오류 상세:', error.details)
        console.error('오류 힌트:', error.hint)
        
        // RLS 오류인 경우
        if (error.code === 'PGRST301' || error.message?.includes('permission') || error.message?.includes('RLS')) {
          alert('권한 오류: user_profiles 테이블에 접근할 수 없습니다.\n\nSupabase SQL Editor에서 다음 SQL을 실행하세요:\n\nALTER TABLE user_profiles DISABLE ROW LEVEL SECURITY;')
        } else {
          alert('사용자 조회 중 오류가 발생했습니다: ' + error.message)
        }
        
        setUsers([])
        setLoading(false)
        return
      }

      if (data) {
        console.log('✅ 사용자 조회 성공:', data.length, '명')
        setUsers(data as UserProfile[])
      } else {
        console.log('⚠️ 사용자 데이터가 없습니다')
        setUsers([])
      }
    } catch (error: any) {
      console.error('❌ 사용자 조회 오류 (catch):', error)
      console.error('오류 타입:', typeof error)
      console.error('오류 메시지:', error?.message)
      
      // 일반 오류
      alert('사용자 조회 중 오류가 발생했습니다: ' + (error?.message || '알 수 없는 오류'))
      
      // 에러가 발생해도 빈 배열로 설정하고 계속 진행
      setUsers([])
    } finally {
      console.log('🏁 사용자 조회 완료 - 로딩 해제')
      setLoading(false)
    }
  }

  const startEditing = (user: UserProfile) => {
    setEditingUser({
      id: user.id,
      email: user.email,
      role: user.role,
      phone: user.phone || '',
    })
  }

  const cancelEditing = () => {
    setEditingUser(null)
  }

  const saveUser = async () => {
    if (!editingUser) return

    try {
      const { error } = await supabase
        .from('user_profiles')
        .update({
          role: editingUser.role,
          phone: editingUser.phone || null,
        })
        .eq('id', editingUser.id)

      if (error) throw error

      alert('사용자 정보가 수정되었습니다.')
      setEditingUser(null)
      await fetchUsers()
    } catch (error) {
      console.error('사용자 수정 오류:', error)
      alert('사용자 수정 중 오류가 발생했습니다: ' + (error as any).message)
    }
  }

  const deleteUser = async (userId: string, userEmail: string) => {
    if (!confirm(`정말로 ${userEmail} 사용자를 삭제하시겠습니까?\n\n주의: user_profiles 레코드만 삭제되며, auth.users의 계정은 Supabase Dashboard에서 삭제해야 합니다.`)) {
      return
    }

    try {
      const { error } = await supabase
        .from('user_profiles')
        .delete()
        .eq('id', userId)

      if (error) throw error

      alert('사용자 프로필이 삭제되었습니다.\n\n참고: 실제 계정(auth.users)은 Supabase Dashboard에서 삭제해야 합니다.')
      await fetchUsers()
    } catch (error) {
      console.error('사용자 삭제 오류:', error)
      alert('사용자 삭제 중 오류가 발생했습니다: ' + (error as any).message)
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-600 mb-4">로딩 중...</p>
        <button
          onClick={() => {
            console.log('🔄 수동 새로고침 버튼 클릭 - 로딩 강제 해제')
            setLoading(false)
            setTimeout(() => fetchUsers(), 100)
          }}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          새로고침
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h2 className="text-3xl font-bold">회원 관리</h2>
      </div>

      {/* 사용자 목록 */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이메일</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">역할</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">전화번호</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">가입일</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">작업</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  {editingUser && editingUser.id === user.id ? (
                    <>
                      {/* 편집 모드 */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{user.email}</div>
                        <div className="text-xs text-gray-500">이메일은 변경할 수 없습니다</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <select
                          value={editingUser.role}
                          onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value as 'admin' | 'user' })}
                          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="user">일반 사용자</option>
                          <option value="admin">관리자</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <input
                          type="text"
                          value={editingUser.phone || ''}
                          onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                          placeholder="전화번호"
                          className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.created_at ? new Date(user.created_at).toLocaleString('ko-KR') : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <button
                            onClick={saveUser}
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          >
                            저장
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
                          >
                            취소
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      {/* 일반 모드 */}
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.role === 'admin' ? (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                            관리자
                          </span>
                        ) : (
                          <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                            일반
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.phone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {user.created_at ? new Date(user.created_at).toLocaleString('ko-KR') : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditing(user)}
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                          >
                            수정
                          </button>
                          <button
                            onClick={() => deleteUser(user.id, user.email)}
                            className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                            disabled={user.id === currentUser?.id}
                          >
                            삭제
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && (
          <div className="px-6 py-12 text-center text-gray-500">
            사용자가 없습니다.
          </div>
        )}
      </div>

      {/* 안내 메시지 */}
      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 mb-2">안내 사항</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>역할</strong>: 관리자 또는 일반 사용자로 변경할 수 있습니다.</li>
          <li>• <strong>전화번호</strong>: 사용자 전화번호를 수정할 수 있습니다.</li>
          <li>• <strong>삭제</strong>: user_profiles 레코드만 삭제됩니다. 실제 계정(auth.users) 삭제는 Supabase Dashboard에서 해야 합니다.</li>
          <li>• <strong>이메일</strong>: 이메일 변경은 Supabase Dashboard에서 해야 합니다.</li>
        </ul>
      </div>
    </div>
  )
}
