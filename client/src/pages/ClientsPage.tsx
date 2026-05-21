import { Plus, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Td, Th, Table } from "../components/ui/table";
import { useDashboardStore } from "../stores/dashboardStore";
import type { ClientStatus } from "../types";

function fmtDate(iso: string | null): string {
  if (!iso) return "\u2014";
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function ClientsPage() {
  const { clients, loadDashboard, createClient, deleteClient } = useDashboardStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subaccountId, setSubaccountId] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<ClientStatus>("onboarding");
  const [tagsInput, setTagsInput] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  useEffect(() => void loadDashboard(), [loadDashboard]);

  function toggleSelect(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (selected.size === clients.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(clients.map((client) => client.id)));
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const tags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    await createClient({
      name,
      companyName,
      phone: phone || undefined,
      email: email || undefined,
      subaccountId,
      password,
      status,
      tags: tags.length ? tags : undefined,
    });
    setOpen(false);
    setName("");
    setCompanyName("");
    setPhone("");
    setEmail("");
    setSubaccountId("");
    setPassword("");
    setStatus("onboarding");
    setTagsInput("");
  }

  async function handleDelete(id: string) {
    try {
      await deleteClient(id);
    } catch (err) {
      console.error("Failed to delete client:", err);
    }
    setConfirmDelete(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Clients</h2>
          <p className="mt-1 text-sm text-slate-500">Manage client access and GoHighLevel subaccounts.</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus size={16} /> Add Client</Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <div className="border-b border-border px-5 py-4">
            <DialogTitle className="text-base font-semibold">Add Client</DialogTitle>
          </div>
          <form onSubmit={onSubmit} className="space-y-4 p-5">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Contact Name" required />
            <Input value={companyName} onChange={(event) => setCompanyName(event.target.value)} placeholder="Business Name" required />
            <Input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="Phone (optional)" />
            <Input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email (optional)" type="email" />
            <Input value={subaccountId} onChange={(event) => setSubaccountId(event.target.value)} placeholder="Subaccount ID" required />
            <Input value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" type="password" minLength={8} required />
            <Input value={tagsInput} onChange={(event) => setTagsInput(event.target.value)} placeholder="Tags (comma separated, e.g. plumbing, local)" />
            <select className="h-10 w-full rounded-md border border-border bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100" value={status} onChange={(event) => setStatus(event.target.value as ClientStatus)}>
              <option value="onboarding">Onboarding</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
            </select>
            <div className="flex justify-end">
              <Button type="submit">Add Client</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirmDelete} onOpenChange={() => setConfirmDelete(null)}>
        <DialogContent>
          <div className="border-b border-border px-5 py-4">
            <DialogTitle className="text-base font-semibold">Delete Client</DialogTitle>
          </div>
          <div className="space-y-4 p-5">
            <p className="text-sm text-slate-600">
              Are you sure you want to delete this client? All associated funnels and tickets will be permanently removed.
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
                <Th className="w-10">
                  <input
                    type="checkbox"
                    checked={clients.length > 0 && selected.size === clients.length}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                  />
                </Th>
                <Th>Client ID</Th>
                <Th>Contact Name</Th>
                <Th>Phone</Th>
                <Th>Email</Th>
                <Th>Business Name</Th>
                <Th>Created</Th>
                <Th>Last Activity</Th>
                <Th>Tags</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 ? (
                <tr><Td colSpan={10} className="py-10 text-center text-slate-500">No clients yet. Add your first client.</Td></tr>
              ) : clients.map((client) => (
                <tr key={client.id} className={selected.has(client.id) ? "bg-blue-50" : undefined}>
                  <Td>
                    <input
                      type="checkbox"
                      checked={selected.has(client.id)}
                      onChange={() => toggleSelect(client.id)}
                      className="h-4 w-4 rounded border-slate-300 accent-slate-900"
                    />
                  </Td>
                  <Td className="font-mono text-xs text-slate-500" title={client.id}>{client.id.length > 12 ? `${client.id.slice(0, 12)}...` : client.id}</Td>
                  <Td>
                    <Link to={`/client/${client.id}`} className="font-medium text-primary hover:underline">
                      {client.name}
                    </Link>
                  </Td>
                  <Td className="text-slate-600">{client.phone || "\u2014"}</Td>
                  <Td className="text-slate-600">{client.email || "\u2014"}</Td>
                  <Td className="font-medium">{client.companyName}</Td>
                  <Td className="text-slate-500">{fmtDate(client.createdAt)}</Td>
                  <Td className="text-slate-500">{fmtDate(client.lastActivityAt)}</Td>
                  <Td>
                    <div className="flex flex-wrap gap-1">
                      {client.tags?.length ? client.tags.map((tag) => <Badge key={tag}>{tag}</Badge>) : <span className="text-slate-400">\u2014</span>}
                    </div>
                  </Td>
                  <Td>
                    <button
                      className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:bg-red-50 hover:text-red-600"
                      title="Delete client"
                      onClick={() => setConfirmDelete(client.id)}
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
