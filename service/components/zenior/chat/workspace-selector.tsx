import { useState, useEffect } from "react";
import { Check, Loader2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { getUserWorkspaces } from "@/lib/api/workspace/client";
import { WorkspaceProfile } from "@/types/workspace";

interface WorkspaceSelectorProps {
  onSelect: (workspaceId: string) => Promise<void> | void;
}

export function WorkspaceSelector({ onSelect }: WorkspaceSelectorProps) {
  const [workspaces, setWorkspaces] = useState<WorkspaceProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const data = await getUserWorkspaces();
        setWorkspaces(data);
      } catch (error) {
        console.error("Failed to fetch workspaces", error);
      } finally {
        setLoading(false);
      }
    };
    fetchWorkspaces();
  }, []);

  const handleSubmit = async () => {
    if (!selectedId) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSelect(selectedId);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-200 flex items-center gap-2">
          <Building2 className="h-4 w-4" />
          Select Workspace
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-2">
        {loading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {workspaces.length === 0 ? (
              <p className="text-sm text-muted-foreground p-2">No workspaces found.</p>
            ) : (
              workspaces.map((ws) => (
                <div
                  key={ws.id}
                  onClick={() => setSelectedId(ws.id)}
                  className={`
                    flex items-center justify-between p-3 rounded-md cursor-pointer border transition-colors
                    ${selectedId === ws.id
                      ? "bg-blue-100 border-blue-300 dark:bg-blue-900/50 dark:border-blue-700"
                      : "bg-background/50 border-transparent hover:bg-background/80 hover:border-blue-200"}
                  `}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-200 flex items-center justify-center text-xs font-bold text-blue-700">
                      {ws.name.substring(0, 1).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium">{ws.name}</span>
                  </div>
                  {selectedId === ws.id && <Check className="h-4 w-4 text-blue-600" />}
                </div>
              ))
            )}
          </div>
        )}
        {error && (
          <p className="mt-2 text-xs text-red-500">
            {error}
          </p>
        )}
      </CardContent>
      <CardFooter className="flex justify-end pt-2">
        <Button
          size="sm"
          onClick={handleSubmit}
          disabled={!selectedId || submitting || loading}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Select"}
        </Button>
      </CardFooter>
    </Card>
  );
}
