import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type Agent = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location?: string;
  image?: string; // data URL
  paid?: boolean;
  approved: boolean;
  createdAt: string;
};

const STORAGE_KEY = "mock_agents";

const loadAgents = (): Agent[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Agent[];
  } catch (e) {
    return [];
  }
};

const saveAgents = (agents: Agent[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(agents));
  } catch (e) {
    // ignore
  }
};

const ManageAgents: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const generateId = () => {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  };

  useEffect(() => {
    const a = loadAgents();
    setAgents(a);
  }, []);

  useEffect(() => saveAgents(agents), [agents]);

  const addAgent = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim() || !email.trim()) {
      toast.error("Please provide name and email");
      return;
    }
    const newAgent: Agent = {
      id: generateId(),
      name: name.trim(),
      email: email.trim(),
      approved: false,
      paid: false,
      createdAt: new Date().toISOString(),
    };
    setAgents((s) => [newAgent, ...s]);
    setName("");
    setEmail("");
    toast.success("Agent added (pending approval)");
  };

  const approveAgent = (id: string) => {
    const target = agents.find((a) => a.id === id);
    if (!target) return;
    if (!target.paid) {
      // allow admin to override unpaid status with confirmation
      const ok = confirm("This agent has not completed payment. Approve anyway?");
      if (!ok) return;
    }
    setAgents((s) => s.map((a) => (a.id === id ? { ...a, approved: true } : a)));
    toast.success("Agent approved");
  };

  const removeAgent = (id: string) => {
    if (!confirm("Remove this agent?")) return;
    setAgents((s) => s.filter((a) => a.id !== id));
    toast.success("Agent removed");
  };

  const toggleSelect = (id: string) => {
    setSelected((s) => ({ ...s, [id]: !s[id] }));
  };

  const approveSelected = () => {
    const ids = Object.keys(selected).filter((k) => selected[k]);
    if (!ids.length) {
      toast.error("No agents selected");
      return;
    }
    let approvedCount = 0;
    const unpaidIds = agents.filter((a) => ids.includes(a.id) && !a.paid).map((a) => a.id);
    const paidIds = agents.filter((a) => ids.includes(a.id) && a.paid).map((a) => a.id);

    let doApproveUnpaid = false;
    if (unpaidIds.length > 0) {
      doApproveUnpaid = confirm(`${unpaidIds.length} selected agent(s) have not paid. Approve them anyway?`);
    }

    setAgents((s) =>
      s.map((a) => {
        if (!ids.includes(a.id)) return a;
        if (a.paid) {
          approvedCount++;
          return { ...a, approved: true };
        }
        if (!a.paid && doApproveUnpaid) {
          approvedCount++;
          return { ...a, approved: true };
        }
        return a;
      })
    );
    setSelected({});
    toast.success(`Approved ${approvedCount} agent(s).`);
  };

  return (
    <div className="p-8 container mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manage Agents</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={approveSelected}>
            Approve Selected
          </Button>
        </div>
      </div>

      <form onSubmit={addAgent} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName((e.target as HTMLInputElement).value)} />
        </div>
        <div>
          <Label>Email</Label>
          <Input value={email} onChange={(e) => setEmail((e.target as HTMLInputElement).value)} />
        </div>
        <div className="flex items-end">
          <Button type="submit" className="w-full">
            Add Agent
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-3">
        {agents.length === 0 && <div className="text-muted-foreground">No agents yet.</div>}
        {agents.map((a) => (
          <div key={a.id} className="p-4 bg-card rounded border border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <input type="checkbox" checked={!!selected[a.id]} onChange={() => toggleSelect(a.id)} />
              <div className="flex items-center gap-3">
                {a.image && (
                  <img src={a.image} alt={a.name} className="h-16 w-16 object-cover object-center rounded" />
                )}
                <div>
                  <div className="font-semibold">{a.name} {a.approved ? <span className="text-sm text-green-500">(Approved)</span> : <span className="text-sm text-yellow-500">(Pending)</span>}</div>
                  <div className="text-sm text-muted-foreground">{a.email}</div>
                  {a.location && <div className="text-sm text-muted-foreground">{a.location}</div>}
                  <div className="text-xs text-muted-foreground">Added {new Date(a.createdAt).toLocaleString()}</div>
                  <div className="text-xs mt-1">{a.paid ? <span className="text-green-600">Paid</span> : <span className="text-yellow-600">Not Paid</span>}</div>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              {!a.approved && (
                <Button variant="secondary" onClick={() => approveAgent(a.id)}>
                  Approve
                </Button>
              )}
              <Button variant="ghost" onClick={() => removeAgent(a.id)}>
                Remove
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageAgents;
