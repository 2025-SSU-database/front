'use client'

import { useState, useMemo } from "react"
import { useProjects } from "@/hooks/project/useProject"
import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { useRouter, useParams } from "next/navigation"
import { Home, Settings, Search, MoreVertical } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Project } from "@/types/project"

const formatDateRange = (startDate: string, endDate: string) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return `${year}.${month}.${day}`
  }
  return `${formatDate(startDate)}~${formatDate(endDate)}`
}

type SortOption = 'name' | 'date'

const Page = () => {
  const { workspaceId } = useAppGlobalContext()
  const { projects } = useProjects(workspaceId)
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [sortBy, setSortBy] = useState<SortOption>("name")

  const handleSelectProject = (projectId: number) => {
    router.push(`/workspace/${workspaceId}/project/${projectId}`)
  }

  const filteredAndSortedProjects = useMemo(() => {
    if (!projects.data) return []

    let filtered = projects.data

    // 검색 필터링
    if (searchQuery.trim()) {
      filtered = filtered.filter((project) =>
        project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // 정렬
    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name, 'ko')
      } else {
        // 날짜 기준 정렬 (시작일 기준)
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime()
      }
    })

    return sorted
  }, [projects.data, searchQuery, sortBy])

  if (!projects.data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-muted-foreground">프로젝트를 불러오는 중...</div>
      </div>
    )
  }

  return (
    <div className="h-full flex flex-col p-6">
      {/* 검색 및 정렬 */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1 max-w-[810px]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-500" />
          <Input
            type="text"
            placeholder="프로젝트 검색"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-[60px] pl-11 pr-4 rounded-[10px] border border-[#e3e3e3] text-lg"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-neutral-500">정렬 기준</span>
          <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
            <SelectTrigger className="h-[34px] w-[62px] rounded-[10px] border border-[#e3e3e3]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">이름</SelectItem>
              <SelectItem value="date">날짜</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* 프로젝트 카드 그리드 */}
      {filteredAndSortedProjects.length === 0 ? (
        <div className="flex items-center justify-center h-full">
          <div className="text-muted-foreground">
            {searchQuery ? "검색 결과가 없습니다." : "프로젝트가 없습니다."}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 max-w-[810px]">
          {filteredAndSortedProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onSelect={handleSelectProject}
              workspaceId={workspaceId}
            />
          ))}
        </div>
      )}
    </div>
  )
}

interface ProjectCardProps {
  project: Project
  onSelect: (projectId: number) => void
  workspaceId: string
}

const ProjectCard = ({ project, onSelect }: ProjectCardProps) => {
  const handleMenuAction = (action: string) => {
    if (action === 'edit') {
      // TODO: 프로젝트 수정 기능
    } else if (action === 'delete') {
      // TODO: 프로젝트 삭제 기능
    }
  }

  return (
    <div
      className="bg-white border border-[#e3e3e3] rounded-[10px] h-[142px] p-4 relative cursor-pointer hover:shadow-md transition-shadow"
      onClick={() => onSelect(project.id)}
    >
      <div className="flex items-start justify-between mb-2">
        <h3 className="text-[15px] font-normal text-black line-clamp-1 flex-1">
          {project.name}
        </h3>
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
            <Button
              variant="ghost"
              size="sm"
              className="h-5 w-5 p-0 hover:bg-transparent"
            >
              <MoreVertical className="h-5 w-5 text-neutral-500" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem onClick={() => handleMenuAction('edit')}>
              수정
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleMenuAction('delete')}
              className="text-destructive"
            >
              삭제
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <p className="text-[14px] text-neutral-500 line-clamp-2 mb-4">
        {project.description || "설명이 없습니다."}
      </p>
      <div className="text-[12px] text-neutral-500">
        {formatDateRange(project.startDate, project.endDate)}
      </div>
    </div>
  )
}

export default Page