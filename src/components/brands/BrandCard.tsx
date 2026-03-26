import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Edit2, Trash } from "lucide-react";
import { type MouseEvent, useState } from "react";
import { Link } from "react-router-dom";

import { deleteBrand } from "@/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getBrandPath } from "@/config/paths";
import type { BrandCardItem } from "@/types/brand.type";

type BrandCardProps = {
  brand: BrandCardItem;
  onEdit: (
    brand: BrandCardItem,
    event: MouseEvent<HTMLButtonElement>,
  ) => void;
};

export const BrandCard = ({ brand, onEdit }: BrandCardProps) => {
  const queryClient = useQueryClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteBrand(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["brands"] });
      setIsDeleteDialogOpen(false);
    },
  });

  const isDeleting = deleteMutation.isPending;
  const deleteError =
    deleteMutation.isError && deleteMutation.error instanceof Error
      ? deleteMutation.error.message
      : deleteMutation.isError
        ? "Не удалось удалить бренд"
        : "";

  const removeCard = (id: number) => {
    deleteMutation.mutate(id);
  };

  return (
    <>
      <Link
        to={getBrandPath(brand.id)}
        className="group block h-full min-h-[11rem] rounded-[2rem] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Card className="h-full min-h-44 rounded-[2rem] border-border bg-card/70 shadow-sm transition group-hover:border-border/80 group-hover:bg-card/90 group-hover:shadow-md">
          <CardHeader className="flex flex-row items-start justify-between gap-3 pb-3">
            <CardTitle className="line-clamp-2 text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-foreground">
              {brand.title}
            </CardTitle>
            <div className="flex justify-end gap-2">
              <Button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onEdit(brand, e);
                }}
                size="sm"
                type="button"
                variant="outline"
                className="h-9 w-9 p-0"
              >
                <Edit2 className="size-4" />
              </Button>
              <Button
                disabled={isDeleting}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsDeleteDialogOpen(true);
                }}
                size="sm"
                type="button"
                variant="destructive"
                className="h-9 w-9 p-0"
              >
                <Trash className="size-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="flex flex-wrap gap-2">
              {brand.keywords.map((keyword) => (
                <span
                  key={`${brand.id}-${keyword}`}
                  className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-foreground/80"
                >
                  {keyword}
                </span>
              ))}
            </div>
            {brand.createdAt ? (
              <p className="text-xs text-muted-foreground/80">
                Создано {new Date(brand.createdAt).toLocaleString()}
              </p>
            ) : null}
            {deleteError ? (
              <p role="alert" className="text-sm text-rose-600">
                {deleteError}
              </p>
            ) : null}
          </CardContent>
        </Card>
      </Link>

      <Dialog onOpenChange={setIsDeleteDialogOpen} open={isDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Удалить бренд?</DialogTitle>
            <DialogDescription>
              Бренд &laquo;{brand.title}&raquo; будет удален без возможности
              восстановления.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              onClick={() => setIsDeleteDialogOpen(false)}
              type="button"
              variant="outline"
            >
              Отмена
            </Button>
            <Button
              disabled={isDeleting}
              onClick={() => removeCard(brand.id)}
              type="button"
              variant="destructive"
            >
              {isDeleting ? "Удаление..." : "Подтвердить удаление"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
