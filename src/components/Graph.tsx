import { memo, useEffect, useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Bar, BarChart, Brush, CartesianGrid, XAxis, YAxis } from "recharts";

import { Button } from "@/components/ui/button";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ApiBrandGraphPoint } from "@/types/brand-api.type";

export type GraphRangeKey = "1w" | "30m" | "1h" | "12h" | "24h";

export type GraphSlice = {
  from: string;
  to: string;
};

type GraphProps = {
  data: ApiBrandGraphPoint[];
  error?: string;
  isLoading?: boolean;
  onRangeChange: (value: GraphRangeKey) => void;
  onSliceChange: (slice: GraphSlice | null) => void;
  selectedRange: GraphRangeKey;
};

type ChartPoint = {
  average: number;
  label: string;
  timestamp: number;
};

const RANGE_LABELS: Record<GraphRangeKey, string> = {
  "1w": "Последняя неделя",
  "30m": "Последние 30 минут",
  "1h": "Последний час",
  "12h": "Последние 12 часов",
  "24h": "Последние сутки",
};

const chartConfig = {
  average: {
    color: "var(--color-primary)",
    label: "Количество:",
  },
} satisfies ChartConfig;

const axisDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  month: "short",
});

const tooltipDateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function clampRange(startIndex: number, endIndex: number, maxIndex: number) {
  const normalizedStart = Math.min(maxIndex, Math.max(startIndex, 0));
  const normalizedEnd = Math.min(maxIndex, Math.max(endIndex, normalizedStart));

  return {
    endIndex: normalizedEnd,
    startIndex: normalizedStart,
  };
}


