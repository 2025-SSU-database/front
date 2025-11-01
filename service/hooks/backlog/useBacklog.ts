import { Backlog, BacklogStatusType } from "@/types/backlog"
import { useMutation, useQuery } from "@tanstack/react-query"

export const useBacklog = (backlogId: number) => {    
  
  return useQuery<Backlog>({
    queryKey: ['backlog', backlogId],
    queryFn: () => {
      return {
        id: backlogId,
        assignedSprintId: 1,
        assignedUserId: 1,
        createUserId: 1,
        title: 'test',
        priority: 1,
        status: BacklogStatusType.TODO,
        description: 'test',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    },
  })
}