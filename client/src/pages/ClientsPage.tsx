import { ExternalLink } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";

import { Badge } from "../components/ui/badge";
import { Card, CardContent } from "../components/ui/card";
import { Td, Th, Table } from "../components/ui/table";
import { useDashboardStore } from "../stores/dashboardStore";

export function ClientsPage() {
  const { clients, loadDashboard } = useDashboardStore();
  useEffect(() => void loadDashboard(), [loadDashboard]);
  return (
    <Card>
      <CardContent className="p-0">
        <Table>
          <thead>
            <tr><Th>Company</Th><Th>Contact</Th><Th>Subaccount</Th><Th>Status</Th><Th>Portal</Th></tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id}>
                <Td className="font-medium">{client.companyName}</Td>
                <Td>{client.name}</Td>
                <Td className="font-mono text-xs text-slate-500">{client.subaccountId}</Td>
                <Td><Badge>{client.status}</Badge></Td>
                <Td><Link className="inline-flex items-center gap-2 text-primary" to={`/client/${client.id}`}><ExternalLink size={15} /> Open</Link></Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </CardContent>
    </Card>
  );
}
