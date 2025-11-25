/**
 * 워크스페이스 설정 페이지 컴포넌트
 * 
 * 이 페이지는 워크스페이스의 설정을 관리하는 페이지입니다.
 * 사용자는 워크스페이스 이름을 수정하거나 워크스페이스를 삭제할 수 있습니다.
 * 
 * 주요 기능:
 * - 워크스페이스 이름 조회 및 표시
 * - 워크스페이스 이름 수정
 * - 워크스페이스 삭제
 * 
 * @component
 * @example
 * ```tsx
 * // Next.js App Router에서 자동으로 라우팅됩니다.
 * // 경로: /workspaces/settings
 * ```
 */
'use client'

import { useEffect, useMemo, useState } from 'react'
import { Settings, UserRound, Home } from 'lucide-react'
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppGlobalContext } from '@/context/AppGlobalContext'
import { useAuth } from '@/hooks/auth/useAuth'
import { useWorkspaceProfile } from '@/hooks/workspace/useWorkspaceProfile'
import { useUpdateWorkspaceProfile } from '@/hooks/workspace/useUpdateWorkspaceProfile'
import { useSendInvitation } from '@/hooks/invitation'
import { useWorkspaceMembers } from '@/hooks/workspace/useWorkspaceMembers'
import { useRemoveWorkspaceMember } from '@/hooks/workspace/useRemoveWorkspaceMember'
import { WorkspaceMember } from '@/types/workspace'
import { Trash2 } from 'lucide-react'

type WorkspaceSettingsSection = 'general' | 'people'

