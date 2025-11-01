import { Doc, DocType } from "@/types/doc"
import { useQuery } from "@tanstack/react-query"

export const useDocs = (projectId: string) => {
  return useQuery<Doc[]>({
    queryKey: ['docs', projectId],
    queryFn: () => {
      return [
        {
          id: 1,
          title: 'Sprint Planning Meeting',
          status: 1,
          url: 'https://example.com/doc/1',
          type: DocType.MEETING_NOTE,
          participants: [1, 2],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 2,
          title: 'Daily Standup',
          status: 1,
          url: 'https://example.com/doc/2',
          type: DocType.STANDUP,
          participants: [1, 2, 3],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]
    }
  })
}