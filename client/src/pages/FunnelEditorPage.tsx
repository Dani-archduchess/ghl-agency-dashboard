import { Check, Edit3, Save, X } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { FunnelCanvas } from "../components/funnels/FunnelCanvas";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input, Textarea } from "../components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { api } from "../lib/api";
import { useDashboardStore } from "../stores/dashboardStore";
import type { FunnelStatus, FunnelStep, FunnelStepAnalytics, StepStatus } from "../types";

const STATUS_OPTIONS: StepStatus[] = ["pending", "in_progress", "completed", "failed"];
const FUNNEL_STATUS_OPTIONS: FunnelStatus[] = ["draft", "active", "paused", "complete"];

const statusColors: Record<string, string> = {
  pending: "bg-slate-100 text-slate-700",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
};

export function FunnelEditorPage() {
  const { id = "" } = useParams();
  const { activeFunnel, loadFunnel, updateFunnel, updateFunnelStep } = useDashboardStore();
  const [selected, setSelected] = useState<FunnelStep | undefined>();
  const [notes, setNotes] = useState("");
  const [stepStatus, setStepStatus] = useState<StepStatus>("pending");
  const [tab, setTab] = useState("analytics");
  const [analytics, setAnalytics] = useState<FunnelStepAnalytics[]>([]);
  const [editingName, setEditingName] = useState(false);
  const [funnelName, setFunnelName] = useState("");

  useEffect(() => void loadFunnel(id), [id, loadFunnel]);
  useEffect(() => {
    void api.funnelAnalytics(id).then((response) => setAnalytics(response.analytics));
  }, [id]);
  useEffect(() => {
    const first = activeFunnel?.steps[0];
    setSelected(first);
    setNotes(first?.notes ?? "");
    setStepStatus((first?.status as StepStatus) ?? "pending");
    setFunnelName(activeFunnel?.name ?? "");
  }, [activeFunnel?.id]);

  if (!activeFunnel) return <div className="text-sm text-slate-500">Loading funnel...</div>;

  async function saveStep() {
    if (!selected || !activeFunnel) return;
    await updateFunnelStep(activeFunnel.id, selected.id, {
      status: stepStatus,
      notes: notes || undefined,
    });
  }

  function selectStep(step: FunnelStep) {
    setSelected(step);
    setNotes(step.notes ?? "");
    setStepStatus((step.status as StepStatus) ?? "pending");
  }

  async function saveName(event: FormEvent) {
    event.preventDefault();
    if (!activeFunnel) return;
    const trimmed = funnelName.trim();
    if (!trimmed || trimmed === activeFunnel.name) {
      setFunnelName(activeFunnel.name);
      setEditingName(false);
      return;
    }
    await updateFunnel(activeFunnel.id, { name: trimmed });
    setEditingName(false);
  }

  const progress = activeFunnel.steps.length
    ? Math.round((activeFunnel.steps.filter((s) => s.status === "completed").length / activeFunnel.steps.length) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            {editingName ? (
              <form onSubmit={saveName} className="flex items-center gap-2">
                <Input className="h-9 w-80 text-base font-semibold" value={funnelName} onChange={(event) => setFunnelName(event.target.value)} autoFocus required />
                <Button type="submit" className="h-9 px-3"><Check size={16} /></Button>
                <Button type="button" className="h-9 bg-slate-100 px-3 text-slate-700 hover:bg-slate-200" onClick={() => { setFunnelName(activeFunnel.name); setEditingName(false); }}><X size={16} /></Button>
              </form>
            ) : (
              <button type="button" className="flex items-center gap-2 rounded-md text-left hover:text-primary" onClick={() => setEditingName(true)}>
                <h2 className="text-2xl font-semibold">{activeFunnel.name}</h2>
                <Edit3 size={16} className="text-slate-400" />
              </button>
            )}
            <Badge>{activeFunnel.status}</Badge>
            <span className="text-sm text-slate-500">{progress}% complete</span>
          </div>
          <p className="mt-1 text-sm text-slate-500">{activeFunnel.clientName} · {activeFunnel.subaccountId}</p>
        </div>
        <select
          className="h-9 rounded-md border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100"
          value={activeFunnel.status}
          onChange={(e) => updateFunnel(activeFunnel.id, { status: e.target.value })}
        >
          {FUNNEL_STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <FunnelCanvas steps={activeFunnel.steps} selectedStepId={selected?.id} onSelect={selectStep} />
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
                  <div key={row.stepId} className="grid grid-cols-[180px_1fr_130px] items-center gap-3">
                    <div className="text-sm font-medium">{row.stepName}</div>
                    <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-primary" style={{ width: `${row.conversionRate}%` }} /></div>
                    <div className="text-right text-sm text-slate-500">{row.conversionRate}% · {row.views} views</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="steps">
            <Card>
              <CardHeader><CardTitle>Steps</CardTitle></CardHeader>
              <CardContent className="space-y-2">
                {activeFunnel.steps.map((step) => (
                  <button
                    key={step.id}
                    onClick={() => selectStep(step)}
                    className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left text-sm hover:bg-slate-50 ${selected?.id === step.id ? "border-primary bg-blue-50" : "border-border"}`}
                  >
                    <div>
                      <span className="font-medium">{step.name}</span>
                      {step.description ? <p className="mt-0.5 text-xs text-slate-500">{step.description.slice(0, 80)}{step.description.length > 80 ? "..." : ""}</p> : null}
                    </div>
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[step.status] ?? statusColors.pending}`}>{step.status}</span>
                  </button>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        <Card>
          <CardHeader><CardTitle>Step Editor</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {selected ? (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Name</label>
                  <Input value={selected.name} readOnly />
                </div>
                {selected.description ? (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Description</label>
                    <p className="text-sm text-slate-600">{selected.description}</p>
                  </div>
                ) : null}
                {selected.agent_instructions ? (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Agent Instructions</label>
                    <pre className="overflow-x-auto whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-xs text-slate-600">{selected.agent_instructions}</pre>
                  </div>
                ) : null}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Status</label>
                  <select className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" value={stepStatus} onChange={(event) => setStepStatus(event.target.value as StepStatus)}>
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Notes</label>
                  <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add notes about this step..." className="min-h-[100px]" />
                </div>
                <Button onClick={saveStep} className="w-full"><Save size={16} /> Save Step</Button>
              </>
            ) : (
              <p className="text-sm text-slate-400">Select a step to edit.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
