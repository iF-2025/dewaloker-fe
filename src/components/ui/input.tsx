import type * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn("min-w-0 disabled:cursor-not-allowed disabled:opacity-65", className)}
      {...props}
    />
  );
}

export { Input };
