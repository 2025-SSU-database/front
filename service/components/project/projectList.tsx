import { useAppGlobalContext } from "@/context/AppGlobalContext"
import { useRouter } from "next/navigation"

export const ProjectList = () => {

  const { projects } = useAppGlobalContext()

  const route = useRouter()

  return (
    <div className="border-r-1">
      {
        projects.map((value) => (
          <div key={value.id} onClick={() => route.push(`/projects/project/${value.id}`)}>
            {value.name}
          </div>
        ))
      }
    </div>
  )
}