import type { ReactNode } from "react";
import { Info } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type MetaTooltipProps = {
  children: ReactNode;
  label: string;
};

export function MetaTooltip({ children, label }: MetaTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex cursor-help items-center gap-1 rounded-full border border-border/70 bg-muted/40 px-2.5 py-1">
          {children}
          <Info className="size-3.5 text-muted-foreground" />
        </span>
      </TooltipTrigger>
      <TooltipContent className="max-w-64 rounded-xl px-3 py-2 text-xs leading-5">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}
