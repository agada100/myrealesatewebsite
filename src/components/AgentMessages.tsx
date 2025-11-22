import React, { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

const AgentMessages: React.FC = () => {
  const { auth } = useAuth();
  const agentEmail = auth.user?.email || null;

  const [convos, setConvos] = useState<{ id: string; title: string }[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ from: string; text: string; ts: number }[]>([]);
  const [input, setInput] = useState("");

  const loadConvos = () => {
    // Load conversations that match properties owned by this agent (if agentEmail known)
    const keys = Object.keys(localStorage).filter((k) => k.startsWith("conversations:"));
    const list: { id: string; title: string }[] = [];
    for (const k of keys) {
      const id = k.replace("conversations:", "");
      // try to read property title from mock_properties
      let title = id;
      try {
        const rawProps = localStorage.getItem('mock_properties');
        if (rawProps) {
          const props = JSON.parse(rawProps) as any[];
          const found = props.find((p) => String(p.id) === String(id));
          if (found && (!agentEmail || found.ownerEmail === agentEmail)) {
            title = found.title || id;
            list.push({ id, title });
          } else if (!agentEmail && found) {
            title = found.title || id;
            list.push({ id, title });
          }
        }
      } catch (e) {
        // ignore
      }
    }
    setConvos(list);
  };

  useEffect(() => {
    loadConvos();
    const onStorage = (ev: StorageEvent) => {
      if (ev.key && ev.key.startsWith("conversations:")) loadConvos();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [agentEmail]);

  useEffect(() => {
    if (!selected) return setMessages([]);
    try {
      const raw = localStorage.getItem(`conversations:${selected}`);
      if (!raw) return setMessages([]);
      setMessages(JSON.parse(raw));
    } catch (e) {
      setMessages([]);
    }
  }, [selected]);

  const sendAgent = () => {
    if (!selected || !input.trim()) return;
    const next = [...messages, { from: "agent", text: input.trim(), ts: Date.now() }];
    setMessages(next);
    try {
      localStorage.setItem(`conversations:${selected}`, JSON.stringify(next));
    } catch (e) {}
    setInput("");
  };

  return (
    <div>
      <h3 className="text-lg font-semibold mb-3">Conversations</h3>
      <div className="flex gap-4">
        <div className="w-48">
          <ul className="space-y-2">
            {convos.length === 0 && <li className="text-sm text-muted-foreground">No conversations</li>}
            {convos.map((c) => (
              <li key={c.id}>
                <Button variant={c.id === selected ? "default" : "outline"} size="sm" onClick={() => setSelected(c.id)} className="w-full text-left">
                  {c.title}
                </Button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex-1">
          <div className="h-64 overflow-auto p-3 border rounded mb-3 bg-card">
            {messages.length === 0 && <div className="text-sm text-muted-foreground">Select a conversation to view messages</div>}
            {messages.map((m, i) => (
              <div key={i} className={`mb-2 ${m.from === 'agent' ? 'text-right' : ''}`}>
                <div className="text-sm">{m.text}</div>
                <div className="text-xs text-muted-foreground">{new Date(m.ts).toLocaleString()}</div>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Input value={input} onChange={(e) => setInput((e.target as HTMLInputElement).value)} placeholder="Reply..." />
            <Button onClick={sendAgent}>Send</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentMessages;
