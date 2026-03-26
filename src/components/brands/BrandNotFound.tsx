import { Link } from "react-router-dom";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PATHS } from "@/config/paths";

export const BrandNotFound = () => {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-4 py-10 sm:px-6">

        <div className="flex flex-1 items-center justify-center">
          <Card className="w-full max-w-xl rounded-[2rem] border-border text-center">
            <CardHeader className="space-y-3">
              <CardTitle>Бренд не найден</CardTitle>
              <CardDescription>
                Такой карточки не существует или у вас больше нет к ней доступа.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center">
              <Button asChild>
                <Link to={PATHS.BRANDS}>Перейти к брендам</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};
