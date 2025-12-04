'use client'

import { useWorkspaceProfile } from "@/hooks/workspace/useWorkspaceProfile"

const Page = () => {
  const { data: workspaces } = useWorkspaceProfile()

  if (!workspaces) return <div>workspace loading</div>

  if (workspaces.length === 0) return <div>no workspaces</div>

  return (
    <div>
      <h1>Workspace</h1>
      {workspaces.map((workspace) => (
        <div key={workspace.id}>{workspace.name}</div>
      ))}
    </div>
  )
}

export default Page 