import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, Loader2, X } from "lucide-react";
import { useState } from "react";

import { createBrandSource, deleteBrandSource, listBrandSources } from "@/api";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type {
  ApiBrandSource,
  ListBrandSourcesResponse,
} from "@/types/brand-api.type";

type BrandSourcesDropdownProps = {
  brandId: number;
  variant?: "button" | "text";
  onChange: (sources: ApiBrandSource | number) => void;
};

type ToggleSourceVariables = {
  isSelected: boolean;
  source: ApiBrandSource;
};

export const BrandSourcesDropdown = ({
  brandId,
  variant = "button",
  onChange,
}: BrandSourcesDropdownProps) => {
  const isBrandIdValid = Number.isFinite(brandId);
  const [isOpen, setIsOpen] = useState(false);
  const [toggleError, setToggleError] = useState("");
  const queryClient = useQueryClient();
  const sourcesQueryKey = ["brands", brandId, "sources"] as const;

  const { data, isLoading, isError, error } = useQuery({
    queryKey: sourcesQueryKey,
    queryFn: () => listBrandSources(brandId),
    enabled: isBrandIdValid && isOpen,
  });

  const toggleSourceMutation = useMutation({
    mutationFn: async ({ isSelected, source }: ToggleSourceVariables) => {
      if (isSelected) {
        const result = await deleteBrandSource(brandId, source.id);

        if (!result?.success) {
          throw new Error("Не удалось отключить источник");
        }
        onChange(result.source_id)
        return result;
      }

      const result = await createBrandSource(brandId, { key: source.key });
      if (!result?.source) {
        throw new Error("Не удалось подключить источник");
      }
      onChange(result.source);

      return result;
    },
    onMutate: async ({ isSelected, source }) => {
      setToggleError("");
      await queryClient.cancelQueries({ queryKey: sourcesQueryKey });

      const previousData =
        queryClient.getQueryData<ListBrandSourcesResponse>(sourcesQueryKey);

      if (previousData) {
        queryClient.setQueryData<ListBrandSourcesResponse>(sourcesQueryKey, {
          ...previousData,
          sources: isSelected
            ? previousData.sources.filter((item) => item.id !== source.id)
            : [...previousData.sources, source],
        });
      }

      return { previousData };
    },
    onError: (mutationError, _, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(sourcesQueryKey, context.previousData);
      }

      setToggleError(
        mutationError instanceof Error
          ? mutationError.message
          : "Не удалось обновить источник",
      );
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: sourcesQueryKey });
    },
  });

  const availableSources = data?.available_sources ?? [];
  const selectedSourceKeys = new Set(
    (data?.sources ?? []).map((source) => source.key),
  );
  const pendingSourceKey = toggleSourceMutation.variables?.source.key;
  const isTriggerDisabled = !isBrandIdValid;

  return (
    <DropdownMenu onOpenChange={setIsOpen} open={isOpen}>
      <DropdownMenuTrigger asChild>
        {variant === "button" ? (
          <Button disabled={isTriggerDisabled} type="button" variant="outline">
            Источники
            <ChevronDown className="size-4" />
          </Button>
        ) : (
          <button
            type="button"
            disabled={isTriggerDisabled}
            className="flex items-center gap-1 text-foreground/70 hover:text-foreground text-sm transition disabled:cursor-not-allowed disabled:opacity-40"
          >
            Источники
            <ChevronDown className="size-4" />
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="w-[min(100vw-1.5rem,28rem)]"
      >
        <DropdownMenuLabel>Доступные источники</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {isLoading ? (
          <div className="text-muted-foreground px-3 py-4 text-sm">
            Загружаем источники...
          </div>
        ) : null}

        {isError ? (
          <div className="text-destructive px-3 py-4 text-sm">
            {error instanceof Error
              ? error.message
              : "Не удалось загрузить источники"}
          </div>
        ) : null}

        {!isLoading && !isError && availableSources.length === 0 ? (
          <div className="text-muted-foreground px-3 py-4 text-sm">
            Источники пока недоступны.
          </div>
        ) : null}

        {!isLoading && !isError
          ? availableSources.map((source) => {
              const isSelected = selectedSourceKeys.has(source.key);
              const isPending =
                toggleSourceMutation.isPending &&
                pendingSourceKey === source.key;

              return (
                <DropdownMenuItem
                  key={source.key}
                  className="grid grid-cols-[1fr_auto] items-start gap-3"
                  onSelect={(event) => {
                    event.preventDefault();

                    if (isPending) {
                      return;
                    }

                    toggleSourceMutation.mutate({
                      isSelected,
                      source,
                    });
                  }}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="text-foreground flex flex-wrap items-center gap-2 font-medium">
                      <span>{source.name}</span>
                      <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs">
                        {source.type}
                      </span>
                    </div>
                    <p className="text-muted-foreground break-all text-xs">
                      {source.url}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Ключ: {source.key} · Интервал: {source.interval}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-center gap-1 pt-1 text-[10px] text-muted-foreground">
                    {isPending ? (
                      <>
                        <span className="bg-muted text-muted-foreground inline-flex size-6 items-center justify-center rounded-full">
                          <Loader2 className="size-4 animate-spin" />
                        </span>
                        <span>Обновляем</span>
                      </>
                    ) : isSelected ? (
                      <>
                        <span className="bg-primary/10 text-primary inline-flex size-6 items-center justify-center rounded-full">
                          <Check className="size-4" />
                        </span>
                        <span>Подключен</span>
                      </>
                    ) : (
                      <>
                        <span className="bg-destructive/10 text-destructive inline-flex size-6 items-center justify-center rounded-full">
                          <X className="size-4" />
                        </span>
                        <span>Отключен</span>
                      </>
                    )}
                  </div>
                </DropdownMenuItem>
              );
            })
          : null}

        {toggleError ? (
          <>
            <DropdownMenuSeparator />
            <div className="text-destructive px-3 py-2 text-sm">
              {toggleError}
            </div>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
