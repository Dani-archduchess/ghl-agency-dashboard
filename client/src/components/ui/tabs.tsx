import * as TabsPrimitive from "@radix-ui/react-tabs";
import { ReactNode } from "react";

import { cn } from "../../lib/utils";

export function Tabs({ value, onValueChange, children }: { value: string; onValueChange: (value: string) => void; children: ReactNode }) {
  return <TabsPrimitive.Root value={value} onValueChange={onValueChange}>{children}</TabsPrimitive.Root>;
}

export function TabsList({ children }: { children: ReactNode }) {
  return <TabsPrimitive.List className="inline-flex rounded-md border border-border bg-white p-1 shadow-panel">{children}</TabsPrimitive.List>;
}

export function TabsTrigger({ value, children }: { value: string; children: ReactNode }) {
  return (
    <TabsPrimitive.Trigger value={value} className="rounded px-3 py-1.5 text-sm font-medium text-slate-500 data-[state=active]:bg-blue-50 data-[state=active]:text-primary">
      {children}
    </TabsPrimitive.Trigger>
  );
}

export function TabsContent({ value, className, children }: { value: string; className?: string; children: ReactNode }) {
  return <TabsPrimitive.Content value={value} className={cn("mt-4", className)}>{children}</TabsPrimitive.Content>;
}
