import { getSprints } from "@/lib/api/sprint/client"
import { Sprint } from "@/types/sprint"
import { useQuery } from "@tanstack/react-query"

export const useSprints = (
  workspaceId: string,
  projectId: string
) => {
  return useQuery<Sprint[]>({
    queryKey: ['sprints', workspaceId, projectId],
    queryFn: () => getSprints(workspaceId, projectId),
  })
} 