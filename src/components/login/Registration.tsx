import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { registration } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PATHS } from "@/config/paths";

export const Registration = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail || !password) {
      setError("Введите имя, email и пароль");
      return;
    }

    if (password.length < 8) {
      setError("Пароль должен содержать минимум 8 символов");
      return;
    }

    setIsLoading(true);

    try {
      await registration({ name: cleanName, email: cleanEmail, password });
      navigate(PATHS.BRANDS);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Не удалось зарегистрироваться",
      );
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
          <h2 className="text-xl font-semibold text-foreground">Регистрация</h2>
        </div>
      </header>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="text-foreground flex flex-col gap-2 text-sm font-medium">
          Имя
          <Input
            autoComplete="name"
            onChange={(event) => setName(event.target.value)}
            placeholder="Артем Робин"
            required
            type="text"
            value={name}
          />
        </label>

        <label className="text-foreground flex flex-col gap-2 text-sm font-medium">
          Электронная почта
          <Input
            autoComplete="email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="team@company.com"
            required
            type="email"
            value={email}
          />
        </label>

        <label className="text-foreground flex flex-col gap-2 text-sm font-medium">
          Пароль
          <Input
            autoComplete="new-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Минимум 8 символов"
            required
            type="password"
            value={password}
          />
        </label>

        <Button className="w-full" disabled={isLoading} type="submit">
          {isLoading ? "Создаем..." : "Создать аккаунт"}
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
