import { useQuery } from "@tanstack/react-query";
import { useState, type MouseEvent } from "react";
import { useNavigate } from "react-router-dom";

import { listBrands, logout } from "@/api";
import { BrandCard } from "@/components/brands/BrandCard";
import { BrandFormDialog } from "@/components/brands/BrandFormDialog";
import { BrandHeader } from "@/components/brands/BrandHeader";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { PATHS, getBrandPath } from "@/config/paths";
import { useId } from "@/store/person";
import type { BrandCardItem } from "@/types/brand.type";
import { mapApiBrandToCardItem } from "@/utils/brand";

export const BrandsPage = () => {
  const navigate = useNavigate();
  const personId = useId();
  const isAuth = Boolean(personId);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBrandId, setEditingBrandId] = useState<number | null>(null);
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const {
    data: brandsResponse,
    isLoading: isLoadingBrands,
    isError: isLoadError,
    error: loadError,
  } = useQuery({
    queryKey: ["brands"],
    queryFn: () => listBrands(),
  });

  const brands = (brandsResponse?.brands ?? []).map(mapApiBrandToCardItem);

  const handleOpenAnalytics = () => {
    if (!brands.length) {
      return;
    }

    navigate(getBrandPath(brands[0].id));
  };

  const openCreateDialog = () => {
    setEditingBrandId(null);
    setIsDialogOpen(true);
  };

  const openEditDialog = (
    brand: BrandCardItem,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    event.stopPropagation();
    setEditingBrandId(brand.id);
    setIsDialogOpen(true);
  };

  const handleDialogChange = (nextOpen: boolean) => {
    setIsDialogOpen(nextOpen);
    if (!nextOpen) {
      setEditingBrandId(null);
    }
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

  return (
    <div className="min-h-screen bg-background text-foreground">
      <BrandHeader
        canOpenAnalytics={brands.length > 0}
        isAnalyticsActive={false}
        isAuth={isAuth}
        isBrandsActive
        isLoggingOut={isLoggingOut}
        onOpenAnalytics={handleOpenAnalytics}
        onOpenBrands={() => navigate(PATHS.BRANDS)}
        onOpenCreate={openCreateDialog}
        onLogout={handleLogout}
      />

      <main className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-10">

        <section className="mt-6 grid gap-4 sm:mt-10 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
          {isLoadError && loadError ? (
            <div className="text-destructive col-span-full rounded-[2rem] border border-destructive/20 bg-destructive/10 px-6 py-4 text-sm">
              {loadError instanceof Error
                ? loadError.message
                : "Не удалось загрузить список брендов"}
            </div>
          ) : null}

          {isLoadingBrands ? (
            <div className="text-muted-foreground col-span-full flex min-h-60 items-center justify-center rounded-[2rem] border border-dashed border-border bg-card/50 px-6 text-center text-sm">
              Загружаем бренды...
            </div>
          ) : null}

          {brands.map((brand) => (
            <BrandCard key={brand.id} brand={brand} onEdit={openEditDialog} />
          ))}

          {!isLoadingBrands && brands.length === 0 ? (
            <div className="col-span-full">
              <Empty className="min-h-60 rounded-[2rem] border border-dashed border-border bg-card/50 px-6 py-10">
                <EmptyHeader>
                  <EmptyTitle>Брендов пока нет</EmptyTitle>
                  <EmptyDescription>
                    Нажмите «Создать», чтобы добавить первую карточку.
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent className="flex-row justify-center gap-3">
                  <Button onClick={openCreateDialog} variant="default">
                    Создать
                  </Button>
                </EmptyContent>
              </Empty>
            </div>
          ) : null}
        </section>

        {logoutError ? (
          <div className="text-destructive fixed bottom-20 left-4 right-4 max-w-sm rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm shadow-sm sm:left-6">
            {logoutError}
          </div>
        ) : null}
      </main>

      <BrandFormDialog
        brandId={editingBrandId}
        isOpen={isDialogOpen}
        onOpenChange={handleDialogChange}
      />
    </div>
  );
};
