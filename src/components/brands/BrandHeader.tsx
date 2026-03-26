import { Menu } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PATHS } from "@/config/paths";

type BrandHeaderProps = {
  canOpenAnalytics: boolean;
  isAnalyticsActive: boolean;
  isAuth: boolean;
  isBrandsActive: boolean;
  isLoggingOut: boolean;
  onOpenAnalytics: () => void;
  onOpenBrands: () => void;
  onOpenCreate: () => void;
  onLogout: () => void;
};

export const BrandHeader = ({
  canOpenAnalytics,
  isAnalyticsActive,
  isAuth,
  isBrandsActive,
  isLoggingOut,
  onOpenAnalytics,
  onOpenBrands,
  onOpenCreate,
  onLogout,
}: BrandHeaderProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const analyticsClassName = `transition ${
    isAnalyticsActive
      ? "border-b-2 border-primary pb-0.5 font-semibold text-foreground"
      : "text-foreground/70 hover:text-foreground"
  } ${!canOpenAnalytics ? "cursor-not-allowed opacity-40" : ""}`;

  const brandsClassName = `transition ${
    isBrandsActive
      ? "border-b-2 border-primary pb-0.5 font-semibold text-foreground"
      : "text-foreground/70 hover:text-foreground"
  }`;

  return (
    <header className="border-b border-border">
      <div className="mx-auto hidden w-full max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-4 px-4 py-4 md:grid md:px-6">
        <div className="flex items-center">
          <Link
            to={PATHS.BRANDS}
            aria-label="Бренды"
            className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <img
              alt="TRadar"
              className="h-8 w-auto select-none"
              draggable={false}
              src="/TRadar.png"
            />
          </Link>
        </div>

        <nav className="flex items-center justify-center gap-5 text-sm">
          <button
            type="button"
            className={analyticsClassName}
            disabled={!canOpenAnalytics}
            onClick={onOpenAnalytics}
          >
            Аналитика
          </button>
          <button type="button" className={brandsClassName} onClick={onOpenBrands}>
            Выбрать бренд
          </button>
        </nav>

        <div className="flex items-center justify-end gap-2">
          <Button
            onClick={onOpenCreate}
            type="button"
            variant="default"
            className="h-9 px-4"
          >
            Создать бренд
          </Button>

          {isAuth ? (
            <Button
              type="button"
              variant="outline"
              className="h-9 px-4"
              disabled={isLoggingOut}
              onClick={onLogout}
            >
              {isLoggingOut ? "Выходим..." : "Выйти"}
            </Button>
          ) : (
            <Button asChild type="button" variant="outline" className="h-9 px-4">
              <Link to={PATHS.AUTH}>Войти</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between px-4 py-4 md:hidden">
        <Link
          to={PATHS.BRANDS}
          aria-label="Бренды"
          className="flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <img
            alt="TRadar"
            className="h-7 w-auto select-none"
            draggable={false}
            src="/TRadar.png"
          />
        </Link>

        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button type="button" variant="ghost" size="icon" className="h-10 w-10">
              <Menu className="size-6" />
              <span className="sr-only">Меню</span>
            </Button>
          </SheetTrigger>

          <SheetContent
            side="right"
            className="flex w-[min(100vw-1.5rem,22rem)] flex-col rounded-l-[2rem] border-l border-border px-5 pb-6 pt-5 sm:px-6"
          >
            <SheetHeader className="px-1">
              <SheetTitle className="text-left">Меню</SheetTitle>
            </SheetHeader>

            <nav className="flex flex-col gap-2 pt-6">
              <Button
                type="button"
                variant="ghost"
                className={`h-11 justify-start rounded-2xl px-4 ${
                  isAnalyticsActive ? "font-semibold" : "text-foreground/70"
                }`}
                disabled={!canOpenAnalytics}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAnalytics();
                }}
              >
                Аналитика
              </Button>

              <Button
                type="button"
                variant="ghost"
                className={`h-11 justify-start rounded-2xl px-4 ${
                  isBrandsActive ? "font-semibold" : "text-foreground/70"
                }`}
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenBrands();
                }}
              >
                Выбрать бренд
              </Button>

              <Button
                type="button"
                variant="default"
                className="mt-2 h-11 justify-start rounded-2xl px-4"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCreate();
                }}
              >
                Создать бренд
              </Button>

              {isAuth ? (
                <Button
                  type="button"
                  variant="ghost"
                  className="h-11 justify-start rounded-2xl px-4"
                  disabled={isLoggingOut}
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onLogout();
                  }}
                >
                  {isLoggingOut ? "Выходим..." : "Выйти"}
                </Button>
              ) : (
                <Button
                  asChild
                  type="button"
                  variant="ghost"
                  className="h-11 justify-start rounded-2xl px-4"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Link to={PATHS.AUTH}>Войти</Link>
                </Button>
              )}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};
