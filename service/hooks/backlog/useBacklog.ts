import { getBacklog } from "@/lib/api/backlog/client"
import { Backlog } from "@/types/backlog"
import { useMutation, useQuery } from "@tanstack/react-query"

export const useBacklog = (
  workspaceId: string, 
  projectId: string, 
  backlogId: string
) => {    
  
  return useQuery<Backlog>({
    queryKey: ['backlog', backlogId],
    queryFn: () => getBacklog(workspaceId, projectId, backlogId),
  })
}