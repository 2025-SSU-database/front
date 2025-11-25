'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useCreateWorkspace } from '@/hooks/workspace/useCreateWorkspace'
import { useAppGlobalContext } from '@/context/AppGlobalContext'

interface CreateWorkspaceDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateWorkspaceDialog({ open, onOpenChange }: CreateWorkspaceDialogProps) {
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
      
      // 성공 시 다이얼로그 닫기 및 워크스페이스로 이동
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
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px] bg-white">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>워크스페이스 생성</DialogTitle>
            <DialogDescription>
              새로운 워크스페이스를 생성하여 프로젝트를 관리하세요.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="workspace-name" className="text-right">
                이름
              </Label>
              <Input
                id="workspace-name"
                placeholder="예: 내 워크스페이스"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                disabled={isSubmitting}
                required
                autoFocus
                className="col-span-3"
              />
            </div>
          </div>

          <DialogFooter>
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
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

