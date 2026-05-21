import { Edit, Layers, Plus, Save, Trash2 } from "lucide-react";
import { FormEvent, KeyboardEvent, MouseEvent, useEffect, useMemo, useState } from "react";

import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Input, Textarea } from "../components/ui/input";
import { useDashboardStore } from "../stores/dashboardStore";
import type { FunnelTemplate, TemplateCategory } from "../types";

const TEMPLATE_CATEGORIES: TemplateCategory[] = ["lead_gen", "booking", "ecom", "product_launch", "custom"];

interface TemplateFormStep {
  key?: string | null;
  name: string;
  order: number;
  description: string;
  agentInstructions: string;
}

interface TemplateFormState {
  name: string;
  description: string;
  category: TemplateCategory;
  steps: TemplateFormStep[];
  defaultConfig: Record<string, unknown>;
}

function blankStep(order: number): TemplateFormStep {
  return { name: "", order, description: "", agentInstructions: "" };
}

function emptyTemplateForm(): TemplateFormState {
  return { name: "", description: "", category: "custom", steps: [blankStep(1)], defaultConfig: {} };
}

function formFromTemplate(template: FunnelTemplate): TemplateFormState {
  return {
    name: template.name,
    description: template.description,
    category: template.category,
    defaultConfig: template.defaultConfig,
    steps: template.steps.map((step, index) => ({
      key: step.key,
      name: step.name,
      order: step.order ?? index + 1,
      description: step.description,
      agentInstructions: step.agent_instructions,
    })),
  };
}