export const Graph = memo(function Graph({
  data,
  error = "",
  isLoading = false,
  onRangeChange,
  onSliceChange,
  selectedRange,
}: GraphProps) {
  const chartData: ChartPoint[] = useMemo(
    () =>
      [...data]
        .sort((a, b) => a.timestamp - b.timestamp)
        .map((point) => ({
          average: Number(point.message_count.toFixed(2)),
          label: axisDateFormatter.format(new Date(point.timestamp * 1000)),
          timestamp: point.timestamp,
        })),
    [data],
  );

  const [selectedIndices, setSelectedIndices] = useState({
    endIndex: Math.max(chartData.length - 1, 0),
    startIndex: 0,
  });

  useEffect(() => {
    setSelectedIndices({
      endIndex: Math.max(chartData.length - 1, 0),
      startIndex: 0,
    });
  }, [chartData.length, chartData[0]?.timestamp, chartData.at(-1)?.timestamp]);

  const maxIndex = Math.max(chartData.length - 1, 0);
  const { endIndex, startIndex } = clampRange(
    selectedIndices.startIndex,
    selectedIndices.endIndex,
    maxIndex,
  );

  const visibleData = chartData.slice(startIndex, endIndex + 1);
  const visibleFromTimestamp = visibleData[0]?.timestamp;
  const visibleToTimestamp = visibleData[visibleData.length - 1]?.timestamp;

  useEffect(() => {
    if (
      typeof visibleFromTimestamp !== "number" ||
      typeof visibleToTimestamp !== "number"
    ) {
      onSliceChange(null);
      return;
    }

    onSliceChange({
      from: new Date(visibleFromTimestamp * 1000).toISOString(),
      to: new Date(visibleToTimestamp * 1000).toISOString(),
    });
  }, [onSliceChange, visibleFromTimestamp, visibleToTimestamp]);

  const maxScore = visibleData.length
    ? Math.max(...visibleData.map((item) => item.average))
    : 0;
  const domainMax = Math.max(5, Math.ceil(maxScore * 1.1));
  const mainBarSize = Math.max(
    12,
    Math.min(42, Math.floor(520 / Math.max(visibleData.length, 1))),
  );

  return (
    <Card className="overflow-hidden rounded-[2rem] border-border bg-card shadow-none">
      <CardHeader className="gap-4 pb-2">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <CardTitle>Диаграмма количества сообщений</CardTitle>
            <CardDescription>
              Выберите период сверху и при необходимости сузьте его на
              мини-графике снизу.
            </CardDescription>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="justify-between gap-2"
                type="button"
                variant="outline"
              >
                {RANGE_LABELS[selectedRange]}
                <ChevronDown className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuRadioGroup
                onValueChange={(value) => onRangeChange(value as GraphRangeKey)}
                value={selectedRange}
              >
                <DropdownMenuRadioItem value="30m">
                  {RANGE_LABELS["30m"]}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="1h">
                  {RANGE_LABELS["1h"]}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="12h">
                  {RANGE_LABELS["12h"]}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="24h">
                  {RANGE_LABELS["24h"]}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="1w">
                  {RANGE_LABELS["1w"]}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="text-muted-foreground flex min-h-[260px] items-center justify-center text-sm sm:min-h-[360px]">
            Загрузка диаграммы...
          </div>
        ) : error ? (
          <div className="text-destructive flex min-h-[260px] items-center justify-center text-sm sm:min-h-[360px]">
            {error}
          </div>
        ) : chartData.length === 0 ? (
          <div className="text-muted-foreground flex min-h-[260px] items-center justify-center text-sm sm:min-h-[360px]">
            Для выбранного периода пока нет данных.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="overflow-hidden rounded-[1.75rem] border border-primary/20 p-4">
              <ChartContainer
                className="aspect-auto w-full"
                config={chartConfig}
                style={{ height: 170 }}
              >
                <BarChart
                  accessibilityLayer
                  barCategoryGap={16}
                  data={visibleData}
                  margin={{ left: 8, right: 8, top: 12 }}
                >
                  <defs>
                    <linearGradient
                      id="brand-score-bar"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="color-mix(in oklab, var(--color-primary) 72%, white)"
                        stopOpacity={0.98}
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--color-primary)"
                        stopOpacity={0.84}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="color-mix(in oklab, var(--color-foreground) 8%, transparent)"
                    vertical={false}
                  />
                  <XAxis
                    axisLine={false}
                    dataKey="label"
                    minTickGap={24}
                    tick={{
                      fill: "var(--color-muted-foreground)",
                      fontSize: 12,
                    }}
                    tickLine={false}
                    tickMargin={10}
                  />
                  <YAxis
                    axisLine={false}
                    domain={[0, domainMax]}
                    tick={{
                      fill: "var(--color-muted-foreground)",
                      fontSize: 12,
                    }}
                    tickCount={6}
                    tickLine={false}
                    tickMargin={10}
                    width={38}
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        className="rounded-2xl border border-primary/15 bg-card text-card-foreground shadow-lg"
                        hideIndicator
                        labelFormatter={(_, payload) => {
                          const timestamp = payload?.[0]?.payload?.timestamp;
                          if (typeof timestamp !== "number") {
                            return "";
                          }
                          return tooltipDateFormatter.format(
                            new Date(timestamp * 1000),
                          );
                        }}
                        formatter={(value) => [`Количество: ${value} сообщений`]}
                      />
                    }
                    cursor={{
                      fill: "color-mix(in oklab, var(--color-primary) 14%, white)",
                    }}
                  />
                  <Bar
                    barSize={mainBarSize}
                    dataKey="average"
                    fill="url(#brand-score-bar)"
                    maxBarSize={54}
                    radius={[18, 18, 8, 8]}
                  />
                </BarChart>
              </ChartContainer>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-muted/30 px-4 py-3">
              <ChartContainer
                className="aspect-auto w-full"
                config={chartConfig}
                style={{ height: 32 }}
              >
                <BarChart
                  data={chartData}
                  margin={{ left: 8, right: 8, top: 0, bottom: 0 }}
                >
                  <Brush
                    dataKey="label"
                    endIndex={endIndex}
                    height={28}
                    onChange={(nextRange) => {
                      if (
                        typeof nextRange?.startIndex === "number" &&
                        typeof nextRange?.endIndex === "number"
                      ) {
                        setSelectedIndices(
                          clampRange(
                            nextRange.startIndex,
                            nextRange.endIndex,
                            maxIndex,
                          ),
                        );
                      }
                    }}
                    startIndex={startIndex}
                    stroke="var(--color-primary)"
                    travellerWidth={10}
                  />
                </BarChart>
              </ChartContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
});
