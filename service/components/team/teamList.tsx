import { Team } from "@/types/team"

interface TeamListProps {
  teams: Team[]
}

export const TeamList = ({ teams }: TeamListProps) => {
  return (
    <div className="border-r-1">
      { 
        teams.map(t => (
          <div key={t.id}>{t.name}</div>
        )) 
      }
    </div>
  )
}