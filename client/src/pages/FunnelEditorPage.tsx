import { Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { FunnelCanvas } from "../components/funnels/FunnelCanvas";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input, Textarea } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { useDashboardStore } from "../stores/dashboardStore";
import type { FunnelStep } from "../types";

export function FunnelEditorPage() {
  const { id = "" } = useParams();
  const { activeFunnel, loadFunnel, updateFunnel } = useDashboardStore();
  const [selected, setSelected] = useState<FunnelStep | undefined>();
  const [configText, setConfigText] = useState("{}");
  const [tab, setTab] = useState("analytics");

  useEffect(() => void loadFunnel(id), [id, loadFunnel]);
  useEffect(() => {
    const first = activeFunnel?.steps[0];
    setSelected(first);
    setConfigText(JSON.stringify(first?.config ?? {}, null, 2));
  }, [activeFunnel?.id]);

  const analytics = useMemo(() => activeFunnel?.steps.map((step, index) => ({ step: step.name, views: 1000 - index * 135, conversion: Math.max(18, 62 - index * 8) })) ?? [], [activeFunnel]);

  if (!activeFunnel) return <div className="text-sm text-slate-500">Loading funnel...</div>;

  async function saveStep() {
    if (!selected || !activeFunnel) return;
    await updateFunnel(activeFunnel.id, { steps: { [selected.id]: { config: JSON.parse(configText) } } });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold">{activeFunnel.name}</h2>
            <Badge>{activeFunnel.status}</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-500">{activeFunnel.clientName} · {activeFunnel.subaccountId}</p>
        </div>
        <Button onClick={() => updateFunnel(activeFunnel.id, { status: activeFunnel.status === "active" ? "paused" : "active" })}>
          {activeFunnel.status === "active" ? "Pause" : "Activate"}
        </Button>
      </div>
      <FunnelCanvas steps={activeFunnel.steps} selectedStepId={selected?.id} onSelect={(step) => { setSelected(step); setConfigText(JSON.stringify(step.config, null, 2)); }} />
      <div className="grid grid-cols-[1fr_360px] gap-6">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="steps">Steps</TabsTrigger>
          </TabsList>
          <TabsContent value="analytics">
            <Card>
              <CardHeader><CardTitle>Step Analytics</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {analytics.map((row) => (
                  <div key={row.step} className="grid grid-cols-[180px_1fr_70px] items-center gap-3">
                    <div className="text-sm font-medium">{row.step}</div>
                    <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-primary" style={{ width: `${row.conversion}%` }} /></div>
                    <div className="text-right text-sm text-slate-500">{row.conversion}%</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="steps">
            <Card>
              <CardHeader><CardTitle>Step Configuration</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {activeFunnel.steps.map((step) => (
                  <button key={step.id} onClick={() => { setSelected(step); setConfigText(JSON.stringify(step.config, null, 2)); }} className="flex w-full items-center justify-between rounded-md border border-border px-3 py-2 text-left text-sm hover:bg-slate-50">
                    <span>{step.name}</span>
                    <span className="capitalize text-slate-500">{step.type}</span>
                  </button>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        <Card>
          <CardHeader><CardTitle>Step Editor</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Input value={selected?.name ?? ""} readOnly />
            <Textarea value={configText} onChange={(event) => setConfigText(event.target.value)} className="min-h-72 font-mono text-xs" />
            <Button onClick={saveStep} className="w-full"><Save size={16} /> Save Step</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
