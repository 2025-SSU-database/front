import { useMutation } from "@tanstack/react-query"
import { Task } from "@/types/task"
import { dummyTasks } from "@/lib/dummy/dummy-tasks"

export const useTask = () => {

  const getTeamTasksMutation = useMutation({
    mutationFn: async (teamIDs: string[]) => {
      // API 호출 대신 dummy data에서 필터링
      const filteredTasks = dummyTasks.filter(task =>
        teamIDs.includes(task.teamID)
      )
      return filteredTasks
    }
  })

  return {
    getTeamTasksMutation
  }
}