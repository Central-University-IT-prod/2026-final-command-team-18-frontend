import { Link } from "react-router-dom";

import { Registration } from "@/components/login/Registration";
import { PATHS } from "@/config/paths";

export const RegisterPage = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center gap-6 px-6 py-12">
        <div className="w-full rounded-3xl border border-border bg-card p-6 shadow-lg sm:p-8">
          <Registration />
        </div>

        <div className="text-center text-sm text-muted-foreground">
          Уже есть аккаунт?{" "}
          <Link
            to={PATHS.AUTH}
            className="font-semibold text-foreground hover:text-foreground/80"
          >
            Войти
          </Link>
        </div>
      </main>
    </div>
  );
};

