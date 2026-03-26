import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { createBrand, getBrand, updateBrand } from "@/api";
import { TagsInput } from "@/components/TagsInput";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getBrandPath } from "@/config/paths";

type BrandFormDialogProps = {
  brandId?: number | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

export const BrandFormDialog = ({
  brandId,
  isOpen,
  onOpenChange,
}: BrandFormDialogProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [titleValue, setTitleValue] = useState("");
  const [keywordsValue, setKeywordsValue] = useState<string[]>([]);
  const [spikeThresholdValue, setSpikeThresholdValue] = useState("");
  const [error, setError] = useState("");
  const isEditMode = brandId !== null && brandId !== undefined;

  const { data: brand, isLoading: isLoadingBrand } = useQuery({
    queryKey: ["brands", brandId],
    queryFn: () => (brandId ? getBrand(brandId) : null),
    enabled: isEditMode && isOpen,
  });
  const brandKeywords = Array.isArray(brand?.keywords) ? brand.keywords : [];
  const brandKeywordsKey = brandKeywords
    .map((keyword) => keyword.text)
    .join("\u0000");

  const mutation = useMutation({
    mutationFn: async ({
      editBrandId,
      isEdit,
      keywords,
      name,
      spikeThreshold,
    }: {
      editBrandId?: number;
      isEdit: boolean;
      keywords: string[];
      name: string;
      spikeThreshold?: number;
    }) => {
      const alerts = spikeThreshold
        ? { enabled: true, threshold: spikeThreshold }
        : { enabled: false, threshold: 0 };

      if (isEdit && editBrandId != null) {
        const result = await updateBrand(editBrandId, {
          keywords,
          name,
          alerts,
        });
        if (!result) {
          throw new Error("Не удалось обновить бренд");
        }

        return { result, type: "update" as const };
      }

      const result = await createBrand({
        keywords,
        name,
        alerts,
      });
      if (!result) {
        throw new Error("Не удалось создать бренд");
      }

      return { result, type: "create" as const };
    },
    onError: (mutationError) => {
      setError(
        mutationError instanceof Error
          ? mutationError.message
          : "Произошла ошибка",
      );
    },
    onSuccess: (data) => {
      void queryClient.invalidateQueries({ queryKey: ["brands"] });
      if (data.type === "update") {
        void queryClient.invalidateQueries({
          queryKey: ["brands", data.result.brand.id],
        });
        void queryClient.invalidateQueries({
          queryKey: ["brands", data.result.brand.id, "topics"],
        });
      }
      onOpenChange(false);

      if (data.type === "create") {
        navigate(getBrandPath(data.result.brand.id));
      }
    },
  });

  useEffect(() => {
    if (!isOpen) {
      setTitleValue("");
      setKeywordsValue([]);
      setSpikeThresholdValue("");
      setError("");
      return;
    }

    if (!isEditMode) {
      setTitleValue("");
      setKeywordsValue([]);
      setSpikeThresholdValue("");
      setError("");
      return;
    }

    if (!brand) {
      setTitleValue("");
      setKeywordsValue([]);
      setSpikeThresholdValue("");
      setError(isLoadingBrand ? "" : "Бренд не найден");
      return;
    }

    setTitleValue(brand.name);
    setKeywordsValue(brandKeywords.map((keyword) => keyword.text));
    setSpikeThresholdValue(
      typeof brand.alerts?.threshold === "number" && brand.alerts.threshold > 0
        ? String(brand.alerts.threshold)
        : "",
    );
    setError("");
  }, [
    brand?.id,
    brand?.name,
    brandKeywordsKey,
    isEditMode,
    isLoadingBrand,
    isOpen,
  ]);

  const handleSubmit = () => {
    const title = titleValue.trim();
    const keywords = keywordsValue
      .map((keyword) => keyword.trim())
      .filter(Boolean);
    const spikeThresholdRaw = spikeThresholdValue.trim();
    const spikeThreshold = spikeThresholdRaw
      ? Number(spikeThresholdRaw)
      : undefined;

    if (!title) {
      setError("Введите название бренда");
      return;
    }

    if (keywords.length === 0) {
      setError("Добавьте хотя бы одно ключевое слово");
      return;
    }

    if (isEditMode && !brand) {
      setError("Бренд не найден");
      return;
    }

    if (
      spikeThreshold !== undefined &&
      (!Number.isFinite(spikeThreshold) || spikeThreshold <= 0)
    ) {
      setError("Введите корректное число для порога всплесков");
      return;
    }

    mutation.mutate({
      editBrandId: brandId ?? undefined,
      isEdit: isEditMode,
      keywords,
      name: title,
      spikeThreshold,
    });
  };

  return (
    <Dialog onOpenChange={onOpenChange} open={isOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? "Настройки бренда" : "Создание бренда"}
          </DialogTitle>
          <DialogDescription>
            Укажите название и ключевые слова. После сохранения бренд сразу
            появится в каталоге.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <label className="block space-y-2 text-sm font-medium text-foreground">
            Название
            <Input
              onChange={(event) => {
                setTitleValue(event.target.value);
                if (error) {
                  setError("");
                }
              }}
              placeholder="Acme"
              value={titleValue}
            />
          </label>

          <label
            onClick={(e) => e.preventDefault()}
            className="block space-y-2 text-sm font-medium text-foreground"
          >
            Ключевые слова
            <TagsInput
              onChange={(nextKeywords) => {
                setKeywordsValue(nextKeywords);
                if (error) {
                  setError("");
                }
              }}
              placeholder="Введите ключевое слово и нажмите Enter"
              value={keywordsValue}
            />
          </label>

          <label className="block space-y-2 text-sm font-medium text-foreground">
            Порог всплесков сообщений в час
            <Input
              className="mt-1"
              inputMode="numeric"
              onChange={(event) => {
                const nextValue = event.target.value.replace(/\D/g, "");
                setSpikeThresholdValue(nextValue);
                if (error) {
                  setError("");
                }
              }}
              placeholder="Например, 25"
              type="text"
              value={spikeThresholdValue}
            />
            <span className="text-xs font-normal text-muted-foreground">
              По умолчанию поиск по точному совпадению слова. Доступно
              использование регулярных выражений.
            </span>
          </label>

          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </div>

        <DialogFooter>
          <Button
            disabled={mutation.isPending}
            onClick={() => onOpenChange(false)}
            type="button"
            variant="outline"
          >
            Отмена
          </Button>
          <Button
            disabled={mutation.isPending || (isEditMode && isLoadingBrand)}
            onClick={handleSubmit}
            type="button"
          >
            {mutation.isPending
              ? isEditMode
                ? "Сохраняем..."
                : "Создаем..."
              : isEditMode
                ? "Сохранить"
                : "Создать"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
