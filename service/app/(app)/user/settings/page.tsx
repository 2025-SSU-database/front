'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, UserRound } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppGlobalContext } from '@/context/AppGlobalContext'
import { useAuth } from '@/hooks/auth/useAuth'
import { useCurrentUser } from '@/hooks/user/useCurrentUser'
import { useUpdateCurrentUser, type UpdateCurrentUserPayload } from '@/hooks/user/useUpdateCurrentUser'

type UserSettingsField = 'name' | 'email' | 'preferredLanguage' | 'avatar'

const UserSettingsPage = () => {
  const { workspaceId } = useAppGlobalContext()
  const { user: authUser } = useAuth()
  const { data: currentUser, isLoading } = useCurrentUser()
  const updateCurrentUserMutation = useUpdateCurrentUser()

  const [nameInput, setNameInput] = useState('')
  const [emailInput, setEmailInput] = useState('')
  const [preferredLanguageInput, setPreferredLanguageInput] = useState('')
  const [pendingField, setPendingField] = useState<UserSettingsField | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!currentUser) return

    setNameInput(currentUser.name)
    setEmailInput(currentUser.email)
    setPreferredLanguageInput(currentUser.preferredLanguage)
  }, [currentUser])

  const handleUpdateField = async (field: UserSettingsField) => {
    if (!currentUser) return

    const payload: UpdateCurrentUserPayload = { id: currentUser.id }

    if (field === 'name') {
      const trimmed = nameInput.trim()
      if (!trimmed) {
        alert('이름을 입력해주세요.')
        return
      }
      payload['name'] = trimmed
      setNameInput(trimmed)
    }

    if (field === 'email') {
      payload['email'] = emailInput.trim()
      setEmailInput(emailInput.trim())
    }

    if (field === 'preferredLanguage') {
      payload['preferredLanguage'] = preferredLanguageInput.trim()
      setPreferredLanguageInput(preferredLanguageInput.trim())
    }

    try {
      setPendingField(field)
      await updateCurrentUserMutation.mutateAsync(payload)
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message)
      } else {
        alert('정보 변경에 실패했습니다.')
      }
    } finally {
      setPendingField(null)
    }
  }

  const getWorkspaceInitials = (value: string) => value.slice(0, 2).toUpperCase()
  const handleAvatarUrlUpdate = async (avatarUrl: string) => {
    if (!currentUser) return

    const trimmedUrl = avatarUrl.trim()
    if (!trimmedUrl) {
      return
    }

    try {
      setPendingField('avatar')
      await updateCurrentUserMutation.mutateAsync({
        id: currentUser.id,
        avatarUrl: trimmedUrl,
      })
    } catch (error) {
      if (error instanceof Error) {
        alert(error.message)
      } else {
        alert('프로필 사진 변경에 실패했습니다.')
      }
    } finally {
      setPendingField(null)
    }
  }

  const handleAvatarFileChange: React.ChangeEventHandler<HTMLInputElement> = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async () => {
      const result = reader.result
      if (typeof result === 'string') {
        await handleAvatarUrlUpdate(result)
      }
    }
    reader.readAsDataURL(file)

    // reset to allow same file re-selection
    event.target.value = ''
  }

  const openAvatarFilePicker = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarUrlPrompt = async () => {
    const url = window.prompt('프로필 사진으로 사용할 이미지 URL을 입력해주세요.')
    if (url) {
      await handleAvatarUrlUpdate(url)
    }
  }


  const getAuthInitials = useMemo(() => {
    if (authUser?.name) {
      return authUser.name.slice(0, 2).toUpperCase()
    }
    if (authUser?.email) {
      return authUser.email.slice(0, 2).toUpperCase()
    }
    return 'ME'
  }, [authUser])

  if (isLoading || !currentUser) {
    return (
      <div className="flex h-screen items-center justify-center bg-white">
        <span className="text-sm text-black/80">로딩 중...</span>
      </div>
    )
  }

  const fieldButtonsDisabled = (field: UserSettingsField) => {
    if (pendingField && pendingField !== field) {
      return true
    }

    if (field === 'name') {
      return nameInput === currentUser.name
    }
    if (field === 'email') {
      return emailInput === currentUser.email
    }
    if (field === 'preferredLanguage') {
      return preferredLanguageInput === currentUser.preferredLanguage
    }
    return false
  }

  return (
    <div className="flex h-screen flex-col bg-white">
      <header className="flex items-center justify-between border-b border-black/10 px-5 py-3.5">
        <div className="flex items-center gap-3.5">
          <div className="flex size-10 items-center justify-center rounded-lg bg-[#eaeaea] text-sm font-medium tracking-[0.07px] text-black">
            {getWorkspaceInitials(workspaceId || 'WS')}
          </div>
          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap text-base text-black">워크스페이스 이름</span>
            <ChevronDown className="size-6 shrink-0 text-black/50" />
          </div>
          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap text-base text-black/50">프로젝트를 선택해주세요</span>
            <ChevronDown className="size-6 shrink-0 text-black/50" />
          </div>
        </div>
        <Avatar className="size-10">
          <AvatarFallback className="bg-[#f5f5f5] text-sm font-medium text-black">{getAuthInitials}</AvatarFallback>
        </Avatar>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="flex w-[124px] flex-col items-center gap-4 border-r border-black/10 bg-[#f5f5f5] py-6">
          <div className="size-6 rounded-full border border-black/10" aria-hidden />
          <nav className="w-full px-3">
            <Button
              variant="ghost"
              className="flex h-[30px] w-full items-center justify-start gap-[7px] rounded-lg bg-[#eaeaea] px-3 text-sm font-normal text-black"
            >
              <UserRound className="size-[18px]" strokeWidth={1.5} />
              <span>유저</span>
            </Button>
          </nav>
        </aside>

        <main className="flex-1 overflow-auto">
          <div className="flex w-full max-w-[1200px] flex-col gap-16 px-12 py-14">
            <section className="flex flex-col gap-10">
              <header className="flex flex-col gap-4">
                <h1 className="text-[15px] font-normal text-black">계정</h1>
                <div className="h-px w-full bg-black/10" />
              </header>

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
                  <Avatar className="size-[80px]">
                    {currentUser.avatarUrl ? (
                      <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} />
                    ) : (
                      <AvatarFallback className="bg-[#eaeaea] text-lg font-medium text-black">
                        {currentUser.name.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    )}
                  </Avatar>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-1 flex-col gap-3">
                      <div className="flex flex-col gap-2">
                        <label className="text-sm text-black">사용하고 싶은 이름</label>
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                          <Input
                            value={nameInput}
                            onChange={(event) => setNameInput(event.target.value)}
                            className="h-[30px] flex-1 rounded-lg border-0 bg-[#eaeaea] px-[10px] text-sm"
                            placeholder="유저 이름"
                          />
                          <Button
                            onClick={() => handleUpdateField('name')}
                            disabled={fieldButtonsDisabled('name')}
                            className="h-[30px] shrink-0 rounded-lg bg-[#0c98e9] px-[10px] text-sm font-normal text-white hover:bg-[#0c98e9]/90 disabled:opacity-50"
                          >
                            {pendingField === 'name' ? '변경 중...' : '변경'}
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-[#0c98e9]">
                        <button
                          type="button"
                          onClick={handleAvatarUrlPrompt}
                          className="text-left text-[#0c98e9] underline-offset-2 hover:underline"
                          disabled={pendingField === 'avatar'}
                        >
                          사진 추가
                        </button>
                        <span className="text-black">혹은</span>
                        <button
                          type="button"
                          onClick={openAvatarFilePicker}
                          className="text-left text-[#0c98e9] underline-offset-2 hover:underline"
                          disabled={pendingField === 'avatar'}
                        >
                          변경
                        </button>
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleAvatarFileChange}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="flex flex-col gap-10">
              <header className="flex flex-col gap-4">
                <h2 className="text-[15px] font-normal text-black">계정 보안</h2>
                <div className="h-px w-full bg-black/10" />
              </header>

              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                  <div className="flex-1">
                    <label className="mb-2 block text-sm text-black">이메일</label>
                    <Input
                      value={emailInput}
                      onChange={(event) => setEmailInput(event.target.value)}
                      className="h-[30px] rounded-lg border-0 bg-[#eaeaea] px-[10px] text-sm"
                      placeholder="이메일"
                    />
                  </div>
                  <Button
                    onClick={() => handleUpdateField('email')}
                    disabled={fieldButtonsDisabled('email')}
                    className="h-[30px] shrink-0 rounded-lg bg-[#0c98e9] px-[10px] text-sm font-normal text-white hover:bg-[#0c98e9]/90 disabled:opacity-50"
                  >
                    {pendingField === 'email' ? '변경 중...' : '변경'}
                  </Button>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
                  <div className="flex-1">
                    <label className="mb-2 block text-sm text-black">선호하는 언어</label>
                    <Input
                      value={preferredLanguageInput}
                      onChange={(event) => setPreferredLanguageInput(event.target.value)}
                      className="h-[30px] rounded-lg border-0 bg-[#eaeaea] px-[10px] text-sm"
                      placeholder="선호하는 언어"
                    />
                  </div>
                  <Button
                    onClick={() => handleUpdateField('preferredLanguage')}
                    disabled={fieldButtonsDisabled('preferredLanguage')}
                    className="h-[30px] shrink-0 rounded-lg bg-[#0c98e9] px-[10px] text-sm font-normal text-white hover:bg-[#0c98e9]/90 disabled:opacity-50"
                  >
                    {pendingField === 'preferredLanguage' ? '변경 중...' : '변경'}
                  </Button>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  )
}

export default UserSettingsPage

