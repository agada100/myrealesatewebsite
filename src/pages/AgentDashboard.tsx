import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AgentMessages from "@/components/AgentMessages";

const AgentDashboard: React.FC = () => {
  const [notifications, setNotifications] = useState<any[]>([]);

  const load = () => {
    try {
      const raw = localStorage.getItem('agent_notifications');
      if (!raw) return setNotifications([]);
      setNotifications(JSON.parse(raw));
    } catch (e) {
      setNotifications([]);
    }
  };

  useEffect(() => {
    load();
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === 'agent_notifications') load();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <div className="p-8 container mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Agent Dashboard</h1>
          <div className="text-sm text-muted-foreground">Notifications and conversations</div>
        </div>
        <div className="flex gap-2">
          <Link to="/">
            <Button variant="outline">Back to site</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 bg-card p-4 rounded border border-border">
          <h3 className="font-semibold mb-3">Agent Notifications</h3>
          {notifications.length === 0 ? (
            <div className="text-sm text-muted-foreground">No notifications</div>
          ) : (
            <ul className="space-y-2">
              {notifications.map((n) => {
                // attempt to show property image and agent info
                let img: string | null = null;
                try {
                  const rawProps = localStorage.getItem('mock_properties');
                  if (rawProps) {
                    const props = JSON.parse(rawProps) as any[];
                    const found = props.find((p) => String(p.id) === String(n.propertyId));
                    if (found && Array.isArray(found.images) && found.images.length>0) img = found.images[0];
                  }
                } catch (e) {
                  img = null;
                }
                return (
                  <li key={n.id} className="p-3 rounded border bg-muted-foreground/5 flex items-center gap-3">
                    {img ? (
                      <img src={img} alt={n.propertyTitle} className="w-16 h-12 object-cover rounded" />
                    ) : (
                      <div className="w-16 h-12 bg-muted rounded" />
                    )}
                    <div className="flex-1">
                      <div className="font-medium">{n.propertyTitle}</div>
                      <div className="text-xs text-muted-foreground">From: {n.user}</div>
                      <div className="text-xs text-muted-foreground">{new Date(n.timestamp).toLocaleString()}</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="lg:col-span-2 bg-card p-4 rounded border border-border">
          <AgentMessages />
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;