function TemplateEditorDialog({
  open,
  mode,
  initialTemplate,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  mode: "create" | "edit";
  initialTemplate?: FunnelTemplate;
  onOpenChange: (open: boolean) => void;
  onSubmit: (payload: TemplateFormState) => Promise<void>;
}) {
  const [form, setForm] = useState<TemplateFormState>(emptyTemplateForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm(initialTemplate ? formFromTemplate(initialTemplate) : emptyTemplateForm());
    setError("");
  }, [initialTemplate, open]);

  function updateStep(index: number, patch: Partial<TemplateFormStep>) {
    setForm((current) => ({
      ...current,
      steps: current.steps.map((step, stepIndex) => (stepIndex === index ? { ...step, ...patch } : step)),
    }));
  }

  function addStep() {
    setForm((current) => ({ ...current, steps: [...current.steps, blankStep(current.steps.length + 1)] }));
  }

  function removeStep(index: number) {
    setForm((current) => ({
      ...current,
      steps: current.steps.filter((_, stepIndex) => stepIndex !== index).map((step, stepIndex) => ({ ...step, order: stepIndex + 1 })),
    }));
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await onSubmit(form);
      onOpenChange(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Template could not be saved.");
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] w-[min(760px,calc(100vw-32px))] overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <DialogTitle className="text-base font-semibold">{mode === "create" ? "Create Template" : "Edit Template"}</DialogTitle>
        </div>
        <form onSubmit={handleSubmit} className="max-h-[calc(90vh-65px)] space-y-4 overflow-y-auto p-5">
          {error ? <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor={`${mode}-template-name`}>Template Name</label>
            <Input id={`${mode}-template-name`} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Template name" required />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor={`${mode}-template-description`}>Description</label>
            <Textarea id={`${mode}-template-description`} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe when to use this template" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700" htmlFor={`${mode}-template-category`}>Category</label>
            <select id={`${mode}-template-category`} className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as TemplateCategory })}>
              {TEMPLATE_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Steps</h3>
              <Button type="button" onClick={addStep} className="h-9 bg-slate-900 px-3 hover:bg-slate-700"><Plus size={15} /> Add Step</Button>
            </div>
            {form.steps.map((step, index) => (
              <div key={index} className="space-y-3 rounded-md border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-medium text-slate-700">Step {index + 1}</div>
                  {form.steps.length > 1 ? (
                    <Button type="button" onClick={() => removeStep(index)} className="h-8 bg-red-600 px-3 hover:bg-red-700"><Trash2 size={14} /> Remove Step</Button>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor={`${mode}-step-${index}-name`}>Name</label>
                  <Input id={`${mode}-step-${index}-name`} value={step.name} onChange={(event) => updateStep(index, { name: event.target.value })} placeholder="e.g. Product & Market Research" required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor={`${mode}-step-${index}-desc`}>Description</label>
                  <Textarea id={`${mode}-step-${index}-desc`} className="min-h-[60px]" value={step.description} onChange={(event) => updateStep(index, { description: event.target.value })} placeholder="Describe what this step accomplishes" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor={`${mode}-step-${index}-instructions`}>Agent Instructions</label>
                  <Textarea id={`${mode}-step-${index}-instructions`} className="min-h-[60px] font-mono text-xs" value={step.agentInstructions} onChange={(event) => updateStep(index, { agentInstructions: event.target.value })} placeholder="Step-by-step directions for the agent to complete this step" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex justify-end">
            <Button type="submit">{mode === "create" ? "Create Template" : "Update Template"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TemplatesPage() {
  const { funnels, templates, loadDashboard, createTemplate, updateTemplate, deleteTemplate } = useDashboardStore();
  const [saveOpen, setSaveOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<FunnelTemplate | undefined>();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | undefined>();
  const [funnelId, setFunnelId] = useState("");
  const [name, setName] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => void loadDashboard(), [loadDashboard]);

  const selectedTemplate = useMemo(
    () => templates.find((template) => template.id === selectedTemplateId) ?? templates[0],
    [selectedTemplateId, templates],
  );

  async function onSaveFunnelSubmit(event: FormEvent) {
    event.preventDefault();
    await createTemplate({ funnelId, name });
    setSaveOpen(false);
    setFunnelId("");
    setName("");
  }

  async function onCreateTemplate(payload: TemplateFormState) {
    await createTemplate({
      name: payload.name,
      description: payload.description,
      category: payload.category,
      steps: payload.steps.map((step, index) => ({
        key: step.key ?? `step_${index + 1}`,
        name: step.name,
        order: index + 1,
        description: step.description,
        agent_instructions: step.agentInstructions,
      })),
      defaultConfig: payload.defaultConfig,
    });
  }

  async function onUpdateTemplate(payload: TemplateFormState) {
    if (!editingTemplate) return;
    await updateTemplate(editingTemplate.id, {
      name: payload.name,
      description: payload.description,
      category: payload.category,
      steps: payload.steps.map((step, index) => ({
        key: step.key ?? `step_${index + 1}`,
        name: step.name,
        order: index + 1,
        description: step.description,
        agent_instructions: step.agentInstructions,
      })),
      defaultConfig: payload.defaultConfig,
    });
    setSelectedTemplateId(editingTemplate.id);
    setEditingTemplate(undefined);
  }

  function openEditor(template: FunnelTemplate, event?: MouseEvent<HTMLButtonElement>) {
    event?.stopPropagation();
    setEditingTemplate(template);
  }

  function onTemplateKeyDown(template: FunnelTemplate, event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedTemplateId(template.id);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTemplate(id);
    } catch (err) {
      console.error("Failed to delete template:", err);
    }
    setConfirmDelete(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Templates</h2>
          <p className="mt-1 text-sm text-slate-500">Playbooks for building product sales funnels step by step.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setSaveOpen(true)}><Save size={16} /> Save Current Funnel as Template</Button>
          <Button onClick={() => setCreateOpen(true)} className="bg-slate-900 hover:bg-slate-700"><Plus size={16} /> Create Template</Button>
        </div>
      </div>
      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <div className="border-b border-border px-5 py-4">
            <DialogTitle className="text-base font-semibold">Save Funnel as Template</DialogTitle>
          </div>
          <form onSubmit={onSaveFunnelSubmit} className="space-y-4 p-5">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="save-template-funnel">Funnel</label>
              <select id="save-template-funnel" className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" value={funnelId} onChange={(event) => setFunnelId(event.target.value)} required>
                <option value="">Funnel</option>
                {funnels.map((funnel) => <option key={funnel.id} value={funnel.id}>{funnel.name}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="save-template-name">Template Name</label>
              <Input id="save-template-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Template name" required />
            </div>
            <div className="flex justify-end">
              <Button type="submit">Save Template</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <DialogContent>
          <div className="border-b border-border px-5 py-4">
            <DialogTitle className="text-base font-semibold">Delete Template</DialogTitle>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-sm text-slate-600">
              Are you sure you want to delete this template? Existing funnels that used this template will not be affected.
            </p>
            <div className="flex justify-end gap-3">
              <Button className="bg-white text-slate-700 border border-border hover:bg-slate-50" onClick={() => setConfirmDelete(null)}>Cancel</Button>
              <Button
                className="bg-red-600 text-white hover:bg-red-700"
                onClick={() => confirmDelete && handleDelete(confirmDelete)}
              >
                Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <TemplateEditorDialog open={createOpen} mode="create" onOpenChange={setCreateOpen} onSubmit={onCreateTemplate} />
      <TemplateEditorDialog open={Boolean(editingTemplate)} mode="edit" initialTemplate={editingTemplate} onOpenChange={(open) => !open && setEditingTemplate(undefined)} onSubmit={onUpdateTemplate} />
      {templates.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-slate-500">No templates yet. Save a funnel as a template or create one manually.</CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-3">
            {templates.map((template) => (
              <Card
                key={template.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedTemplateId(template.id)}
                onKeyDown={(event) => onTemplateKeyDown(template, event)}
                className={template.id === selectedTemplate?.id ? "border-primary ring-2 ring-blue-100" : "cursor-pointer transition hover:border-primary"}
              >
                <CardContent>
                  <div className="flex items-start justify-between gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-md bg-blue-50 text-primary"><Layers size={18} /></div>
                    <div className="flex items-center gap-2">
                      <Badge>{template.category}</Badge>
                      <Button type="button" onClick={(event) => openEditor(template, event)} className="h-8 bg-slate-900 px-3 hover:bg-slate-700"><Edit size={14} /> Edit</Button>
                      <button
                        type="button"
                        className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete template"
                        onClick={(event) => { event.stopPropagation(); setConfirmDelete(template.id); }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <h2 className="mt-4 text-lg font-semibold">{template.name}</h2>
                  <p className="mt-2 min-h-10 text-sm text-slate-500">{template.description}</p>
                  <div className="mt-4 text-sm font-medium text-slate-700">{template.steps.length} steps</div>
                </CardContent>
              </Card>
            ))}
          </div>
          {selectedTemplate ? (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle>{selectedTemplate.name}</CardTitle>
                    <p className="mt-1 text-sm text-slate-500">{selectedTemplate.description}</p>
                  </div>
                  <Badge>{selectedTemplate.category}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedTemplate.steps.map((step, index) => (
                  <div key={`${step.key ?? step.name}-${index}`} className="rounded-md border border-border p-4">
                    <h3 className="font-medium text-slate-900">{index + 1}. {step.name}</h3>
                    {step.description ? <p className="mt-2 text-sm text-slate-600">{step.description}</p> : null}
                    {step.agent_instructions ? (
                      <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-xs text-slate-600">{step.agent_instructions}</pre>
                    ) : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </>
      )}
    </div>
  );
}
