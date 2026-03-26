import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  getBrand,
  getBrandGraph,
  getBrandTopicMessages,
  listBrandTopics,
  restartBrandTopics,
  logout,
} from "@/api";
import { Graph } from "@/components/Graph";
import type { GraphRangeKey, GraphSlice } from "@/components/Graph";
import { SearchTopic } from "@/components/Search";
import { BrandFormDialog } from "@/components/brands/BrandFormDialog";
import { BrandHeader } from "@/components/brands/BrandHeader";
import { MlStatusBanner } from "@/components/brands/MlStatusBanner";
import { BrandNotFound } from "@/components/brands/BrandNotFound";
import { BrandTopicsSection } from "@/components/brands/BrandTopicsSection";
import type { TopicDetailsState } from "@/components/brands/BrandTopicCard";
import { PATHS, getBrandPath } from "@/config/paths";
import { useDebounce } from "@/hooks/useDebounce";
import { getMlStatusViewModel } from "@/utils/ml-status";
import { updateNotifications } from "@/store/notifications";
import { useId } from "@/store/person";
import { BrandSourcesDropdown } from "@/components/brands/BrandSourcesDropdown";
import { Button } from "@/components/ui/button";
import type { ApiBrandSource } from "@/types/brand-api.type";

export const BrandPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const personId = useId();
  const isAuth = Boolean(personId);

  const brandId = Number(id);
  const [openTopics, setOpenTopics] = useState<Record<number, boolean>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [topicDetails, setTopicDetails] = useState<
    Record<number, TopicDetailsState>
  >({});
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [graphRange, setGraphRange] = useState<GraphRangeKey>("24h");
  const [graphSlice, setGraphSlice] = useState<GraphSlice | null>(null);
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [sources, setSources] = useState<ApiBrandSource | null | number>(null);
  const [isRestartingMl, setIsRestartingMl] = useState(false);
  const [mlRestartError, setMlRestartError] = useState("");

  const debouncedSearchQuery = useDebounce<string>(searchQuery, 300).trim();
  const debouncedGraphSearchQuery = useDebounce<string>(
    searchQuery,
    1000,
  ).trim();
  const debouncedGraphSlice = useDebounce<GraphSlice | null>(graphSlice, 1000);
  const isBrandIdValid = Number.isFinite(brandId);
  const queryClient = useQueryClient();

  const getGraphRangeParams = (
    range: GraphRangeKey,
    query: string,
  ): { from: string; q?: string; to: string } => {
    const to = new Date();
    const from = new Date(to);

    switch (range) {
      case "1w":
        from.setDate(from.getDate() - 7);
        break;
      case "30m":
        from.setMinutes(from.getMinutes() - 30);
        break;
      case "1h":
        from.setHours(from.getHours() - 1);
        break;
      case "12h":
        from.setHours(from.getHours() - 12);
        break;
      case "24h":
      default:
        from.setHours(from.getHours() - 24);
        break;
    }

    return {
      from: from.toISOString(),
      ...(query ? { q: query } : {}),
      to: to.toISOString(),
    };
  };

  const {
    data: brand,
    isLoading: isLoadingBrand,
    isError: isBrandError,
    error: brandError,
  } = useQuery({
    queryKey: ["brands", brandId],
    queryFn: () => getBrand(brandId),
    enabled: isBrandIdValid,
    retry: false,
  });

  const hasBrand = Boolean(brand);

  const {
    data: topicsResponse,
    isLoading: isLoadingTopics,
    isError: isTopicsError,
    error: topicsError,
  } = useQuery({
    queryKey: [
      "brands",
      brandId,
      "topics",
      debouncedSearchQuery,
      debouncedGraphSlice?.from ?? "",
      debouncedGraphSlice?.to ?? "",
      sources
    ],
    queryFn: () =>
      debouncedGraphSlice
        ? listBrandTopics(brandId, {
            ...(debouncedGraphSlice?.from
              ? { from: debouncedGraphSlice.from }
              : {}),
            ...(debouncedSearchQuery ? { q: debouncedSearchQuery } : {}),
            ...(debouncedGraphSlice?.to ? { to: new Date(new Date(debouncedGraphSlice.to).getTime() + 60 * 60 * 1000).toISOString() } : {}),
          })
        : null,
    enabled: isBrandIdValid && hasBrand,
    refetchInterval: (query) => {
      if (query.state.error) {
        return false;
      }

      return query.state.data?.refreshing === true ? 5_000 : 300_000;
    },
  });

  const topics = topicsResponse?.topics ?? [];
  const isTopicsRefreshing = topicsResponse?.refreshing === true;
  const mlStatus = getMlStatusViewModel(topicsResponse?.ml_status);
  const isMlStatusLoading = !topicsResponse && isBrandIdValid && hasBrand;

  useEffect(() => {
    if (!isBrandIdValid || !topicsResponse) {
      return;
    }

    updateNotifications(topicsResponse.notifications ?? [], brandId, brand?.name);
  }, [brand?.name, brandId, isBrandIdValid, topicsResponse]);

  useEffect(() => {
    if (!isBrandIdValid) return;
    setOpenTopics({});
    setTopicDetails({});
  }, [
    brandId,
    debouncedGraphSlice?.from,
    debouncedGraphSlice?.to,
    debouncedSearchQuery,
    isBrandIdValid,
  ]);

  const {
    data: graphResponse,
    isLoading: isLoadingGraph,
    isError: isGraphError,
    error: graphError,
  } = useQuery({
    queryKey: [
      "brands",
      brandId,
      "graph",
      graphRange,
      debouncedGraphSearchQuery,
      sources
    ],
    queryFn: () =>
      getBrandGraph(
        brandId,
        getGraphRangeParams(graphRange, debouncedGraphSearchQuery),
      ),
    enabled: isBrandIdValid && hasBrand,
    refetchInterval: (query) => {
      if (query.state.error) {
        return false;
      }

      return topicsResponse?.refreshing === true ? 5_000 : 300_000;
    },
  });

  const graph = graphResponse?.graph_data ?? [];
  const graphHasPositiveCount = graph.some((point) => point.message_count > 0);

  const topicsErrorMsg =
    isTopicsError && topicsError
      ? topicsError instanceof Error
        ? topicsError.message
        : "Не удалось загрузить темы"
      : "";

  const mlStatusErrorMsg =
    topicsResponse?.ml_status?.state === "failed"
      ? topicsResponse.ml_status.reason || "Ошибка обработки ML."
      : "";

  const graphErrorMsg =
    isGraphError && graphError
      ? graphError instanceof Error
        ? graphError.message
        : "Не удалось загрузить график бренда"
      : "";

  const shouldMarkGraphEmpty =
    !isLoadingGraph && !graphErrorMsg && !graphHasPositiveCount;
  const mlStatusForBanner = mlStatus
    ? {
        ...mlStatus,
        backend: shouldMarkGraphEmpty
          ? {
              ...mlStatus.backend,
              description: "Ничего не нашлось.",
              detail: undefined,
              label: "Нет данных",
              state: "idle" as const,
            }
          : mlStatus.backend,
      }
    : null;

  const loadTopicMessages = async (currentBrandId: number, topicId: number) => {
    setTopicDetails((state) => ({
      ...state,
      [topicId]: {
        error: "",
        isLoading: true,
        loaded: state[topicId]?.loaded ?? false,
        messages: state[topicId]?.messages ?? [],
      },
    }));

    try {
      const response = await getBrandTopicMessages(currentBrandId, topicId);
      setTopicDetails((state) => ({
        ...state,
        [topicId]: {
          error: "",
          isLoading: false,
          loaded: true,
          messages: response?.messages ?? [],
        },
      }));
    } catch (error) {
      setTopicDetails((state) => ({
        ...state,
        [topicId]: {
          error:
            error instanceof Error
              ? error.message
              : "Не удалось загрузить данные темы",
          isLoading: false,
          loaded: false,
          messages: [],
        },
      }));
    }
  };

  const handleTopicToggle = async (topicId: number, open: boolean) => {
    setOpenTopics((state) => ({
      ...state,
      [topicId]: open,
    }));

    if (!open) {
      return;
    }

    const currentDetails = topicDetails[topicId];

    if (
      !Number.isFinite(brandId) ||
      currentDetails?.loaded ||
      currentDetails?.isLoading
    ) {
      return;
    }

    await loadTopicMessages(brandId, topicId);
  };

  const handleLogout = async () => {
    setLogoutError("");
    setIsLoggingOut(true);

    try {
      const result = await logout();

      if (!result?.success) {
        setLogoutError("Не удалось выйти из аккаунта");
        return;
      }

      navigate(PATHS.AUTH);
    } catch (error) {
      setLogoutError(
        error instanceof Error ? error.message : "Не удалось выйти из аккаунта",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleRestartMl = async () => {
    if (!isBrandIdValid) return;
    setMlRestartError("");
    setIsRestartingMl(true);

    try {
      await restartBrandTopics(brandId);
      await new Promise((resolve) => {
        setTimeout(resolve, 1000);
      });
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["brands", brandId, "topics"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["brands", brandId, "graph"],
        }),
      ]);
    } catch (error) {
      setMlRestartError(
        error instanceof Error
          ? error.message
          : "Не удалось перезапустить обработку тем",
      );
    } finally {
      setIsRestartingMl(false);
    }
  };

  const handleOpenAnalytics = () => {
    if (!hasBrand || !Number.isFinite(brandId)) return;
    navigate(getBrandPath(brandId));
  };

  if (!isBrandIdValid) {
    return <BrandNotFound />;
  }

  if (isLoadingBrand) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center gap-5 px-4 py-10 sm:px-6">
          <div className="text-muted-foreground flex min-h-40 w-full max-w-xl items-center justify-center rounded-[2rem] border border-dashed border-border bg-card/50 px-4 text-center text-sm sm:px-6">
            Загружаем бренд...
          </div>
        </main>
      </div>
    );
  }

  if (isBrandError) {
    if (
      brandError instanceof Error &&
      brandError.message === "Бренд не найден"
    ) {
      return <BrandNotFound />;
    }

    return (
      <div className="min-h-screen bg-background text-foreground">
        <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center gap-5 px-4 py-10 sm:px-6">
          <div className="text-destructive w-full max-w-xl rounded-[2rem] border border-destructive/20 bg-destructive/10 px-4 py-4 text-center text-sm sm:px-6">
            {brandError instanceof Error
              ? brandError.message
              : "Не удалось загрузить бренд"}
          </div>
        </main>
      </div>
    );
  }

  if (!brand) {
    return <BrandNotFound />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <BrandHeader
        canOpenAnalytics={hasBrand}
        isAnalyticsActive
        isAuth={isAuth}
        isBrandsActive={false}
        isLoggingOut={isLoggingOut}
        onOpenAnalytics={handleOpenAnalytics}
        onOpenBrands={() => navigate(PATHS.BRANDS)}
        onOpenCreate={() => setIsCreateDialogOpen(true)}
        onLogout={handleLogout}
      />

      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto w-full max-w-4xl space-y-6 sm:space-y-8">
          <div className="space-y-2">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {brand.name}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Тем по текущему фильтру:{" "}
                {topics.length}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:justify-end">
              <MlStatusBanner
                isLoading={isMlStatusLoading}
                status={mlStatusForBanner}
                title="Статус обработки"
              />
              <BrandSourcesDropdown onChange={setSources} brandId={brandId} variant="button" />
              <Button
                onClick={() => setIsSettingsOpen(true)}
                type="button"
                variant="outline"
              >
                Редактировать
              </Button>
            </div>
          </div>

          <div className="mx-auto mt-4 w-full max-w-4xl">
            <SearchTopic onValueChange={setSearchQuery} value={searchQuery} />
          </div>

          <div className="mx-auto mt-6 w-full max-w-4xl sm:mt-8">
            <Graph
              data={graph}
              error={graphErrorMsg}
              isLoading={isLoadingGraph}
              onRangeChange={setGraphRange}
              onSliceChange={setGraphSlice}
              selectedRange={graphRange}
            />
          </div>

          <BrandTopicsSection
            isLoadingTopics={isLoadingTopics || isTopicsRefreshing}
            mlError={mlStatusErrorMsg}
            isRestartingMl={isRestartingMl}
            onRestartMl={handleRestartMl}
            restartError={mlRestartError}
            onTopicToggle={handleTopicToggle}
            openTopics={openTopics}
            topicDetails={topicDetails}
            topics={topics}
            topicsError={topicsErrorMsg}
          />
        </div>

        <BrandFormDialog
          brandId={brand.id}
          isOpen={isSettingsOpen}
          onOpenChange={setIsSettingsOpen}
        />
        <BrandFormDialog
          brandId={null}
          isOpen={isCreateDialogOpen}
          onOpenChange={setIsCreateDialogOpen}
        />

        {logoutError ? (
          <div className="text-destructive fixed bottom-20 left-4 right-4 max-w-sm rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm shadow-sm sm:left-6">
            {logoutError}
          </div>
        ) : null}
      </main>
    </div>
  );
};
