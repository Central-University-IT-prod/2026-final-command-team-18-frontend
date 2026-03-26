import { Search } from "lucide-react";

import { Input } from "@/components/ui/input";

type SearchTopicProps = {
  onValueChange: (value: string) => void;
  value: string;
};

export function SearchTopic({ onValueChange, value }: SearchTopicProps) {
  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        className="h-11 rounded-2xl border-input bg-background pl-10 text-sm shadow-none placeholder:text-muted-foreground"
        onChange={(event) => onValueChange(event.target.value)}
        placeholder="Поиск по темам"
        type="search"
        value={value}
      />
    </div>
  );
}
