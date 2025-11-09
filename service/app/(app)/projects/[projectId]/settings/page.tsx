/**
 * 프로젝트 설정 페이지 컴포넌트
 * 
 * 이 페이지는 프로젝트의 설정을 관리하는 페이지입니다.
 * 사용자는 프로젝트 이름을 수정하거나 프로젝트를 삭제할 수 있습니다.
 * 
 * 주요 기능:
 * - 프로젝트 이름 조회 및 표시
 * - 프로젝트 이름 수정
 * - 프로젝트 삭제
 * 
 * @component
 * @example
 * ```tsx
 * // Next.js App Router에서 자동으로 라우팅됩니다.
 * // 경로: /projects/[projectId]/settings
 * ```
 */
'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter, useParams, usePathname, useSearchParams } from 'next/navigation'
import { ChevronDown, Settings, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useAppGlobalContext } from '@/context/AppGlobalContext'
import { useAuth } from '@/hooks/auth/useAuth'
import { useProjectDetail } from '@/hooks/project/useProjectDetail'
import { useUpdateProject } from '@/hooks/project/useUpdateProject'
import { useDeleteProject } from '@/hooks/project/useDeleteProject'

export default function ProjectSettingsPage() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { projectId } = useParams<{ projectId: string }>()
  const { workspaceId } = useAppGlobalContext()
  const { user } = useAuth()
  const { data: project, isLoading: isLoadingProject } = useProjectDetail(projectId || '')
  const updateProjectMutation = useUpdateProject(workspaceId || '')
  const deleteProjectMutation = useDeleteProject(workspaceId || '')

  const sectionParam = searchParams?.get('section')
  type SettingsSection = 'general' | 'people'
  const [activeSection, setActiveSection] = useState<SettingsSection>(
    sectionParam === 'people' ? 'people' : 'general',
  )
  const [projectName, setProjectName] = useState('')
  const [memberEmail, setMemberEmail] = useState('')
  const [lastUpdatedName, setLastUpdatedName] = useState<string | null>(null)

  useEffect(() => {
    if (sectionParam === 'people' || sectionParam === 'general') {
      setActiveSection(sectionParam)
    }
  }, [sectionParam])

  useEffect(() => {
    setLastUpdatedName(null)
  }, [projectId])

  useEffect(() => {
    if (project) {
      if (lastUpdatedName && project.name !== lastUpdatedName) {
        return
      }
      setProjectName(project.name)
    }
  }, [project, lastUpdatedName])

  const handleSectionChange = (nextSection: SettingsSection) => {
    setActiveSection(nextSection)

    if (!pathname) return

    const params = new URLSearchParams(searchParams?.toString())
    params.set('section', nextSection)
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
  }

  /**
   * 프로젝트 이름 변경 핸들러
   * 
   * 사용자가 입력한 프로젝트 이름을 검증하고 서버에 업데이트 요청을 보냅니다.
   * 
   * 검증 규칙:
   * - 이름은 비어있을 수 없습니다.
   * - 이름은 1자 이상 100자 미만이어야 합니다.
   * 
   * @async
   * @throws {Error} 이름 변경 실패 시 에러를 throw합니다.
   */
  const handleChangeName = async () => {
    if (!projectId) return

    // 이름이 비어있는지 확인
    if (!projectName.trim()) {
      alert('프로젝트 이름을 입력해주세요.')
      return
    }

    // 이름 길이 검증 (1자 이상 100자 미만)
    if (projectName.length < 1 || projectName.length >= 100) {
      alert('프로젝트 이름은 1자 이상 100자 미만이어야 합니다.')
      return
    }

    try {
      // 프로젝트 이름 업데이트 mutation 실행
      // mutateAsync는 Promise를 반환하므로 await를 사용하여 완료를 기다립니다.
      const updatedProject = await updateProjectMutation.mutateAsync({
        id: projectId,
        name: projectName,
      })
      setProjectName(updatedProject.name)
      setLastUpdatedName(updatedProject.name)
    } catch (error) {
      // 에러 발생 시 콘솔에 로그를 출력하고 사용자에게 알림을 표시합니다.
      console.error('Failed to update project name:', error)
      alert('프로젝트 이름 변경에 실패했습니다.')
    }
  }

  /**
   * 프로젝트 삭제 핸들러
   * 
   * 사용자 확인 후 프로젝트를 삭제합니다.
   * 
   * @async
   * @throws {Error} 삭제 실패 시 에러를 throw합니다.
   */
  const handleDeleteProject = async () => {
    if (!projectId) return

    // 사용자 확인 다이얼로그 표시
    // 사용자가 취소를 선택하면 함수를 종료합니다.
    if (!confirm('프로젝트를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) {
      return
    }

    try {
      // 프로젝트 삭제 mutation 실행
      // mutateAsync는 Promise를 반환하므로 await를 사용하여 완료를 기다립니다.
      await deleteProjectMutation.mutateAsync(projectId)
      
      // 삭제 성공 시 프로젝트 목록으로 리다이렉트
      // 삭제된 프로젝트에 머물러 있을 수 없으므로 프로젝트 목록으로 이동합니다.
      router.push('/projects')
    } catch (error) {
      // 에러 발생 시 콘솔에 로그를 출력하고 사용자에게 알림을 표시합니다.
      console.error('Failed to delete project:', error)
      alert('프로젝트 삭제에 실패했습니다.')
    }
  }

  /**
   * 워크스페이스 이름에서 이니셜을 추출하는 함수
   * 
   * 워크스페이스 아바타에 표시할 이니셜을 생성합니다.
   * 이름의 첫 2자를 대문자로 변환하여 반환합니다.
   * 
   * @param name - 워크스페이스 이름
   * @returns 대문자로 변환된 2자 이니셜
   * 
   * @example
   * getWorkspaceInitials('My Workspace') // 'MY'
   * getWorkspaceInitials('Zenior') // 'ZE'
   */
  const getWorkspaceInitials = (name: string) => {
    return name.slice(0, 2).toUpperCase()
  }

  /**
   * 사용자 이름에서 이니셜을 추출하는 함수
   * 
   * 사용자 아바타에 표시할 이니셜을 생성합니다.
   * 사용자 이름이 있으면 이름의 첫 2자를, 없으면 이메일의 첫 2자를 사용합니다.
   * 둘 다 없으면 기본값 'CN'을 반환합니다.
   * 
   * @returns 대문자로 변환된 2자 이니셜 또는 기본값 'CN'
   * 
   * @example
   * getUserInitials() // 'JO' (user.name이 'John Doe'인 경우)
   * getUserInitials() // 'JO' (user.email이 'john@example.com'인 경우)
   * getUserInitials() // 'CN' (user 정보가 없는 경우)
   */
  const getUserInitials = () => {
    // 사용자 이름이 있으면 이름의 첫 2자를 사용
    if (user?.name) {
      return user.name.slice(0, 2).toUpperCase()
    }
    // 사용자 이름이 없으면 이메일의 첫 2자를 사용
    if (user?.email) {
      return user.email.slice(0, 2).toUpperCase()
    }
    // 둘 다 없으면 기본값 반환
    return 'CN'
  }

  const settingMenuItems = useMemo(
    () => [
      { id: 'general' as SettingsSection, label: '일반', icon: Settings },
      { id: 'people' as SettingsSection, label: '사람', icon: UserRound },
    ],
    [],
  )

  // 로딩 중일 때 표시할 UI
  // 프로젝트 데이터를 가져오는 동안 로딩 메시지를 표시합니다.
  if (isLoadingProject) {
    return (
      <div className="h-screen bg-white flex items-center justify-center">
        <div>로딩 중...</div>
      </div>
    )
  }

  // 프로젝트가 없을 때 표시할 UI
  // 프로젝트 ID가 잘못되었거나 삭제된 경우를 처리합니다.
  if (!project) {
    return (
      <div className="h-screen bg-white flex items-center justify-center">
        <div>프로젝트를 찾을 수 없습니다.</div>
      </div>
    )
  }

  // 메인 UI 렌더링
  return (
    <div className="h-screen bg-white flex flex-col">
      {/* 상단 헤더 영역 */}
      {/* 워크스페이스 정보와 사용자 아바타를 표시합니다. */}
      <header className="bg-white border-b border-black/10 flex items-center justify-between px-5 py-3.5">
        <div className="flex items-center gap-3.5">
          {/* 워크스페이스 아바타 */}
          {/* 워크스페이스 이름의 이니셜을 표시하는 원형 아바타 */}
          <div className="size-10 rounded-lg bg-[#eaeaea] flex items-center justify-center shrink-0">
            <span className="text-sm font-medium text-black tracking-[0.07px]">
              {getWorkspaceInitials(workspaceId || 'WS')}
            </span>
          </div>

          {/* 워크스페이스 이름 및 드롭다운 아이콘 */}
          {/* 워크스페이스 이름을 표시하고 드롭다운 아이콘을 통해 워크스페이스 선택 기능을 제공합니다. */}
          <div className="flex items-center gap-3">
            <span className="text-base font-normal text-black whitespace-nowrap">워크스페이스 이름</span>
            <ChevronDown className="size-6 text-black/50 shrink-0" />
          </div>

          {/* 프로젝트 선택 영역 */}
          {/* 현재 선택된 프로젝트를 표시하거나 프로젝트를 선택하라는 메시지를 표시합니다. */}
          <div className="flex items-center gap-3">
            <span className="text-base font-normal text-black/50 whitespace-nowrap">프로젝트를 선택해주세요</span>
            <ChevronDown className="size-6 text-black/50 shrink-0" />
          </div>
        </div>

        {/* 사용자 아바타 */}
        {/* 현재 로그인한 사용자의 이니셜을 표시하는 원형 아바타 */}
        <Avatar className="size-10 shrink-0">
          <AvatarFallback className="bg-[#f5f5f5] text-black text-sm font-medium">
            {getUserInitials()}
          </AvatarFallback>
        </Avatar>
      </header>

      {/* 메인 콘텐츠 영역 */}
      {/* 사이드바와 메인 콘텐츠를 나란히 배치합니다. */}
      <div className="flex flex-1 overflow-hidden">
        {/* 왼쪽 사이드바 */}
        <aside className="w-[124px] bg-[#f5f5f5] border-r border-black/10 flex flex-col items-center gap-4 py-6">
          <div className="size-6 rounded-full border border-black/10" aria-hidden />
          <nav className="flex flex-col gap-2 w-full px-3">
            {settingMenuItems.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                variant="ghost"
                onClick={() => handleSectionChange(id)}
                className={`flex h-[30px] w-full items-center gap-[7px] rounded-lg px-3 text-sm font-normal text-black justify-start ${
                  activeSection === id ? 'bg-[#eaeaea]' : 'bg-transparent hover:bg-[#eaeaea]'
                }`}
              >
                <Icon className="size-[18px]" strokeWidth={1.5} />
                <span>{label}</span>
              </Button>
            ))}
          </nav>
        </aside>

        {/* 메인 콘텐츠 영역 */}
        <main className="flex-1 overflow-auto">
          {/* 상단 탭 네비게이션 */}
          <div className="border-b border-black/10 flex items-center justify-center gap-2.5 px-4 py-2.5">
            {['프로젝트', '백로그', '스프린트', '회의록', '설정'].map((tabLabel) => {
              const isActive = tabLabel === '설정'
              return (
                <Button
                  key={tabLabel}
                  variant="ghost"
                  className={`rounded-lg px-2.5 py-2 text-sm font-normal ${
                    isActive ? 'bg-[#e3e3e3]' : 'bg-transparent'
                  } border border-black/10 h-auto`}
                >
                  <span className={`text-sm font-normal ${isActive ? 'text-black' : 'text-black'}`}>
                    {tabLabel}
                  </span>
                </Button>
              )
            })}
          </div>

          <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-16 px-12 py-14">
            {activeSection === 'general' ? (
              <section className="flex flex-col gap-10">
                <header className="flex flex-col gap-4">
                  <h1 className="text-[15px] font-normal text-black">프로젝트 설정</h1>
                  <div className="h-px w-full bg-black/10" />
                </header>

                <div className="flex flex-col gap-4">
                  <label className="text-sm font-normal text-black">이름</label>
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-4">
                    <Input
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      disabled={updateProjectMutation.isPending}
                      className="h-[30px] flex-1 rounded-lg border-0 bg-[#eaeaea] px-[10px] text-sm"
                      placeholder="프로젝트 이름"
                    />
                    <Button
                      onClick={handleChangeName}
                      disabled={updateProjectMutation.isPending || projectName === project.name}
                      className="h-[30px] shrink-0 rounded-lg bg-[#0c98e9] px-[10px] text-sm font-normal text-white hover:bg-[#0c98e9]/90 disabled:opacity-50"
                    >
                      {updateProjectMutation.isPending ? '변경 중...' : '변경'}
                    </Button>
                  </div>
                </div>

                <section className="flex flex-col gap-4">
                  <h2 className="text-base font-normal text-black">프로젝트 삭제</h2>
                  <div className="h-px w-full bg-black/10" />
                  <Button
                    onClick={handleDeleteProject}
                    disabled={deleteProjectMutation.isPending}
                    variant="outline"
                    className="h-[30px] w-[70px] rounded-lg border-red-500 px-[10px] text-sm font-normal text-red-500 hover:bg-red-50 disabled:opacity-50"
                  >
                    {deleteProjectMutation.isPending ? '삭제 중...' : '삭제'}
                  </Button>
                </section>
              </section>
            ) : (
              <section className="flex flex-col gap-10">
                <header className="flex flex-col gap-4">
                  <h1 className="text-[15px] font-normal text-black">프로젝트 멤버 추가</h1>
                  <div className="h-px w-full bg-black/10" />
                </header>

                <div className="flex flex-col gap-3">
                  <label className="text-sm font-normal text-black">이메일</label>
                  <Input
                    value={memberEmail}
                    onChange={(event) => setMemberEmail(event.target.value)}
                    className="h-[30px] rounded-lg border-0 bg-[#eaeaea] px-[10px] text-sm"
                    placeholder="이메일"
                  />
                  <p className="text-[10px] font-normal text-black/50">
                    추가할 사용자의 이메일을 입력해주세요.
                  </p>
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
