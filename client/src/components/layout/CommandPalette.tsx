import { Blocks, FileText, Search, Ticket, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { Input } from "../ui/input";

const actions = [
  { label: "Open Funnels", to: "/funnels", icon: Blocks },
  { label: "Open Clients", to: "/clients", icon: Users },
  { label: "Open Templates", to: "/templates", icon: FileText },
  { label: "Open Tickets", to: "/tickets", icon: Ticket },
];

export function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <div className="border-b border-border p-4">
          <DialogTitle className="sr-only">Command palette</DialogTitle>
          <div className="flex items-center gap-2">
            <Search size={17} className="text-slate-400" />
            <Input className="border-0 px-0 focus:ring-0" placeholder="Search commands" autoFocus />
          </div>
        </div>
        <div className="p-2">
          {actions.map((action) => (
            <button
              key={action.to}
              onClick={() => {
                navigate(action.to);
                onOpenChange(false);
              }}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-slate-50"
            >
              <action.icon size={17} className="text-slate-500" />
              {action.label}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
