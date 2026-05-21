import { Activity, Blocks, CheckCircle2, Clock, Users } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";

import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Td, Th, Table } from "../components/ui/table";
import { formatDate } from "../lib/utils";
import { useDashboardStore } from "../stores/dashboardStore";

export function DashboardPage() {
  const { funnels, clients, tickets, loadDashboard } = useDashboardStore();
  useEffect(() => void loadDashboard(), [loadDashboard]);

  const stats = [
    { label: "Funnels", value: funnels.length, icon: Blocks },
    { label: "Active Clients", value: clients.filter((c) => c.status === "active").length, icon: Users },
    { label: "Pending Tickets", value: tickets.filter((t) => t.status === "pending").length, icon: Clock },
    { label: "Completed", value: tickets.filter((t) => t.status === "done").length, icon: CheckCircle2 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <div className="text-sm text-slate-500">{stat.label}</div>
                <div className="mt-2 text-3xl font-semibold">{stat.value}</div>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-md bg-blue-50 text-primary">
                <stat.icon size={20} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Funnels</CardTitle>
          <Activity size={18} className="text-slate-400" />
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Client</Th>
                <Th>Status</Th>
                <Th>Steps</Th>
                <Th>Updated</Th>
              </tr>
            </thead>
            <tbody>
              {funnels.length === 0 ? (
                <tr><Td colSpan={5} className="py-10 text-center text-slate-500">No funnels yet. Get started by creating one.</Td></tr>
              ) : funnels.map((funnel) => (
                <tr key={funnel.id}>
                  <Td>
                    <Link className="font-medium text-primary" to={`/funnels/${funnel.id}`}>
                      {funnel.name}
                    </Link>
                  </Td>
                  <Td>{funnel.clientName}</Td>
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
