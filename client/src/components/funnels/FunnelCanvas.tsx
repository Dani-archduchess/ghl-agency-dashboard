import { ArrowRight, CalendarDays, CreditCard, FileText, MousePointerClick, Sparkles, ThumbsUp } from "lucide-react";

import type { FunnelStep } from "../../types";

const icons = {
  landing: FileText,
  optin: MousePointerClick,
  upsell: Sparkles,
  downsell: Sparkles,
  thankyou: ThumbsUp,
  booking: CalendarDays,
  checkout: CreditCard,
};

export function FunnelCanvas({ steps, selectedStepId, onSelect }: { steps: FunnelStep[]; selectedStepId?: string; onSelect: (step: FunnelStep) => void }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-slate-50 p-6">
      <div className="flex min-w-max items-center gap-4">
        {steps.map((step, index) => {
          const Icon = icons[step.type];
          return (
            <div key={step.id} className="flex items-center gap-4">
              <button
                onClick={() => onSelect(step)}
                className={`w-48 rounded-lg border bg-white p-4 text-left shadow-panel transition ${selectedStepId === step.id ? "border-primary ring-2 ring-blue-100" : "border-border hover:border-blue-300"}`}
              >
                <div className="flex items-center justify-between">
                  <div className="grid h-9 w-9 place-items-center rounded-md bg-blue-50 text-primary">
                    <Icon size={18} />
                  </div>
                  <span className="text-xs font-semibold text-slate-400">#{step.order}</span>
                </div>
                <div className="mt-4 font-semibold text-slate-950">{step.name}</div>
                <div className="mt-1 text-xs capitalize text-slate-500">{step.type}</div>
              </button>
              {index < steps.length - 1 && <ArrowRight className="text-slate-300" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
