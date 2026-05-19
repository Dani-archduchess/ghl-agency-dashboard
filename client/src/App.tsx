import { Navigate, Route, Routes } from "react-router-dom";

import { DashboardLayout } from "./components/layout/DashboardLayout";
import { ClientPortalPage } from "./pages/ClientPortalPage";
import { ClientsPage } from "./pages/ClientsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { FunnelEditorPage } from "./pages/FunnelEditorPage";
import { FunnelsPage } from "./pages/FunnelsPage";
import { TemplatesPage } from "./pages/TemplatesPage";
import { TicketsPage } from "./pages/TicketsPage";

export function App() {
  return (
    <Routes>
      <Route path="/client/:clientId" element={<ClientPortalPage />} />
      <Route element={<DashboardLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="/funnels" element={<FunnelsPage />} />
        <Route path="/funnels/:id" element={<FunnelEditorPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/templates" element={<TemplatesPage />} />
        <Route path="/tickets" element={<TicketsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
