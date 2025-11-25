import { useState } from "react";
import { Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ToolCall {
  name: string;
  args: any;
  id: string;
}

interface ToolApprovalProps {
  toolCalls: ToolCall[];
  onApprove: () => void;
  onReject: (reason: string) => void;
}

export function ToolApproval({ toolCalls, onApprove, onReject }: ToolApprovalProps) {
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const handleApprove = async () => {
    setIsApproving(true);
    try {
      await onApprove();
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    setIsRejecting(true);
    try {
      // For now, we just reject without a specific reason input, but we could add one.
      await onReject("User rejected the tool call.");
    } finally {
      setIsRejecting(false);
    }
  };

  return (
    <Card className="w-full max-w-md border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-amber-800 dark:text-amber-200 flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Approval Required
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            The assistant wants to execute the following actions:
          </p>
          <div className="space-y-2">
            {toolCalls.map((tc) => (
              <div key={tc.id} className="bg-background/50 rounded-md p-3 text-sm border">
                <div className="flex items-center justify-between mb-1">
                  <Badge variant="outline" className="font-mono text-xs">
                    {tc.name}
                  </Badge>
                </div>
                <pre className="text-xs text-muted-foreground overflow-x-auto p-1">
                  {JSON.stringify(tc.args, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end gap-2 pt-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleReject}
          disabled={isApproving || isRejecting}
          className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/50"
        >
          {isRejecting ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4 mr-1" />}
          Reject
        </Button>
        <Button
          size="sm"
          onClick={handleApprove}
          disabled={isApproving || isRejecting}
          className="bg-amber-600 hover:bg-amber-700 text-white"
        >
          {isApproving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />}
          Approve
        </Button>
      </CardFooter>
    </Card>
  );
}
