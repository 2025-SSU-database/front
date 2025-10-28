import { useMutation, useQueryClient } from "@tanstack/react-query"
import { BacklogUpdatePayload } from "@/types/backlog"

const udpateBacklogInfo = async (backlog: BacklogUpdatePayload): Promise<string> => {
  return 'success'
}
export const useUpdateBacklogInfo = (backlogId: number) => {
  const qeuryClient = useQueryClient()

  return useMutation<string, Error, BacklogUpdatePayload>({
    mutationFn: udpateBacklogInfo,
    onSuccess: () => {
      qeuryClient.invalidateQueries({ queryKey: ['backlog', backlogId] })
    },
    onError: (error) => {
      console.error(error)
    },
  })
}