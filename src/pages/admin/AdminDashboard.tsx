import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import AdminNotifications from "@/components/AdminNotifications";
import AdminMessages from "@/components/AdminMessages";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { auth, logout } = useAuth();
  const handleLogout = () => {
    logout();
    navigate("/");
  };
  // Mock metrics
  const metrics = {
    users: 342,
    properties: 512,
    pendingApprovals: 8,
    activeAgents: 47,
  };

  return (
    <div className="p-8 container mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard</h1>
          <div className="text-sm text-muted-foreground">Signed in as {auth.user?.name ?? "Administrator"}</div>
        </div>
        <div className="flex gap-2 items-center">
          <Link to="/admin/listings">
            <Button variant="ghost">Manage Listings</Button>
          </Link>
          <Link to="/admin/users">
            <Button variant="ghost">Manage Users</Button>
          </Link>
          <Link to="/admin/agents">
            <Button variant="ghost">Manage Agents</Button>
          </Link>
          <Link to="/admin/analytics">
            <Button variant="ghost">Analytics</Button>
          </Link>
          <Button variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="p-4 bg-card rounded border border-border">
          <div className="text-sm text-muted-foreground">Users</div>
          <div className="text-2xl font-bold">{metrics.users}</div>
        </div>
        <div className="p-4 bg-card rounded border border-border">
          <div className="text-sm text-muted-foreground">Properties</div>
          <div className="text-2xl font-bold">{metrics.properties}</div>
        </div>
        <div className="p-4 bg-card rounded border border-border">
          <div className="text-sm text-muted-foreground">Pending Approvals</div>
          <div className="text-2xl font-bold">{metrics.pendingApprovals}</div>
        </div>
        <div className="p-4 bg-card rounded border border-border">
          <div className="text-sm text-muted-foreground">Active Agents</div>
          <div className="text-2xl font-bold">{metrics.activeAgents}</div>
        </div>
      </div>

      <div className="bg-card p-6 rounded border border-border">
        <h2 className="text-lg font-semibold mb-3">Recent Activity</h2>
        <ul className="space-y-2 text-sm text-muted-foreground">
          <li>New listing submitted in Rayfield — awaiting approval</li>
          <li>User signup: john.doe@email.com</li>
          <li>Agent verification completed — 3 new agents verified</li>
        </ul>
      </div>

      <div className="bg-card p-6 rounded border border-border mt-6">
        <h2 className="text-lg font-semibold mb-3">Admin Notifications</h2>
        <AdminNotifications />
      </div>
      <div className="bg-card p-6 rounded border border-border mt-6">
        <h2 className="text-lg font-semibold mb-3">Admin Messages</h2>
        <AdminMessages />
      </div>
    </div>
  );
};

export default AdminDashboard;
