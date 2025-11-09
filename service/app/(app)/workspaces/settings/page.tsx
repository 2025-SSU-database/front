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
import { ChevronDown, Settings, UserRound } from 'lucide-react'
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAppGlobalContext } from '@/context/AppGlobalContext'
import { useAuth } from '@/hooks/auth/useAuth'
import { useWorkspaceProfile } from '@/hooks/workspace/useWorkspaceProfile'
import { useUpdateWorkspaceProfile } from '@/hooks/workspace/useUpdateWorkspaceProfile'

type WorkspaceSettingsSection = 'general' | 'people'

const workspaceTabs = [
  { label: '워크스페이스', value: 'workspace' },
  { label: '설정', value: 'settings', isActive: true },
]

export default function WorkspaceSettingsPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const params = useParams<{ workspaceId?: string }>()
  const { workspaceId: contextWorkspaceId } = useAppGlobalContext()
  const workspaceId = params?.workspaceId ?? contextWorkspaceId ?? ''
  const { user } = useAuth()

  const sectionParam = searchParams?.get('section')
  const [activeSection, setActiveSection] = useState<WorkspaceSettingsSection>(
    sectionParam === 'people' ? 'people' : 'general',
  )

  const { data: workspace, isLoading } = useWorkspaceProfile(workspaceId)
  const updateWorkspaceMutation = useUpdateWorkspaceProfile(workspaceId)

  const [workspaceName, setWorkspaceName] = useState('')
  const [pendingField, setPendingField] = useState<WorkspaceSettingsSection | null>(null)

  useEffect(() => {
    if (sectionParam === 'people' || sectionParam === 'general') {
      setActiveSection(sectionParam)
    }
  }, [sectionParam])

  useEffect(() => {
    if (workspace) {
      setWorkspaceName(workspace.name)
    }
  }, [workspace])

  const handleSectionChange = (section: WorkspaceSettingsSection) => {
    if (!pathname) return
    setActiveSection(section)
    const params = new URLSearchParams(searchParams?.toString())
    params.set('section', section)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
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

  const workspaceInitials = useMemo(() => {
    if (workspace?.name) {
      return workspace.name.slice(0, 2).toUpperCase()
    }
    return 'WS'
  }, [workspace?.name])

  const userInitials = useMemo(() => {
    if (user?.name) return user.name.slice(0, 2).toUpperCase()
    if (user?.email) return user.email.slice(0, 2).toUpperCase()
    return 'ME'
  }, [user])

  if (isLoading || !workspace) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <span className="text-sm text-black/80">로딩 중...</span>
      </div>
    )
  }

  const isUpdatingName = pendingField === 'general' && updateWorkspaceMutation.isPending

  return (
    <div className="flex h-screen flex-col bg-white">
      <header className="flex items-center justify-between border-b border-black/10 px-5 py-3.5">
        <div className="flex items-center gap-3.5">
          <div className="flex size-10 items-center justify-center rounded-lg bg-[#eaeaea] text-sm font-medium tracking-[0.07px] text-black">
            {workspaceInitials}
          </div>
          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap text-base text-black">{workspace.name}</span>
            <ChevronDown className="size-6 shrink-0 text-black/50" />
          </div>
          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap text-base text-black/50">프로젝트를 선택해주세요</span>
            <ChevronDown className="size-6 shrink-0 text-black/50" />
          </div>
        </div>
        <Avatar className="size-10">
          <AvatarFallback className="bg-[#f5f5f5] text-sm font-medium text-black">{userInitials}</AvatarFallback>
        </Avatar>
      </header>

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
          <div className="border-b border-black/10 flex items-center justify-center gap-2.5 px-4 py-2.5">
            {workspaceTabs.map((tab) => (
              <Button
                key={tab.value}
                variant="ghost"
                className={`h-auto rounded-lg border border-black/10 px-2.5 py-2 text-sm font-normal ${
                  tab.isActive ? 'bg-[#e3e3e3]' : 'bg-transparent'
                }`}
              >
                <span className="text-sm font-normal text-black">{tab.label}</span>
              </Button>
            ))}
          </div>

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
                        workspaceName.trim() === workspace.name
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
                  <h1 className="text-[15px] font-normal text-black">워크스페이스 멤버 추가</h1>
                  <div className="h-px w-full bg-black/10" />
                </header>

                <div className="flex flex-col gap-3">
                  <label className="text-sm font-normal text-black">이메일</label>
                  <Input
                    disabled
                    className="h-[30px] rounded-lg border-0 bg-[#eaeaea] px-[10px] text-sm opacity-60"
                    placeholder="이메일"
                  />
                  <p className="text-[10px] font-normal text-black/50">추가할 사용자의 이메일을 입력해주세요.</p>
                  <Button
                    type="button"
                    disabled
                    className="h-[30px] w-[90px] rounded-lg bg-[#0c98e9] px-[10px] text-sm font-normal text-white opacity-60"
                  >
                    추가하기
                  </Button>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
