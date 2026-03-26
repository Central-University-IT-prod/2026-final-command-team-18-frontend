import { memo } from "react";
import {
  ChevronDown,
  ExternalLink,
  ShieldCheck,
  Clock3,
  Minus,
  Repeat2,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

import { MetaTooltip } from "@/components/brands/MetaTooltip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { ApiBrandTopic, ApiTopicMessage } from "@/types/brand-api.type";

const MAX_TOPIC_TITLE_LENGTH = 88;

const scoreTooltipText =
  "Чем выше оценка, тем более положительная тема инфоповода.";
const countTooltipText =
  "Количество сообщений, которые попали в этото инфоповод за текущий период.";
const publishedTooltipText =
  "Дата и время публикации сообщения в исходном источнике.";
const sourceTooltipText =
  "Источник, из которого сообщение было получено системой.";
const topicDateTooltipText = "Дата и время последнего сообщения в теме.";
const confidenceTooltipText = "Уверенность модели в релевантности инфоповода.";

function getDisplayTopicTitle(name: string): string {
  if (!name) return "";
  if (name.length <= MAX_TOPIC_TITLE_LENGTH) return name;

  const sliced = name.slice(0, MAX_TOPIC_TITLE_LENGTH);
  const lastSpaceIndex = sliced.lastIndexOf(" ");
  const base =
    lastSpaceIndex > 5 ? sliced.slice(0, lastSpaceIndex).trimEnd() : sliced;

  return `${base}…`;
}

function formatPublishedAt(value?: string) {
  if (!value) return "Дата неизвестна";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Дата неизвестна";

  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getScoreMeta(score: number) {
  if (score < 40) {
    return {
      icon: ArrowDown,
      tone: "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-400",
      softTone: "border-red-500/15 bg-red-500/[0.05]",
    };
  }

  if (score > 70) {
    return {
      icon: ArrowUp,
      tone: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      softTone: "border-emerald-500/15 bg-emerald-500/[0.05]",
    };
  }

  return {
    icon: Minus,
    tone: "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    softTone: "border-border bg-primary/15",
  };
}

export type TopicDetailsState = {
  error: string;
  isLoading: boolean;
  loaded: boolean;
  messages: ApiTopicMessage[];
};

type BrandTopicCardProps = {
  detailsState?: TopicDetailsState;
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  topic: ApiBrandTopic;
};

function CompactMetric({
  icon: Icon,
  value,
  tooltip,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: string | number;
  tooltip: string;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-xl border bg-background/80 px-3 text-sm font-semibold shadow-sm backdrop-blur-sm",
            "tabular-nums transition-colors",
            className,
          )}
        >
          <Icon className="size-4 shrink-0" />
          <span>{value}</span>
        </div>
      </TooltipTrigger>
      <TooltipContent className="max-w-64 rounded-xl px-3 py-2 text-xs leading-5">
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

export const BrandTopicCard = memo(
  ({ detailsState, isOpen, onToggle, topic }: BrandTopicCardProps) => {
    const confidenceValue =
      typeof topic.confidence === "number"
        ? Math.round(topic.confidence * 100)
        : null;

    const isLowConfidence =
      typeof confidenceValue === "number" && confidenceValue < 25;

    const scoreMeta = getScoreMeta(topic.score);
    const ScoreIcon = scoreMeta.icon;

    const cardToneClass = isLowConfidence
      ? "border-border bg-card"
      : scoreMeta.softTone;

    const sortedMessages = [...(detailsState?.messages ?? [])].sort((a, b) =>
      a.published_at > b.published_at ? -1 : 1,
    );

    return (
      <TooltipProvider>
        <Collapsible open={isOpen} onOpenChange={onToggle}>
          <Card
            className={cn(
              "overflow-hidden rounded-3xl border shadow-sm transition-all duration-200 hover:shadow-md",
              cardToneClass,
            )}
          >
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className="w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <CardContent className="px-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Badge
                              variant="outline"
                              className="h-7 rounded-full px-2.5 text-xs font-medium"
                            >
                              <Clock3 className="mr-1 size-3.5" />
                              {formatPublishedAt(topic.last_message_at)}
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-64 rounded-xl px-3 py-2 text-xs leading-5">
                            {topicDateTooltipText}
                          </TooltipContent>
                        </Tooltip>
                      </div>

                      <CardTitle
                        className="line-clamp-3 text-base font-semibold leading-6 tracking-tight text-foreground sm:line-clamp-2 sm:text-lg"
                        title={topic.name}
                      >
                        {isOpen ? topic.name : getDisplayTopicTitle(topic.name)}
                      </CardTitle>
                    </div>

                    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
                      <CompactMetric
                        icon={ScoreIcon}
                        value={topic.score}
                        tooltip={scoreTooltipText}
                        className={cn(!isLowConfidence && scoreMeta.tone)}
                      />

                      <CompactMetric
                        icon={Repeat2}
                        value={topic.message_count}
                        tooltip={countTooltipText}
                      />

                      {confidenceValue !== null ? (
                        <CompactMetric
                          icon={ShieldCheck}
                          value={`${confidenceValue}%`}
                          tooltip={confidenceTooltipText}
                          className={
                            isLowConfidence
                              ? "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400"
                              : undefined
                          }
                        />
                      ) : null}

                      <div
                        className={cn(
                          "inline-flex size-9 items-center justify-center rounded-full border bg-background/80 shadow-sm transition-transform duration-200",
                          isOpen ? "rotate-180" : "",
                        )}
                      >
                        <ChevronDown className="size-4 text-muted-foreground" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </button>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <div className="border-t bg-background/60">
                <CardContent className="space-y-3 p-4 sm:p-5">
                  {detailsState?.isLoading ? (
                    <div className="rounded-2xl border border-dashed bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
                      Загружаем данные темы...
                    </div>
                  ) : null}

                  {!detailsState?.isLoading && detailsState?.error ? (
                    <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-5 text-sm text-destructive">
                      {detailsState.error}
                    </div>
                  ) : null}

                  {!detailsState?.isLoading &&
                  !detailsState?.error &&
                  detailsState?.loaded &&
                  sortedMessages.length === 0 ? (
                    <div className="rounded-2xl border border-dashed bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
                      Для этой темы сообщения не найдены.
                    </div>
                  ) : null}

                  {!detailsState?.isLoading &&
                  !detailsState?.error &&
                  sortedMessages.length ? (
                    <div className="space-y-2.5">
                      {sortedMessages.map((message) => (
                        <article
                          key={message.id}
                          className="rounded-2xl border bg-card p-3.5 shadow-sm transition-shadow hover:shadow-md sm:p-4"
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 flex-1">
                              <h3 className="mb-1 line-clamp-2 text-sm font-semibold leading-5 text-foreground sm:text-base">
                                {message.title}
                              </h3>

                              <p className="line-clamp-4 text-sm leading-6 text-muted-foreground">
                                {message.body}
                              </p>

                              <div className="mt-3 flex flex-wrap gap-2">
                                <MetaTooltip label={sourceTooltipText}>
                                  <Badge
                                    variant="secondary"
                                    className="h-7 rounded-full px-2.5 text-[11px] font-medium"
                                  >
                                    {message.source_key}
                                  </Badge>
                                </MetaTooltip>

                                <MetaTooltip label={publishedTooltipText}>
                                  <Badge
                                    variant="outline"
                                    className="h-7 rounded-full px-2.5 text-[11px] font-medium"
                                  >
                                    <Clock3 className="mr-1 size-3.5" />
                                    {formatPublishedAt(message.published_at)}
                                  </Badge>
                                </MetaTooltip>
                              </div>
                            </div>

                            <Button
                              asChild
                              size="sm"
                              className="rounded-full sm:ml-3"
                              variant="outline"
                            >
                              <a
                                href={message.url}
                                rel="noreferrer"
                                target="_blank"
                              >
                                <ExternalLink className="size-4" />
                              </a>
                            </Button>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : null}
                </CardContent>
              </div>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      </TooltipProvider>
    );
  },
);

BrandTopicCard.displayName = "BrandTopicCard";
