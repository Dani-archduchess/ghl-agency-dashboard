import { useEffect } from "react";

import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { Td, Th, Table } from "../components/ui/table";
import { formatDate } from "../lib/utils";
import { useDashboardStore } from "../stores/dashboardStore";

export function TicketsPage() {
  const { tickets, loadDashboard, setTicketStatus } = useDashboardStore();
  useEffect(() => void loadDashboard(), [loadDashboard]);
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <thead>
            <tr><Th>Request</Th><Th>Client</Th><Th>Funnel</Th><Th>Priority</Th><Th>Status</Th><Th>Created</Th><Th></Th></tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id}>
                <Td className="max-w-xl">{ticket.request}</Td>
                <Td>{ticket.clientName}</Td>
                <Td>{ticket.funnelName ?? "General"}</Td>
                <Td><Badge>{ticket.priority}</Badge></Td>
                <Td><Badge>{ticket.status}</Badge></Td>
                <Td>{formatDate(ticket.createdAt)}</Td>
                <Td>
                  {ticket.status !== "done" && <Button className="h-8 px-3" onClick={() => setTicketStatus(ticket.id, ticket.status === "pending" ? "in_progress" : "done")}>Advance</Button>}
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </CardContent>
    </Card>
  );
}
