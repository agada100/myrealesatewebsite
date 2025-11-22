import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const AgentLogin: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      const raw = localStorage.getItem("mock_agents");
      const agents = raw ? (JSON.parse(raw) as any[]) : [];
      const found = agents.find((a) => String(a.email).toLowerCase() === String(email).toLowerCase());
      if (!found) {
        toast.error("Agent not found. Please register or contact support.");
        return;
      }
      if (!found.approved) {
        toast.error("Your agent account is not yet approved by admin.");
        return;
      }
      // For this mock, we don't store passwords — allow login by email only
      login({ isAdmin: false, user: { name: found.name || found.email, email: found.email, role: "agent" } });
      toast.success("Agent login successful");
      navigate("/");
    } catch (err) {
      toast.error("Failed to login");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-secondary/20 to-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold">Agent Login</h2>
          <p className="text-sm text-muted-foreground">Sign in with your agent email</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Agent Sign In</CardTitle>
            <CardDescription>Login to manage your listings and profile</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={email} onChange={(e) => setEmail((e.target as HTMLInputElement).value)} type="email" required />
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input value={password} onChange={(e) => setPassword((e.target as HTMLInputElement).value)} type="password" placeholder="(not required for mock)" />
              </div>
              <Button type="submit" className="w-full">Login as Agent</Button>
            </form>

            <div className="mt-4 text-sm text-muted-foreground">
              <p>
                Don't have an agent account? <Link to="/login" className="underline">Register here</Link>.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AgentLogin;
