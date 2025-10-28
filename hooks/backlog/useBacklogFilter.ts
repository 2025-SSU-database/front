import { useState, useMemo } from "react"
import { Backlog, BacklogStatus } from "@/types/backlog"

interface BacklogFilterOptions {
  status?: BacklogStatus
  assignedUserId?: number
  assignedSprintId?: number
  priority?: number
  searchQuery?: string
}

export const useBacklogFilter = (backlogs: Backlog[] = []) => {
  const [filters, setFilters] = useState<BacklogFilterOptions>({})

  // 필터링된 백로그 리스트
  const filteredBacklogs = useMemo(() => {
    return backlogs.filter((backlog) => {
      // 상태 필터
      if (filters.status && backlog.status !== filters.status) {
        return false
      }

      // 담당자 필터
      if (filters.assignedUserId && backlog.assignedUserId !== filters.assignedUserId) {
        return false
      }

      // 스프린트 필터
      if (filters.assignedSprintId !== undefined && backlog.assignedSprintId !== filters.assignedSprintId) {
        return false
      }

      // 우선순위 필터
      if (filters.priority && backlog.priority !== filters.priority) {
        return false
      }

      // 검색어 필터 (제목, 설명에서 검색)
      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase()
        const matchesTitle = backlog.title.toLowerCase().includes(query)
        const matchesDescription = backlog.description.toLowerCase().includes(query)
        if (!matchesTitle && !matchesDescription) {
          return false
        }
      }

      return true
    })
  }, [backlogs, filters])

  // 개별 필터 설정 함수들
  const setStatusFilter = (status?: BacklogStatus) => {
    setFilters((prev) => ({ ...prev, status }))
  }

  const setAssigneeFilter = (assignedUserId?: number) => {
    setFilters((prev) => ({ ...prev, assignedUserId }))
  }

  const setSprintFilter = (assignedSprintId?: number) => {
    setFilters((prev) => ({ ...prev, assignedSprintId }))
  }

  const setPriorityFilter = (priority?: number) => {
    setFilters((prev) => ({ ...prev, priority }))
  }

  const setSearchQuery = (searchQuery?: string) => {
    setFilters((prev) => ({ ...prev, searchQuery }))
  }

  // 모든 필터 초기화
  const clearFilters = () => {
    setFilters({})
  }

  // 활성화된 필터 개수
  const activeFilterCount = Object.values(filters).filter(
    (value) => value !== undefined && value !== ''
  ).length

  return {
    filters,
    filteredBacklogs,
    setStatusFilter,
    setAssigneeFilter,
    setSprintFilter,
    setPriorityFilter,
    setSearchQuery,
    clearFilters,
    activeFilterCount,
  }
}

