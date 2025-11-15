'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCreateWorkspace } from '@/hooks/workspace/useCreateWorkspace'
import { useAppGlobalContext } from '@/context/AppGlobalContext'

interface CreateWorkspaceSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateWorkspaceSheet({ open, onOpenChange }: CreateWorkspaceSheetProps) {
  const router = useRouter()
  const [workspaceName, setWorkspaceName] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const createWorkspace = useCreateWorkspace()
  const { setSelectedWorkspaceID } = useAppGlobalContext()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!workspaceName.trim()) {
      return
    }

    setIsSubmitting(true)
    try {
      const newWorkspace = await createWorkspace.mutateAsync({
        name: workspaceName.trim(),
      })
      
      // 성공 시 시트 닫기 및 워크스페이스로 이동
      setWorkspaceName('')
      setSelectedWorkspaceID(newWorkspace.id)
      onOpenChange(false)
      
      // 새로 생성된 워크스페이스로 이동
      if (newWorkspace) {
        router.push(`/workspace/${newWorkspace.id}`)
      }
    } catch (error) {
      console.error('Failed to create workspace:', error)
      // TODO: 에러 메시지 표시
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setWorkspaceName('')
      onOpenChange(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="right" className="bg-white">
        <form onSubmit={handleSubmit}>
          <SheetHeader>
            <SheetTitle>워크스페이스 생성</SheetTitle>
            <SheetDescription>
              새로운 워크스페이스를 생성하여 프로젝트를 관리하세요.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-4 py-6">
            <div className="flex flex-col gap-2">
              <Label htmlFor="workspace-name">워크스페이스 이름</Label>
              <Input
                id="workspace-name"
                placeholder="예: 내 워크스페이스"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                disabled={isSubmitting}
                required
                autoFocus
              />
            </div>
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
            >
              취소
            </Button>
            <Button
              type="submit"
              disabled={!workspaceName.trim() || isSubmitting}
            >
              {isSubmitting ? '생성 중...' : '생성'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

