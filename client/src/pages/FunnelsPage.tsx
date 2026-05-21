import { Plus, Trash2, CheckCircle } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Td, Th, Table } from "../components/ui/table";
import { formatDate } from "../lib/utils";
import { useDashboardStore } from "../stores/dashboardStore";

export function FunnelsPage() {
  const { funnels, clients, templates, loadDashboard, createFunnel, deleteFunnel, updateFunnel } = useDashboardStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => void loadDashboard(), [loadDashboard]);

  useEffect(() => {
    if (templates.length > 0 && !templateId) {
      setTemplateId(templates[0].id);
    }
  }, [templates, templateId]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      await createFunnel({ name, clientId, templateId });
      setOpen(false);
      setName("");
    } catch (err) {
      console.error("Failed to create funnel:", err);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteFunnel(id);
    } catch (err) {
      console.error("Failed to delete funnel:", err);
    }
    setConfirmDelete(null);
  }

  async function handleComplete(id: string) {
    try {
      await updateFunnel(id, { status: "complete" });
    } catch (err) {
      console.error("Failed to complete funnel:", err);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Funnels</h2>
          <p className="mt-1 text-sm text-slate-500">Build and manage GoHighLevel funnels across client subaccounts.</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus size={16} /> New Funnel</Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <div className="border-b border-border px-5 py-4">
            <DialogTitle className="text-base font-semibold">Create From Template</DialogTitle>
          </div>
          <form onSubmit={onSubmit} className="space-y-4 p-5">
            <p className="text-sm text-slate-500">Choose a name, client, and template to create a new funnel.</p>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="funnel-name">Funnel Name</label>
              <Input id="funnel-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Funnel name" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="funnel-client">Client</label>
                <select id="funnel-client" className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" value={clientId} onChange={(e) => setClientId(e.target.value)} required>
                  <option value="">Client</option>
                  {clients.map((client) => <option key={client.id} value={client.id}>{client.companyName}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="funnel-template">Template</label>
                <select id="funnel-template" className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                  {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
                </select>
              </div>
            </div>
            <Button type="submit" className="w-full">Create</Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <DialogContent>
          <div className="border-b border-border px-5 py-4">
            <DialogTitle className="text-base font-semibold">Delete Funnel</DialogTitle>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-sm text-slate-600">
              Are you sure you want to delete this funnel? All steps and progress will be permanently removed.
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
      <Card>
        <CardContent className="p-0">
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Client</Th>
                <Th>Subaccount</Th>
                <Th>Status</Th>
                <Th>Steps</Th>
                <Th>Updated</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {funnels.length === 0 ? (
                <tr><Td colSpan={7} className="py-10 text-center text-slate-500">No funnels yet. Create your first funnel.</Td></tr>
              ) : funnels.map((funnel) => (
                <tr key={funnel.id}>
                  <Td><Link className="font-medium text-primary" to={`/funnels/${funnel.id}`}>{funnel.name}</Link></Td>
                  <Td>{funnel.clientName}</Td>
                  <Td className="font-mono text-xs text-slate-500">{funnel.subaccountId}</Td>
                  <Td><Badge>{funnel.status}</Badge></Td>
                  <Td>{funnel.steps}</Td>
                  <Td>{formatDate(funnel.updatedAt)}</Td>
                  <Td>
                    {funnel.status !== "complete" && (
                      <button
                        className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:bg-green-50 hover:text-green-600"
                        title="Mark complete"
                        onClick={() => handleComplete(funnel.id)}
                      >
                        <CheckCircle size={15} />
                      </button>
                    )}
                    <button
                      className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete funnel"
                      onClick={() => setConfirmDelete(funnel.id)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
