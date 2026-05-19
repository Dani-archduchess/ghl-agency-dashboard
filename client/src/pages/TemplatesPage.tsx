import { Layers } from "lucide-react";
import { useEffect } from "react";

import { Badge } from "../components/ui/badge";
import { Card, CardContent } from "../components/ui/card";
import { useDashboardStore } from "../stores/dashboardStore";

export function TemplatesPage() {
  const { templates, loadDashboard } = useDashboardStore();
  useEffect(() => void loadDashboard(), [loadDashboard]);
  return (
    <div className="grid grid-cols-3 gap-4">
      {templates.map((template) => (
        <Card key={template.id}>
          <CardContent>
            <div className="flex items-start justify-between">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-blue-50 text-primary"><Layers size={18} /></div>
              <Badge>{template.category}</Badge>
            </div>
            <h2 className="mt-4 text-lg font-semibold">{template.name}</h2>
            <p className="mt-2 text-sm text-slate-500">{template.description}</p>
            <div className="mt-4 text-sm font-medium text-slate-700">{template.steps.length} steps</div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
