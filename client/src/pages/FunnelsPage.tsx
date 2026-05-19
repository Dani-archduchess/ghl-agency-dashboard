import { Plus } from "lucide-react";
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
  const { funnels, clients, templates, loadDashboard, createFunnel } = useDashboardStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState("");
  const [templateId, setTemplateId] = useState("lead-gen-v2");

  useEffect(() => void loadDashboard(), [loadDashboard]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await createFunnel({ name, clientId, templateId });
    setOpen(false);
    setName("");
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
          <div className="p-5">
            <form onSubmit={onSubmit} className="grid grid-cols-[1fr_220px_220px_auto] gap-3">
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Funnel name" required />
              <select className="h-10 rounded-md border border-border px-3 text-sm" value={clientId} onChange={(e) => setClientId(e.target.value)} required>
                <option value="">Client</option>
                {clients.map((client) => <option key={client.id} value={client.id}>{client.companyName}</option>)}
              </select>
              <select className="h-10 rounded-md border border-border px-3 text-sm" value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                {templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
              </select>
              <Button type="submit">Create</Button>
            </form>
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
              </tr>
            </thead>
            <tbody>
              {funnels.map((funnel) => (
                <tr key={funnel.id}>
                  <Td><Link className="font-medium text-primary" to={`/funnels/${funnel.id}`}>{funnel.name}</Link></Td>
                  <Td>{funnel.clientName}</Td>
                  <Td className="font-mono text-xs text-slate-500">{funnel.subaccountId}</Td>
                  <Td><Badge>{funnel.status}</Badge></Td>
                  <Td>{funnel.steps}</Td>
                  <Td>{formatDate(funnel.updatedAt)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
