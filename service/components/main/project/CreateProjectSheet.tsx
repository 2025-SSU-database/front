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
import { Textarea } from '@/components/ui/textarea'
import { useCreateProject } from '@/hooks/project/useCreateProject'
import { useAppGlobalContext } from '@/context/AppGlobalContext'

interface CreateProjectSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateProjectSheet({ open, onOpenChange }: CreateProjectSheetProps) {
  const router = useRouter()
  const { selectedWorkspaceID } = useAppGlobalContext()
  const [projectName, setProjectName] = useState('')
  const [description, setDescription] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const createProject = useCreateProject()

  const { setSelectedProjectID } = useAppGlobalContext()

  // selectedWorkspaceID가 없으면 프로젝트 생성 불가
  if (!selectedWorkspaceID) {
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!projectName.trim() || !startDate || !endDate) {
      return
    }

    // 날짜 유효성 검사
    const start = new Date(startDate)
    const end = new Date(endDate)
    
    if (start > end) {
      alert('시작일은 종료일보다 이전이어야 합니다.')
      return
    }

    if (!selectedWorkspaceID) {
      return
    }

    setIsSubmitting(true)
    try {
      const newProject = await createProject.mutateAsync({
        name: projectName.trim(),
        description: description.trim() || undefined,
        startDate: startDate,
        endDate: endDate,
      })
      
      // 성공 시 시트 닫기 및 프로젝트로 이동
      setProjectName('')
      setDescription('')
      setStartDate('')
      setEndDate('')
      onOpenChange(false)
      
      // 새로 생성된 프로젝트로 이동
      if (newProject && selectedWorkspaceID) {
        setSelectedProjectID(newProject.id)
        router.push(`/workspace/${selectedWorkspaceID}/project/${newProject.id}`)
      }
    } catch (error) {
      console.error('Failed to create project:', error)
      // TODO: 에러 메시지 표시
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    if (!isSubmitting) {
      setProjectName('')
      setDescription('')
      setStartDate('')
      setEndDate('')
      onOpenChange(false)
    }
  }

  // 오늘 날짜를 기본값으로 설정 (YYYY-MM-DD 형식)
  const today = new Date().toISOString().split('T')[0]
  const defaultEndDate = new Date()
  defaultEndDate.setMonth(defaultEndDate.getMonth() + 3) // 3개월 후
  const defaultEndDateStr = defaultEndDate.toISOString().split('T')[0]

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent side="right" className="bg-white">
        <form onSubmit={handleSubmit}>
          <SheetHeader>
            <SheetTitle>프로젝트 생성</SheetTitle>
            <SheetDescription>
              새로운 프로젝트를 생성하여 작업을 시작하세요.
            </SheetDescription>
          </SheetHeader>

          <div className="flex flex-col gap-4 py-6">
            <div className="flex flex-col gap-2">
              <Label htmlFor="project-name">프로젝트 이름 *</Label>
              <Input
                id="project-name"
                placeholder="예: 새 프로젝트"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                disabled={isSubmitting}
                required
                autoFocus
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="project-description">설명</Label>
              <Textarea
                id="project-description"
                placeholder="프로젝트에 대한 설명을 입력하세요 (선택사항)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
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
                  min={today}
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
                  min={startDate || today}
                />
              </div>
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
              disabled={!projectName.trim() || !startDate || !endDate || isSubmitting}
            >
              {isSubmitting ? '생성 중...' : '생성'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}

