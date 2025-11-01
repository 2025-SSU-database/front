import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { useRouter } from "next/navigation"

export const ProjectList = () => {

  const { projects } = useAppGlobalContext()

  const route = useRouter()

  return (
    <div className="border-r-1">
      {
        [...projects].map(([key, value]) => (
          <div key={key} onClick={() => route.push(`/projects/project/${key}`)}>
            {value.name}
          </div>
        ))
      }
    </div>
  )
}