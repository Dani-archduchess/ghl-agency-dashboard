import { Send } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input, Textarea } from "../components/ui/input";
import { api } from "../lib/api";
import type { Client, FunnelDetail, Ticket } from "../types";

export function ClientPortalPage() {
  const { clientId = "" } = useParams();
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [client, setClient] = useState<Client>();
  const [funnels, setFunnels] = useState<FunnelDetail[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [request, setRequest] = useState("");
  const [funnelId, setFunnelId] = useState("");

  async function loadPortal() {
    const data = await api.clientPortal(clientId);
    setClient(data.client);
    setFunnels(data.funnels);
    setTickets(data.tickets);
  }

  useEffect(() => {
    if (authenticated) void loadPortal();
  }, [authenticated, clientId]);

  async function login(event: FormEvent) {
    event.preventDefault();
    const data = await api.clientLogin(clientId, password);
    setClient(data.client);
    setAuthenticated(true);
  }

  async function submitTicket(event: FormEvent) {
    event.preventDefault();
    await api.createTicket({ clientId, funnelId: funnelId || undefined, request, priority: "medium" });
    setRequest("");
    await loadPortal();
  }

  if (!authenticated) {
    return (
      <div className="grid min-h-screen place-items-center bg-background p-6">
        <Card className="w-full max-w-md">
          <CardHeader><CardTitle>Client Portal Login</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={login} className="space-y-4">
              <Input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Password" required />
              <Button className="w-full">Sign in</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-white px-8 py-5">
        <div className="mx-auto max-w-6xl">
          <div className="text-sm text-slate-500">Client roadmap</div>
          <h1 className="text-2xl font-semibold">{client?.companyName}</h1>
        </div>
      </header>
      <main className="mx-auto grid max-w-6xl grid-cols-[1fr_380px] gap-6 p-8">
        <div className="space-y-4">
          {funnels.map((funnel) => (
            <Card key={funnel.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>{funnel.name}</CardTitle>
                <Badge>{funnel.status}</Badge>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-6 gap-2">
                  {funnel.steps.map((step) => (
                    <div key={step.id} className="rounded-md border border-border bg-slate-50 p-3">
                      <div className="text-xs font-semibold text-slate-400">Step {step.order}</div>
                      <div className="mt-1 text-sm font-medium">{step.name}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
          <Card>
            <CardHeader><CardTitle>Request History</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="flex items-start justify-between rounded-md border border-border p-3">
                  <div>
                    <div className="text-sm font-medium">{ticket.request}</div>
                    <div className="mt-1 text-xs text-slate-500">{ticket.funnelName ?? "General request"}</div>
                  </div>
                  <Badge>{ticket.status}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader><CardTitle>Submit Change Request</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={submitTicket} className="space-y-4">
              <select value={funnelId} onChange={(event) => setFunnelId(event.target.value)} className="h-10 w-full rounded-md border border-border px-3 text-sm">
                <option value="">General request</option>
                {funnels.map((funnel) => <option value={funnel.id} key={funnel.id}>{funnel.name}</option>)}
              </select>
              <Textarea value={request} onChange={(event) => setRequest(event.target.value)} placeholder="Describe the change you want..." required />
              <Button className="w-full"><Send size={16} /> Submit Request</Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
