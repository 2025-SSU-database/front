'use client'

import { Item, ItemContent } from "@/components/ui/item"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useBacklogs } from "@/hooks/backlog/useBacklogs"
import { BacklogSummary } from "@/types/backlog"
import { useParams } from "next/navigation"
import { useState } from "react"


const BacklogItem = ({ backlog }: { backlog: BacklogSummary }) => {
  return (
    <Item asChild>
      <ItemContent>
        {backlog.title}
      </ItemContent>
    </Item>
  )
}
const Page = () => {
  const [selectedBacklogId, setSelectedBacklogId] = useState<number | null>(null)

  const { projectId } = useParams<{projectId: string}>()
  
  if(!projectId) return <div> select project </div>

  const { data: backlogs } = useBacklogs(projectId)

  if(!backlogs || backlogs.length === 0) return <div> 처리할 백로그가 없어요 </div>

  const handleBacklogClick = (backlogId: number) => {
    setSelectedBacklogId(backlogId)
  } 

  return (
    <div className="w-full flex justify-center">
      <div className="w-full max-w-[1200px]">
        <ScrollArea>
          { backlogs.length > 0 && (
            <div>
              { backlogs.map((backlog) => (
                <BacklogItem  key={backlog.id} backlog={backlog} />
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    </div>
  )
}

export default Page