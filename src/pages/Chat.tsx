import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const Chat = () => {
  const [searchParams] = useSearchParams();
  const propertyId = searchParams.get("propertyId") || "general";
  const propertyTitle = searchParams.get("title") || "Conversation";
  const [messages, setMessages] = useState<{ from: string; text: string; ts: number }[]>([]);
  const [input, setInput] = useState("");

  const storageKey = `conversations:${propertyId}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { from: string; text: string; ts: number }[];
      setMessages(parsed);
    } catch (e) {
      // ignore
    }
  }, [storageKey]);

  const persist = (next: { from: string; text: string; ts: number }[]) => {
    setMessages(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch (e) {
      console.error(e);
    }
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const msg = { from: "you", text: input.trim(), ts: Date.now() };
    const next = [...messages, msg];
    persist(next);
    setInput("");
    toast.success("Message sent");
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <Link to="/properties">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Properties
          </Button>
        </Link>
      </div>

      <div className="container mx-auto px-4">
        <h1 className="text-2xl font-bold mb-4">Chat about: {propertyTitle}</h1>
        <Card>
          <CardContent className="p-4">
            <div className="space-y-3 h-80 overflow-auto mb-4">
              {messages.length === 0 && <div className="text-muted-foreground">No messages yet. Say hello!</div>}
              {messages.map((m, i) => (
                <div key={i} className={`p-2 rounded ${m.from === 'you' ? 'bg-primary/10 self-end' : 'bg-muted-foreground/10'}`}>
                  <div className="text-sm">{m.text}</div>
                  <div className="text-xs text-muted-foreground">{new Date(m.ts).toLocaleString()}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <Input value={input} onChange={(e) => setInput((e.target as HTMLInputElement).value)} placeholder="Type a message..." />
              <Button onClick={handleSend}>Send</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Chat;
