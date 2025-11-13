import { getProjectBacklogs } from "@/lib/api/backlog/client"
import { BacklogStatusType, BacklogSummary } from "@/types/backlog"
import { useQuery } from "@tanstack/react-query"

export const useBacklogs = (
  workspaceId: string,
  projectId: string
) => {

  return useQuery<BacklogSummary[]>({
    queryKey: ['backlogs', projectId],
    queryFn: () => getProjectBacklogs(workspaceId, projectId),
  })
}