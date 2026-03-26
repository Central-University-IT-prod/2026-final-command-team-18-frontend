import { Component, type ErrorInfo, type ReactNode } from "react";
import { useLocation } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PATHS } from "@/config/paths";

type AppErrorBoundaryProps = {
  children: ReactNode;
  resetKey: string;
};

type AppErrorBoundaryState = {
  error: Error | null;
  hasError: boolean;
};

class AppErrorBoundaryRoot extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = {
    error: null,
    hasError: false,
  };

  static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
    return {
      error,
      hasError: true,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Unhandled application error", error, errorInfo);
  }

  componentDidUpdate(prevProps: AppErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({
        error: null,
        hasError: false,
      });
    }
  }

  handleGoBack = () => {
    if (window.history.length > 1) {
      window.history.back();
      return;
    }

    window.location.assign(PATHS.BRANDS);
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen bg-background px-4 py-8 text-foreground sm:px-6">
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl items-center justify-center">
          <Card className="w-full rounded-[2rem] border-border bg-card shadow-sm">
            <CardHeader className="space-y-3">
              <CardTitle className="text-2xl">Произошла ошибка</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-sm leading-6 text-muted-foreground">
                Приложение столкнулось с необработанной ошибкой. Попробуйте
                вернуться назад и повторить действие.
              </p>

              {this.state.error?.message ? (
                <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {this.state.error.message}
                </div>
              ) : null}

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  className="rounded-full px-5"
                  onClick={this.handleGoBack}
                  type="button"
                >
                  Вернуться назад
                </Button>
                <Button
                  className="rounded-full px-5"
                  onClick={() => window.location.reload()}
                  type="button"
                  variant="outline"
                >
                  Перезагрузить страницу
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
}

export function AppErrorBoundary({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <AppErrorBoundaryRoot resetKey={location.key} key={location.key}>
      {children}
    </AppErrorBoundaryRoot>
  );
}
