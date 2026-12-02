import type * as React from "react";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <span className="relative block min-w-0" data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        className={cn("appearance-none disabled:opacity-65", className)}
        {...props}
      />
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-70"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </span>
  );
}

export { NativeSelect };
