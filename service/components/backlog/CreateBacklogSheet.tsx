'use client'

import { useState } from 'react'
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
import { Textarea } from '@/components/ui/textarea'
import { useCreateBacklog } from '@/hooks/backlog/useCreateBacklog'

interface CreateBacklogSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceId: string
  projectId: string
}

export function CreateBacklogSheet({ open, onOpenChange, workspaceId, projectId }: CreateBacklogSheetProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<number>(1)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const createBacklog = useCreateBacklog(workspaceId, projectId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim()) {
      return
    }

    setIsSubmitting(true)
    try {
      await createBacklog.mutateAsync({
        title: title.trim(),
        description: description.trim() || '',
        priority: priority,
      })
      
      // 성공 시 시트 닫기 및 폼 초기화
      setTitle('')
      setDescription('')
      setPriority(1)
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to create backlog:', error)
      // TODO: 에러 메시지 표시
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setTitle('')
      setDescription('')
      setPriority(1)
      onOpenChange(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="right" className="bg-white">
        <form onSubmit={handleSubmit}>
          <SheetHeader>
            <SheetTitle>백로그 생성</SheetTitle>
            <SheetDescription>
              새로운 백로그를 생성하여 작업을 시작하세요.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-4 py-6">
            <div className="flex flex-col gap-2">
              <Label htmlFor="backlog-title">제목 *</Label>
              <Input
                id="backlog-title"
                placeholder="예: 사용자 인증 기능 구현"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isSubmitting}
                required
                autoFocus
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="backlog-description">설명</Label>
              <Textarea
                id="backlog-description"
                placeholder="백로그에 대한 설명을 입력하세요 (선택사항)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSubmitting}
                rows={5}
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="backlog-priority">우선순위 *</Label>
              <Input
                id="backlog-priority"
                type="number"
                min="1"
                max="10"
                value={priority}
                onChange={(e) => setPriority(Number.parseInt(e.target.value) || 1)}
                disabled={isSubmitting}
                required
              />
              <p className="text-sm text-gray-500">1(낮음) ~ 10(높음)</p>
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
              disabled={!title.trim() || isSubmitting}
            >
              {isSubmitting ? '생성 중...' : '생성'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

