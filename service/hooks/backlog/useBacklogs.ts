import { BacklogStatusType, BacklogSummary } from "@/types/backlog"
import { useQuery } from "@tanstack/react-query"

export const useBacklogs = (projectId: string) => {
  return useQuery<BacklogSummary[]>({
    queryKey: ['backlogs', projectId],
    queryFn: () => {
      return [
        {
          id: 1,
          title: 'test',
          status: BacklogStatusType.TODO,
          priority: 1,
          assignedUserId: 1,
          assignedSprintId: 1,
          updatedAt: new Date().toISOString(),
        },
        {
          id: 2,
          title: 'test2',
          status: BacklogStatusType.TODO,
          priority: 2,
          assignedUserId: 2,
          assignedSprintId: 2,
          updatedAt: new Date().toISOString(),
        },
      ]
    },
  })
}