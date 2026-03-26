import type { ApiBrandMlStatus } from "@/types/brand-api.type";

export type MlStageState =
  | "idle"
  | "queued"
  | "in_progress"
  | "success"
  | "failed"
  | "cancelled";

export type MlPipelineStage = {
  description: string;
  detail?: string;
  label: string;
  state: MlStageState;
};

export type MlStatusViewModel = {
  backend: MlPipelineStage;
  ml: MlPipelineStage;
};

function formatDateTime(value?: string) {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString("ru-RU", {
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    month: "long",
  });
}

function getBackendDetail(status: ApiBrandMlStatus) {
  switch (status.reason) {
    case "syncing_messages":
      return "Синхронизируем сообщения перед запуском ML.";
    case "ml_timeout":
    case "ml timeout":
      return "Backend подготовил данные, но предыдущая ML-задача завершилась по таймауту.";
    default:
      return status.reason ? `Текущий этап: ${status.reason}.` : undefined;
  }
}

export function getMlStatusViewModel(
  status?: ApiBrandMlStatus | null,
): MlStatusViewModel | null {
  if (!status) {
    return null;
  }

  const normalizedState = status.state.trim().toLowerCase();
  const hasMlJob = status.job_id > 0;
  const hasStartedMl = Boolean(hasMlJob && status.started_at);
  const hasFinishedMl = Boolean(status.finished_at);
  const isSuccess = normalizedState === "success";
  const isInProgress = normalizedState === "in_progress";
  const isQueued = normalizedState === "queued";
  const isFailed = normalizedState === "failed";
  const isCancelled = normalizedState === "cancelled";
  const isIdle = normalizedState === "idle";

  if (isSuccess && hasFinishedMl) {
    return {
      backend: {
        description: "Сообщения подготовлены и переданы в обработку.",
        detail: status.started_at
          ? `Подготовка завершена ${formatDateTime(status.started_at)}.`
          : undefined,
        label: "Backend готов",
        state: "success",
      },
      ml: {
        description: "ML обработала данные и вернула итоговый результат.",
        detail: `Завершено ${formatDateTime(status.finished_at)}.`,
        label: "ML завершена",
        state: "success",
      },
    };
  }

  if (isFailed || isCancelled) {
    const mlLabel = isCancelled ? "ML отменена" : "ML ошибка";
    const mlDescription = isCancelled
      ? "ML-задача была отменена."
      : "ML не смогла обработать данные.";
    const mlDetail = status.reason
      ? `Причина: ${status.reason}.`
      : undefined;

    return {
      backend: {
        description: "Backend подготовил данные для анализа.",
        detail: status.started_at
          ? `Передано в ML ${formatDateTime(status.started_at)}.`
          : getBackendDetail(status),
        label: "Backend готов",
        state: "success",
      },
      ml: {
        description: mlDescription,
        detail: mlDetail,
        label: mlLabel,
        state: isCancelled ? "cancelled" : "failed",
      },
    };
  }

  if (isIdle) {
    return {
      backend: {
        description: "Backend подготовил данные, но совпадений не найдено.",
        detail: status.started_at
          ? `Передано в ML ${formatDateTime(status.started_at)}.`
          : getBackendDetail(status),
        label: "Backend готов",
        state: "success",
      },
      ml: {
        description: "Ничего не найдено.",
        detail: status.reason ? `Причина: ${status.reason}.` : undefined,
        label: "Нет данных",
        state: "idle",
      },
    };
  }

  if (hasStartedMl && (isInProgress || isQueued)) {
    return {
      backend: {
        description: "Backend уже подготовил данные для анализа.",
        detail: status.started_at
          ? `Передано в ML ${formatDateTime(status.started_at)}.`
          : undefined,
        label: "Backend готов",
        state: "success",
      },
      ml: {
        description: "ML сейчас рассчитывает график и топики.",
        detail: `Задача #${status.job_id} запущена ${formatDateTime(status.started_at)}.`,
        label: "ML в работе",
        state: "in_progress",
      },
    };
  }

  if (isQueued) {
    return {
      backend: {
        description: "Backend подготовил данные для анализа.",
        detail: status.started_at
          ? `Передано в ML ${formatDateTime(status.started_at)}.`
          : getBackendDetail(status),
        label: "Backend готов",
        state: "success",
      },
      ml: {
        description: "ML задача в списке ожидания.",
        detail: status.job_id ? `Задача #${status.job_id} в очереди.` : undefined,
        label: "ML в очереди",
        state: "queued",
      },
    };
  }

  return {
    backend: {
      description: "Backend собирает и подготавливает сообщения.",
      detail: getBackendDetail(status),
      label: "Backend в работе",
      state: "in_progress",
    },
    ml: {
      description: "ML ещё не запущена, ждём завершения подготовки данных.",
      label: "ML ожидает",
      state: "queued",
    },
  };
}