export default function WorkspaceSettingsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const params = useParams<{ workspaceId?: string }>()

  const { workspaceId } = useAppGlobalContext()

  const { user } = useAuth()

  const sectionParam = searchParams?.get('section')
  const [activeSection, setActiveSection] = useState<WorkspaceSettingsSection>(
    sectionParam === 'people' ? 'people' : 'general',
  )

  const { data: workspace, isLoading } = useWorkspaceProfile()
  const updateWorkspaceMutation = useUpdateWorkspaceProfile(workspaceId)
  const sendInvitationMutation = useSendInvitation()
  const { data: members, isLoading: isMembersLoading } = useWorkspaceMembers(workspaceId)
  const removeMemberMutation = useRemoveWorkspaceMember(workspaceId || '')

  const [workspaceName, setWorkspaceName] = useState('')
  const [pendingField, setPendingField] = useState<WorkspaceSettingsSection | null>(null)
  const [memberEmail, setMemberEmail] = useState('')

  useEffect(() => {
    if (sectionParam === 'people' || sectionParam === 'general') {
      setActiveSection(sectionParam)
    }
  }, [sectionParam])

  useEffect(() => {
    if (workspace) {
      setWorkspaceName(workspace.find(workspace => workspace.id === workspaceId)?.name ?? '')
    }
  }, [workspace])

  const handleSectionChange = (section: WorkspaceSettingsSection) => {
    if (!pathname) return
    setActiveSection(section)
    const params = new URLSearchParams(searchParams?.toString())
    params.set('section', section)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  const handleHomeClick = () => {
    router.push(`/workspace/${workspaceId}`)
  }

  const handleUpdateName = async () => {
    if (!workspace) return
    const trimmedName = workspaceName.trim()
    if (!trimmedName) {
      alert('워크스페이스 이름을 입력해주세요.')
      return
    }
    if (trimmedName.length < 2 || trimmedName.length >= 100) {
      alert('워크스페이스 이름은 2자 이상 100자 미만이어야 합니다.')
      return
    }

    try {
      setPendingField('general')
      await updateWorkspaceMutation.mutateAsync({ name: trimmedName })
      setWorkspaceName(trimmedName)
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message)
      } else {
        alert('워크스페이스 이름 변경에 실패했습니다.')
      }
    } finally {
      setPendingField(null)
    }
  }

  const handleSendInvitation = async () => {
    if (!workspaceId) return
    
    const trimmedEmail = memberEmail.trim()
    if (!trimmedEmail) {
      alert('이메일을 입력해주세요.')
      return
    }

    // 간단한 이메일 형식 검증
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmedEmail)) {
      alert('올바른 이메일 형식이 아닙니다.')
      return
    }

    try {
      setPendingField('people')
      await sendInvitationMutation.mutateAsync({
        email: trimmedEmail,
        workspaceId: workspaceId,
      })
      setMemberEmail('') // 성공 시 이메일 입력 필드 초기화
    } catch (error) {
      // 에러는 mutation의 onError에서 toast로 처리됨
    } finally {
      setPendingField(null)
    }
  }

  const workspaceInitials = useMemo(() => {
    if (workspace?.find(workspace => workspace.id === workspaceId)?.name) {
      return workspace.find(workspace => workspace.id === workspaceId)?.name.slice(0, 2).toUpperCase()
    }
    return 'WS'
  }, [workspace, workspaceId])

  const userInitials = useMemo(() => {
    if (user?.name) return user.name.slice(0, 2).toUpperCase()
    if (user?.email) return user.email.slice(0, 2).toUpperCase()
    return 'ME'
  }, [user])

  // 현재 사용자의 워크스페이스 역할 확인
  const currentUserRole = useMemo(() => {
    return workspace?.find(w => w.id === workspaceId)?.role
  }, [workspace, workspaceId])

  // 멤버 삭제 권한 확인 (OWNER 또는 ADMIN만 가능)
  const canRemoveMember = currentUserRole === 'OWNER' || currentUserRole === 'ADMIN'

  const handleRemoveMember = async (member: WorkspaceMember) => {
    if (!confirm(`${member.user.name}님을 워크스페이스에서 제거하시겠습니까?`)) {
      return
    }

    try {
      await removeMemberMutation.mutateAsync(member.memberId)
    } catch (error) {
      // 에러는 mutation의 onError에서 toast로 처리됨
    }
  }

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'OWNER':
        return '소유자'
      case 'ADMIN':
        return '관리자'
      case 'MEMBER':
        return '멤버'
      default:
        return role
    }
  }

  const getMemberInitials = (member: WorkspaceMember) => {
    if (member.user.name) {
      return member.user.name.slice(0, 2).toUpperCase()
    }
    if (member.user.email) {
      return member.user.email.slice(0, 2).toUpperCase()
    }
    return 'U'
  }

  if (isLoading || !workspace) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <span className="text-sm text-black/80">로딩 중...</span>
      </div>
    )
  }

  const isUpdatingName = pendingField === 'general' && updateWorkspaceMutation.isPending
  const isSendingInvitation = pendingField === 'people' && sendInvitationMutation.isPending

  return (
    <div className="flex h-screen flex-col bg-white">
      <div className="flex flex-1 overflow-hidden">
        <aside className="flex w-[124px] flex-col items-center gap-4 border-r border-black/10 bg-[#f5f5f5] py-6">
          <div className="size-6 rounded-full border border-black/10" aria-hidden />
          <nav className="flex w-full flex-col gap-2 px-3">
            <Button
              variant="ghost"
              onClick={() => handleSectionChange('general')}
              className={`flex h-[30px] w-full items-center gap-[7px] rounded-lg px-3 text-sm font-normal text-black justify-start ${
                activeSection === 'general' ? 'bg-[#eaeaea]' : 'bg-transparent hover:bg-[#eaeaea]'
              }`}
            >
              <Settings className="size-[18px]" strokeWidth={1.5} />
              <span>일반</span>
            </Button>
            <Button
              variant="ghost"
              onClick={() => handleSectionChange('people')}
              className={`flex h-[30px] w-full items-center gap-[7px] rounded-lg px-3 text-sm font-normal text-black justify-start ${
                activeSection === 'people' ? 'bg-[#eaeaea]' : 'bg-transparent hover:bg-[#eaeaea]'
              }`}
            >
              <UserRound className="size-[18px]" strokeWidth={1.5} />
              <span>사람</span>
            </Button>
          </nav>
        </aside>

        <main className="flex-1 overflow-auto">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-16 px-12 py-14">
            {activeSection === 'general' ? (
              <section className="flex flex-col gap-10">
                <header className="flex flex-col gap-4">
                  <h1 className="text-[15px] font-normal text-black">워크스페이스 설정</h1>
                  <div className="h-px w-full bg-black/10" />
                </header>

                <div className="flex flex-col gap-4">
                  <label className="text-sm font-normal text-black">이름</label>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                    <div className="flex-1">
                      <Input
                        value={workspaceName}
                        onChange={(event) => setWorkspaceName(event.target.value)}
                        disabled={updateWorkspaceMutation.isPending}
                        className="h-[30px] rounded-lg border-0 bg-[#eaeaea] px-[10px] text-sm"
                        placeholder="워크스페이스 이름"
                      />
                      <p className="mt-3 text-[10px] text-black/50">조직이나 회사의 이름을 사용할 수 있습니다.</p>
                    </div>
                    <Button
                      onClick={handleUpdateName}
                      disabled={
                        updateWorkspaceMutation.isPending ||
                        workspaceName.trim() === '' ||
                        workspaceName.trim() === (workspace.find(workspace => workspace.id === workspaceId)?.name ?? '')
                      }
                      className="h-[30px] shrink-0 rounded-lg bg-[#0c98e9] px-[10px] text-sm font-normal text-white hover:bg-[#0c98e9]/90 disabled:opacity-50"
                    >
                      {isUpdatingName ? '변경 중...' : '변경'}
                    </Button>
                  </div>
                </div>

                <section className="flex flex-col gap-4">
                  <h2 className="text-base font-normal text-black">워크스페이스 삭제</h2>
                  <div className="h-px w-full bg-black/10" />
                  <Button
                    type="button"
                    disabled
                    variant="outline"
                    className="h-[30px] w-[70px] rounded-lg border-red-500 px-[10px] text-sm font-normal text-red-500 opacity-50"
                    onClick={() => alert('워크스페이스 삭제 기능은 추후 제공될 예정입니다.')}
                  >
                    삭제
                  </Button>
                </section>
              </section>
            ) : (
              <section className="flex flex-col gap-10">
                <header className="flex flex-col gap-4">
                  <h1 className="text-[15px] font-normal text-black">워크스페이스 멤버</h1>
                  <div className="h-px w-full bg-black/10" />
                </header>

                {/* 멤버 목록 */}
                <div className="flex flex-col gap-4">
                  <h2 className="text-sm font-normal text-black">멤버 목록</h2>
                  {isMembersLoading ? (
                    <div className="text-sm text-black/50">로딩 중...</div>
                  ) : members && members.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      {members.map((member) => (
                        <div
                          key={member.memberId}
                          className="flex items-center justify-between rounded-lg border border-black/10 bg-white px-4 py-3"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eaeaea] text-xs font-medium text-black">
                              {getMemberInitials(member)}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-normal text-black">
                                {member.user.name || member.user.email}
                              </span>
                              <span className="text-[10px] text-black/50">{member.user.email}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-xs text-black/50">{getRoleLabel(member.role)}</span>
                            {canRemoveMember &&
                              member.role !== 'OWNER' &&
                              member.user.id !== user?.id && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleRemoveMember(member)}
                                  disabled={removeMemberMutation.isPending}
                                  className="h-6 w-6 p-0 text-red-500 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-sm text-black/50">멤버가 없습니다.</div>
                  )}
                </div>

                {/* 멤버 추가 */}
                {canRemoveMember && (
                  <div className="flex flex-col gap-3">
                    <h2 className="text-sm font-normal text-black">멤버 추가</h2>
                    <label className="text-sm font-normal text-black">이메일</label>
                    <Input
                      value={memberEmail}
                      onChange={(event) => setMemberEmail(event.target.value)}
                      disabled={isSendingInvitation}
                      className="h-[30px] rounded-lg border-0 bg-[#eaeaea] px-[10px] text-sm"
                      placeholder="이메일"
                      type="email"
                    />
                    <p className="text-[10px] font-normal text-black/50">추가할 사용자의 이메일을 입력해주세요.</p>
                    <Button
                      type="button"
                      onClick={handleSendInvitation}
                      disabled={isSendingInvitation || !memberEmail.trim()}
                      className="h-[30px] w-[90px] rounded-lg bg-[#0c98e9] px-[10px] text-sm font-normal text-white hover:bg-[#0c98e9]/90 disabled:opacity-50"
                    >
                      {isSendingInvitation ? '전송 중...' : '추가하기'}
                    </Button>
                  </div>
                )}
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
