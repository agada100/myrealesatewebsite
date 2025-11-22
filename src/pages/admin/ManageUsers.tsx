import React, { useState } from "react";
import { Button } from "@/components/ui/button";

const initialUsers = [
  { id: "u1", name: "John Doe", email: "john@example.com", verified: false },
  { id: "u2", name: "Jane Smith", email: "jane@example.com", verified: true },
];

const ManageUsers = () => {
  const [users, setUsers] = useState(initialUsers);

  const toggleVerify = (id: string) => {
    setUsers((s) => s.map((u) => (u.id === id ? { ...u, verified: !u.verified } : u)));
  };

  const removeUser = (id: string) => setUsers((s) => s.filter((u) => u.id !== id));

  return (
    <div className="p-8 container mx-auto">
      <h1 className="text-2xl font-bold mb-4">Manage Users</h1>
      <div className="space-y-4">
        {users.map((u) => (
          <div key={u.id} className="p-4 bg-card rounded border border-border flex items-center justify-between">
            <div>
              <div className="font-semibold">{u.name}</div>
              <div className="text-sm text-muted-foreground">{u.email}</div>
            </div>
            <div className="flex gap-2">
              <Button variant={u.verified ? "outline" : "secondary"} onClick={() => toggleVerify(u.id)}>
                {u.verified ? "Unverify" : "Verify"}
              </Button>
              <Button variant="ghost" onClick={() => removeUser(u.id)}>Remove</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageUsers;
