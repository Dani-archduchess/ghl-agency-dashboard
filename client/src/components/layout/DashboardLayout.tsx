import { Bell, Blocks, FileText, LayoutDashboard, Search, Ticket, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";

import { CommandPalette } from "./CommandPalette";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/funnels", label: "Funnels", icon: Blocks },
  { to: "/clients", label: "Clients", icon: Users },
  { to: "/templates", label: "Templates", icon: FileText },
  { to: "/tickets", label: "Tickets", icon: Ticket },
];

export function DashboardLayout() {
  const location = useLocation();
  const [commandOpen, setCommandOpen] = useState(false);
  const title = nav.find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))?.label ?? "Dashboard";

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="grid min-h-screen grid-cols-[240px_1fr] bg-background">
      <aside className="bg-sidebar text-white">
        <div className="border-b border-slate-800 px-5 py-5">
          <div className="text-sm font-semibold uppercase text-blue-300">Agency OS</div>
          <div className="mt-1 text-lg font-bold">GHL Dashboard</div>
        </div>
        <nav className="space-y-1 px-3 py-4">
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium ${isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"}`}>
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex h-16 items-center justify-between border-b border-border bg-white px-6">
          <div>
            <div className="text-xs font-medium uppercase text-slate-500">Dashboard</div>
            <h1 className="text-xl font-semibold">{title}</h1>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setCommandOpen(true)} className="flex h-10 w-80 items-center gap-2 rounded-md border border-border px-3 text-left text-slate-500">
              <Search size={17} />
              <span className="text-sm">Search funnels, clients, tickets</span>
            </button>
            <button className="grid h-10 w-10 place-items-center rounded-md border border-border bg-white text-slate-600">
              <Bell size={18} />
            </button>
          </div>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
