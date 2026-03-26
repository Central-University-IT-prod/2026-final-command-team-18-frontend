import { CheckCircle2, LoaderCircle, MinusCircle, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { MlPipelineStage, MlStatusViewModel } from "@/utils/ml-status";

type MlStatusBannerProps = {
  className?: string;
  isLoading?: boolean;
  status: MlStatusViewModel | null;
  title: string;
};

function getStageToneClass(state: MlPipelineStage["state"]) {
  switch (state) {
    case "success":
      return {
        badge:
          "border-emerald-500/20 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
        icon: "text-emerald-600 dark:text-emerald-400",
      };
    case "queued":
    case "in_progress":
      return {
        badge: "border-primary/20 bg-primary/15 text-foreground",
        icon: "text-primary",
      };
    case "failed":
    case "cancelled":
      return {
        badge: "border-destructive/30 bg-destructive/10 text-destructive",
        icon: "text-destructive",
      };
    case "idle":
      return {
        badge: "border-border bg-background text-muted-foreground",
        icon: "text-muted-foreground",
      };
    default:
      return {
        badge: "border-border bg-background text-muted-foreground",
        icon: "text-muted-foreground",
      };
  }
}

function StagePill({ name, stage }: { name: string; stage: MlPipelineStage }) {
  const tone = getStageToneClass(stage.state);
  const isLoading =
    stage.state === "in_progress" || stage.state === "queued";
  const isSuccess = stage.state === "success";
  const isIdle = stage.state === "idle";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          aria-label={`${name}: ${stage.label}`}
          className="inline-flex items-center gap-2"
          role="button"
          tabIndex={0}
        >
          <Badge
            className={cn("rounded-full px-3 py-1 text-xs font-semibold", tone.badge)}
            variant="outline"
          >
            {name}
          </Badge>
          {isSuccess ? (
            <CheckCircle2 className={cn("size-4", tone.icon)} />
          ) : isIdle ? (
            <MinusCircle className={cn("size-4", tone.icon)} />
          ) : isLoading ? (
            <LoaderCircle className={cn("size-4 animate-spin", tone.icon)} />
          ) : (
            <XCircle className={cn("size-4", tone.icon)} />
          )}
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-64 rounded-xl px-3 py-2 text-xs leading-5">
        <div className="space-y-1">
          <p>{stage.label}</p>
          {stage.detail ? (
            <p className="text-background/80">{stage.detail}</p>
          ) : null}
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

export function MlStatusBanner({
  className,
  isLoading = false,
  status,
  title,
}: MlStatusBannerProps) {
  if (isLoading) {
    return (
      <div className={cn("flex flex-wrap items-center gap-2", className)}>
        <span className="sr-only">{title}</span>
        <div className="flex items-center gap-2">
          <span className="h-6 w-20 rounded-full bg-muted animate-pulse" />
          <span className="h-4 w-4 rounded-full bg-muted animate-pulse" />
        </div>
        <div className="flex items-center gap-2">
          <span className="h-6 w-24 rounded-full bg-muted animate-pulse" />
          <span className="h-4 w-4 rounded-full bg-muted animate-pulse" />
        </div>
      </div>
    );
  }

  if (!status) {
    return null;
  }

  return (
    <TooltipProvider>
      <div className={cn("flex flex-wrap items-center gap-2", className)}>
        <span className="sr-only">{title}</span>
        <StagePill name="Сбор данных" stage={status.backend} />
        <StagePill name="Классафикация" stage={status.ml} />
      </div>
    </TooltipProvider>
  );
}
