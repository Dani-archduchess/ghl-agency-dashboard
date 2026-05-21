import { ArrowRight, Layers } from "lucide-react";

import { Badge } from "../ui/badge";
import type { FunnelStep } from "../../types";

const statusColors: Record<string, string> = {
  pending: "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
};

export function FunnelCanvas({ steps, selectedStepId, onSelect }: { steps: FunnelStep[]; selectedStepId?: string; onSelect: (step: FunnelStep) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-slate-50 p-6">
      <div className="flex min-w-max items-center gap-4">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center gap-4">
            <button
              onClick={() => onSelect(step)}
              className={`w-48 rounded-lg border bg-white p-4 text-left shadow-panel transition ${selectedStepId === step.id ? "border-primary ring-2 ring-blue-100" : "border-border hover:border-blue-300"}`}
            >
              <div className="flex items-center justify-between">
                <div className="grid h-9 w-9 place-items-center rounded-md bg-blue-50 text-primary">
                  <Layers size={18} />
                </div>
                <span className="text-xs font-semibold text-slate-400">#{step.order}</span>
              </div>
              <div className="mt-4 font-semibold text-slate-950">{step.name}</div>
              <div className="mt-2">
                <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[step.status] ?? statusColors.pending}`}>{step.status}</span>
              </div>
            </button>
            {index < steps.length - 1 && <ArrowRight className="text-slate-300" />}
          </div>
        ))}
      </div>
    </div>
  );
}
