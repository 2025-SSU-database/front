'use client'

import { useState } from 'react'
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
import { Textarea } from '@/components/ui/textarea'
import { useCreateSprint } from '@/hooks/sprint/useCreateSprint'

interface CreateSprintDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  workspaceId: string
  projectId: string
}

export function CreateSprintDialog({ open, onOpenChange, workspaceId, projectId }: CreateSprintDialogProps) {
  const [sprintName, setSprintName] = useState('')
  const [sprintNumber, setSprintNumber] = useState<number>(1)
  const [goal, setGoal] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const createSprint = useCreateSprint(workspaceId, projectId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!sprintName.trim() || !startDate || !endDate) {
      return
    }

    setIsSubmitting(true)
    try {
      await createSprint.mutateAsync({
        name: sprintName.trim(),
        sprintNumber: sprintNumber,
        goal: goal.trim() || '',
        startDate: startDate,
        endDate: endDate,
      })
      
      // 성공 시 다이얼로그 닫기 및 폼 초기화
      setSprintName('')
      setSprintNumber(1)
      setGoal('')
      setStartDate('')
      setEndDate('')
      onOpenChange(false)
    } catch (error) {
      console.error('Failed to create sprint:', error)
      // 에러는 toast로 표시됨
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setSprintName('')
      setSprintNumber(1)
      setGoal('')
      setStartDate('')
      setEndDate('')
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] bg-white">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>스프린트 생성</DialogTitle>
            <DialogDescription>
              새로운 스프린트를 생성하여 백로그를 관리하세요.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="sprint-name">스프린트 이름 *</Label>
              <Input
                id="sprint-name"
                placeholder="예: Sprint 1"
                value={sprintName}
                onChange={(e) => setSprintName(e.target.value)}
                disabled={isSubmitting}
                required
                autoFocus
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="sprint-number">스프린트 번호 *</Label>
              <Input
                id="sprint-number"
                type="number"
                min="1"
                value={sprintNumber}
                onChange={(e) => setSprintNumber(Number.parseInt(e.target.value) || 1)}
                disabled={isSubmitting}
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="sprint-goal">목표</Label>
              <Textarea
                id="sprint-goal"
                placeholder="스프린트 목표를 입력하세요 (선택사항)"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                disabled={isSubmitting}
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="start-date">시작일 *</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="end-date">종료일 *</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  disabled={isSubmitting}
                  required
                />
              </div>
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
              disabled={!sprintName.trim() || !startDate || !endDate || isSubmitting}
            >
              {isSubmitting ? '생성 중...' : '생성'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

