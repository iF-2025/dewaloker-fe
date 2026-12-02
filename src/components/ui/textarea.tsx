import type * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn("min-w-0 resize-y disabled:cursor-not-allowed disabled:opacity-65", className)}
      {...props}
    />
  );
}

export { Textarea };
