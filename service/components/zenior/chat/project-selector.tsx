import { useState, useEffect } from "react";
import { Check, Loader2, FolderKanban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjects } from "@/lib/api/project/client";
import { Project } from "@/types/project";

interface ProjectSelectorProps {
  workspaceId: string;
  onSelect: (projectId: string) => void;
}

export function ProjectSelector({ workspaceId, onSelect }: ProjectSelectorProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      if (!workspaceId) return;
      try {
        const data = await getProjects(workspaceId);
        setProjects(data);
      } catch (error) {
        console.error("Failed to fetch projects", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [workspaceId]);

  const handleSubmit = async () => {
    if (!selectedId) return;
    setSubmitting(true);
    try {
      await onSelect(selectedId.toString());
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-purple-200 bg-purple-50 dark:bg-purple-950/30 dark:border-purple-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-purple-800 dark:text-purple-200 flex items-center gap-2">
          <FolderKanban className="h-4 w-4" />
          Select Project
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-2">
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {projects.length === 0 ? (
              <p className="text-sm text-muted-foreground p-2">No projects found in this workspace.</p>
            ) : (
              projects.map((project) => (
                <div
                  key={project.id}
                  onClick={() => setSelectedId(project.id)}
                  className={`
                    flex items-center justify-between p-3 rounded-md cursor-pointer border transition-colors
                    ${selectedId === project.id
                      ? "bg-purple-100 border-purple-300 dark:bg-purple-900/50 dark:border-purple-700"
                      : "bg-background/50 border-transparent hover:bg-background/80 hover:border-purple-200"}
                  `}
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">{project.name}</span>
                  </div>
                  {selectedId === project.id && <Check className="h-4 w-4 text-purple-600" />}
                </div>
              ))
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end pt-2">
        <Button
          size="sm"
          onClick={handleSubmit}
          disabled={!selectedId || submitting || loading}
          className="bg-purple-600 hover:bg-purple-700 text-white"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Select"}
        </Button>
      </CardFooter>
    </Card>
  );
}
