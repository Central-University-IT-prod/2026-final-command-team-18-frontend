import { X } from "lucide-react";
import { type KeyboardEvent, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

type TagsInputProps = {
  value: string[];
  onChange: (nextValue: string[]) => void;
  placeholder?: string;
};

export const TagsInput = ({
  value,
  onChange,
  placeholder = "Введите ключевое слово и нажмите Enter",
}: TagsInputProps) => {
  const [draft, setDraft] = useState("");

  const commitDraft = () => {
    const nextKeyword = draft.trim();
    if (!nextKeyword) {
      return;
    }

    if (value.includes(nextKeyword)) {
      setDraft("");
      return;
    }

    onChange([...value, nextKeyword]);
    setDraft("");
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitDraft();
      return;
    }

    if (event.key === "Backspace" && !draft && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };

  const removeTag = (e: React.MouseEvent<HTMLButtonElement>,indexToRemove: number) => {
    e.preventDefault();
    onChange(value.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="rounded-2xl border border-input bg-transparent mt-1  px-3 py-3 shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
      <div className="flex flex-wrap gap-2">
        {value.map((tag, index) => (
          <Badge key={`${tag}-${index}`} className="gap-1.5 pr-1">
            <span>{tag}</span>
            <button
              type="button"
              onClick={(e) => removeTag(e,index)}
              className="rounded-full p-0.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-900"
              aria-label={`Удалить ${tag}`}
            >
              <X className="size-3" />
            </button>
          </Badge>
        ))}
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commitDraft}
          placeholder={value.length === 0 ? placeholder : ""}
          className="h-7 min-w-40 flex-1 border-0 bg-transparent p-0 text-sm shadow-none focus-visible:border-0 focus-visible:ring-0"
        />
      </div>
    </div>
  );
};
