import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const AdminNotifications: React.FC = () => {
  const [notifs, setNotifs] = useState<any[]>([]);

  const load = () => {
    try {
      const raw = localStorage.getItem("admin_notifications");
      if (!raw) return setNotifs([]);
      const parsed = JSON.parse(raw) as any[];
      setNotifs(parsed);
    } catch (e) {
      setNotifs([]);
    }
  };

  useEffect(() => {
    load();
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === "admin_notifications") load();
    };
    const onCustom = () => load();
    window.addEventListener("storage", onStorage);
    window.addEventListener("admin_notifications_changed", onCustom as EventListener);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("admin_notifications_changed", onCustom as EventListener);
    };
  }, []);

  const markRead = (id: string) => {
    const next = notifs.map((n) => (n.id === id ? { ...n, read: true } : n));
    setNotifs(next);
    try {
      localStorage.setItem("admin_notifications", JSON.stringify(next));
      try { window.dispatchEvent(new Event('admin_notifications_changed')); } catch (e) {}
    } catch (e) {}
  };

  const markAllRead = () => {
    const next = notifs.map((n) => ({ ...n, read: true }));
    setNotifs(next);
    try { localStorage.setItem("admin_notifications", JSON.stringify(next)); } catch (e) {}
    try { window.dispatchEvent(new Event('admin_notifications_changed')); } catch (e) {}
  };

  const clearAll = () => {
    setNotifs([]);
    try { localStorage.removeItem("admin_notifications"); } catch (e) {}
    try { window.dispatchEvent(new Event('admin_notifications_changed')); } catch (e) {}
  };

  return (
    <div>
      <div className="flex items-center justify-end gap-2 mb-4">
        <Button variant="outline" size="sm" onClick={markAllRead}>Mark all read</Button>
        <Button variant="ghost" size="sm" onClick={clearAll}>Clear</Button>
      </div>
      {notifs.length === 0 ? (
        <div className="text-sm text-muted-foreground">No notifications</div>
      ) : (
        <ul className="space-y-2">
          {notifs.map((n) => (
            <li key={n.id} className={`p-3 rounded border ${n.read ? 'bg-muted-foreground/5' : 'bg-primary/5'}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-medium">{n.propertyTitle}</div>
                  <div className="text-xs text-muted-foreground">{n.user} — {new Date(n.timestamp).toLocaleString()}</div>
                  <div className="text-sm mt-1">Type: {n.type}</div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex flex-col items-end gap-2">
                    {!n.read && <Button size="sm" onClick={() => markRead(n.id)}>Mark read</Button>}
                    <Link to={`/chat?propertyId=${encodeURIComponent(n.propertyId)}&title=${encodeURIComponent(n.propertyTitle)}`}>
                      <Button size="sm" variant="outline">Open Conversation</Button>
                    </Link>
                    <Button size="sm" variant="ghost" onClick={() => {
                      // notify agent (append to agent_notifications)
                      try {
                        // attempt to find agent owner from mock_properties
                        const rawProps = localStorage.getItem('mock_properties');
                        let ownerEmail: string | null = null;
                        if (rawProps) {
                          try {
                            const props = JSON.parse(rawProps) as any[];
                            const found = props.find((p) => String(p.id) === String(n.propertyId));
                            if (found && found.ownerEmail) ownerEmail = found.ownerEmail;
                          } catch (e) {
                            // ignore
                          }
                        }
                        const raw = localStorage.getItem('agent_notifications');
                        const existing = raw ? JSON.parse(raw) as any[] : [];
                        existing.unshift({ id: `agent-${Date.now()}`, propertyId: n.propertyId, propertyTitle: n.propertyTitle, user: n.user, agentEmail: ownerEmail, timestamp: new Date().toISOString(), handled: false });
                        localStorage.setItem('agent_notifications', JSON.stringify(existing));
                        // mark admin notif read
                        markRead(n.id);
                        alert('Agent has been notified (local demo).');
                      } catch (e) {
                        // ignore
                      }
                    }}>Contact Agent</Button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AdminNotifications;
