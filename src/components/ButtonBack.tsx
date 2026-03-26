import type { ComponentProps, FC } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { PATHS } from "@/config/paths";
import { Button } from "@/components/ui/button";

type ButtonProps = ComponentProps<"button">;

interface PropsCancelButton {
  path?: string;
  variant?:
    | "link"
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "destructive"
    | null;
}

export const ButtonBack: FC<PropsCancelButton & ButtonProps> = ({
  path = PATHS.BRANDS,
  variant = "outline",
  className,
  type = "button",
  ...props
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate(path);
  };

  return (
    <Button
      aria-label="Назад"
      className={`size-11 rounded-full p-0 ${className ?? ""}`}
      onClick={handleClick}
      type={type}
      variant={variant}
      {...props}
    >
      <ArrowLeft className="size-5" />
    </Button>
  );
};
