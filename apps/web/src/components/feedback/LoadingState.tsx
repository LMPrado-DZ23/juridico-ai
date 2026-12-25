import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingStateProps {
  className?: string;
  variant?: "page" | "section" | "inline";
  text?: string;
}

export function LoadingState({
  className,
  variant = "inline",
  text = "Carregando...",
}: LoadingStateProps) {
  if (variant === "page") {
    return (
      <div
        className={cn("flex min-h-[60vh] flex-col items-center justify-center gap-4", className)}
      >
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">{text}</p>
      </div>
    );
  }

  if (variant === "section") {
    return (
      <div
        className={cn(
          "flex min-h-[200px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8",
          className,
        )}
      >
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">{text}</p>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Loader2 className="h-4 w-4 animate-spin text-primary" />
      <span className="text-sm text-muted-foreground">{text}</span>
    </div>
  );
}
