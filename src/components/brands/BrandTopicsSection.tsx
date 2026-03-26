import { memo, useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import type { ApiBrandTopic } from "@/types/brand-api.type";

import { BrandTopicCard, type TopicDetailsState } from "./BrandTopicCard";

type TopicSortField = "date" | "score";
type TopicSortOrder = "asc" | "desc";

type BrandTopicsSectionProps = {
  isLoadingTopics: boolean;
  mlError?: string;
  onRestartMl?: () => void | Promise<void>;
  isRestartingMl?: boolean;
  restartError?: string;
  onTopicToggle: (topicId: number, open: boolean) => void | Promise<void>;
  openTopics: Record<number, boolean>;
  topicDetails: Record<number, TopicDetailsState>;
  topics: ApiBrandTopic[];
  topicsError: string;
};

function getTimestamp(value: string) {
  const timestamp = new Date(value).getTime();
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export const BrandTopicsSection = memo(
  ({
    isLoadingTopics,
    mlError,
    onRestartMl,
    isRestartingMl = false,
    restartError,
    onTopicToggle,
    openTopics,
    topicDetails,
    topics,
    topicsError,
  }: BrandTopicsSectionProps) => {
    const [sortField, setSortField] = useState<TopicSortField>("date");
    const [sortOrder, setSortOrder] = useState<TopicSortOrder>("desc");

    const sortedTopics = useMemo(() => {
      const multiplier = sortOrder === "asc" ? 1 : -1;

      return [...topics].sort((topic1, topic2) => {
        if (sortField === "score") {
          return (topic1.score - topic2.score) * multiplier;
        }

        return (
          (getTimestamp(topic1.last_message_at) -
            getTimestamp(topic2.last_message_at)) *
          multiplier
        );
      });
    }, [sortField, sortOrder, topics]);

    return (
      <div className="mx-auto mt-10 flex w-full max-w-4xl flex-col gap-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-foreground">Инфоповоды</h2>
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-muted-foreground/40" />
                Низкая уверенность модели
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-destructive" />
                Отрицательный
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-primary/50" />
                Нейтральный
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="size-2.5 rounded-full bg-emerald-500" />
                Положительный
              </span>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="w-full rounded-full sm:w-auto" variant="outline">
                <ArrowUpDown className="size-4" />
                Сортировка
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2">
              <DropdownMenuLabel>Сортировать по</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                onValueChange={(value) => setSortField(value as TopicSortField)}
                value={sortField}
              >
                <DropdownMenuRadioItem value="date">
                  Дата
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="score">
                  Оценка
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>

              <DropdownMenuSeparator />

              <DropdownMenuLabel>Порядок</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                onValueChange={(value) => setSortOrder(value as TopicSortOrder)}
                value={sortOrder}
              >
                <DropdownMenuRadioItem value="desc">
                  {sortField === "date" ? "Сначала новые" : "Сначала выше"}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="asc">
                  {sortField === "date" ? "Сначала старые" : "Сначала ниже"}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {isLoadingTopics ? (
          <Card className="rounded-[2rem] border-border bg-card/70 py-0 shadow-none">
            <CardContent className="text-muted-foreground flex min-h-36 flex-col items-center justify-center gap-3 py-8 text-center text-sm">
              <Spinner className="size-5" />
              <span>Загрузка тем...</span>
            </CardContent>
          </Card>
        ) : null}

        {sortedTopics.length
          ? sortedTopics.map((topic) => (
              <BrandTopicCard
                key={topic.id}
                detailsState={topicDetails[topic.id]}
                isOpen={openTopics[topic.id] ?? false}
                onToggle={(open) => {
                  void onTopicToggle(topic.id, open);
                }}
                topic={topic}
              />
            ))
          : null}

        {!isLoadingTopics && mlError ? (
          <Card className="rounded-[2rem] border-destructive/20 bg-destructive/10 py-0 shadow-none">
            <CardContent className="text-destructive flex min-h-36 flex-col items-center justify-center gap-3 py-8 text-center text-sm">
              <div>{mlError}</div>
              {onRestartMl ? (
                <Button
                  className="rounded-full"
                  disabled={isRestartingMl}
                  onClick={() => {
                    void onRestartMl();
                  }}
                  type="button"
                  variant="outline"
                >
                  {isRestartingMl ? <Spinner className="size-4" /> : null}
                  Перезапустить
                </Button>
              ) : null}
              {restartError ? (
                <div className="text-destructive/90 text-xs">{restartError}</div>
              ) : null}
            </CardContent>
          </Card>
        ) : null}

        {!isLoadingTopics && !mlError && topicsError ? (
          <Card className="rounded-[2rem] border-destructive/20 bg-destructive/10 py-0 shadow-none">
            <CardContent className="text-destructive flex min-h-36 items-center justify-center py-8 text-center text-sm">
              {topicsError}
            </CardContent>
          </Card>
        ) : null}

        {!isLoadingTopics && !mlError && !topicsError && topics.length === 0 ? (
          <Card className="rounded-[2rem] border-border bg-card/70 py-0 shadow-none">
            <CardContent className="text-muted-foreground flex min-h-36 items-center justify-center py-8 text-center text-sm">
              Для этого бренда инфоповоды не найдены.
            </CardContent>
          </Card>
        ) : null}
      </div>
    );
  },
);

BrandTopicsSection.displayName = "BrandTopicsSection";
