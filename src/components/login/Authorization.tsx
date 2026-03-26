import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { authorization } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PATHS } from "@/config/paths";

export const Authorization = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      setError("Введите email и пароль");
      return;
    }

    setIsLoading(true);

    try {
      await authorization({ email: cleanEmail, password });
      navigate(PATHS.BRANDS);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось войти");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="space-y-5">
      <header className="space-y-1">
        <div className="flex items-center gap-2">
          <img
            src="/TRadar.png"
            alt="TRadar"
            className="h-6 w-auto select-none"
            draggable={false}
          />
          <h2 className="text-xl font-semibold text-foreground">Вход</h2>
        </div>
      </header>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="text-foreground flex flex-col gap-2 text-sm font-medium">
          Электронная почта
          <Input
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@company.com"
            required
            type="email"
            value={email}
          />
        </label>

        <label className="text-foreground flex flex-col gap-2 text-sm font-medium">
          Пароль
          <Input
            autoComplete="current-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="********"
            required
            type="password"
            value={password}
          />
        </label>

        <Button className="w-full" disabled={isLoading} type="submit">
          {isLoading ? "Входим..." : "Войти"}
        </Button>

        {error ? (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </section>
  );
};
