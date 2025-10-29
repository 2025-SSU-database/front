import { useState, useMemo } from "react"
import { Backlog } from "@/types/backlog"

type SortField = 'priority' | 'createdAt' | 'updatedAt' | 'title' | 'status'
type SortOrder = 'asc' | 'desc'

interface SortConfig {
  field: SortField
  order: SortOrder
}

export const useBacklogSort = (backlogs: Backlog[] = []) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: 'priority',
    order: 'asc',
  })

  // 정렬된 백로그 리스트
  const sortedBacklogs = useMemo(() => {
    const sorted = [...backlogs].sort((a, b) => {
      const { field, order } = sortConfig
      let comparison = 0

      switch (field) {
        case 'priority':
          comparison = a.priority - b.priority
          break
        case 'createdAt':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
        case 'updatedAt':
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
          break
        case 'title':
          comparison = a.title.localeCompare(b.title)
          break
        case 'status':
          comparison = a.status.localeCompare(b.status)
          break
        default:
          comparison = 0
      }

      return order === 'asc' ? comparison : -comparison
    })

    return sorted
  }, [backlogs, sortConfig])

  // 정렬 필드 설정
  const setSortField = (field: SortField) => {
    setSortConfig((prev) => ({
      field,
      // 같은 필드를 다시 클릭하면 정렬 순서 토글
      order: prev.field === field && prev.order === 'asc' ? 'desc' : 'asc',
    }))
  }

  // 정렬 순서 토글
  const toggleSortOrder = () => {
    setSortConfig((prev) => ({
      ...prev,
      order: prev.order === 'asc' ? 'desc' : 'asc',
    }))
  }

  // 정렬 초기화
  const resetSort = () => {
    setSortConfig({
      field: 'priority',
      order: 'asc',
    })
  }

  return {
    sortedBacklogs,
    sortConfig,
    setSortField,
    toggleSortOrder,
    resetSort,
  }
}

