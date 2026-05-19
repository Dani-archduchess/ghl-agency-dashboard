import { HTMLAttributes } from "react";

import { cn, statusClass } from "../../lib/utils";

export function Badge({ className, children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium capitalize ring-1", statusClass(String(children)), className)} {...props}>
      {String(children).replace("_", " ")}
    </span>
  );
}
