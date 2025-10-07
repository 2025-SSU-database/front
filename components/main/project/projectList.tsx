import { useAppGlobalContext } from "@/context/AppGlobalContext"

export const ProjectList = () => {

  const { projects, setSelectedProjectID } = useAppGlobalContext()

  return (
    <div className="border-r-1">
      {
        [...projects].map(([key, value]) => (
          <div key={key} onClick={() => setSelectedProjectID(key)}>
            {value.name}
          </div>
        ))
      }
    </div>
  )
}