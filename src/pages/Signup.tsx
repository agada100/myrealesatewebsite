import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [signupData, setSignupData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [signupError, setSignupError] = useState<string | null>(null);

  const handleSignup = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (signupData.password !== signupData.confirmPassword) {
      setSignupError("Passwords do not match");
      return;
    }
    // clear errors
    setSignupError(null);
    // treat signup as logged in for now (regular user)
    login({ isAdmin: false, user: { name: signupData.name || signupData.email, email: signupData.email, role: "user" } });
    toast.success("Account created successfully!");
    setDialogOpen(false);
    navigate("/");
  };

  const handleSignIn = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const name = signInEmail ? signInEmail.split("@")[0] : "User";
    login({ isAdmin: false, user: { name, email: signInEmail, role: "user" } });
    toast.success("Login successful!");
    navigate("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-secondary/20 to-background px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold">Welcome Back</h2>
          <p className="text-sm text-muted-foreground">Login to your A.U.G HOMES account</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign In</CardTitle>
            <CardDescription>Login to your A.U.G HOMES account</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" placeholder="your@email.com" value={signInEmail} onChange={(e) => setSignInEmail((e.target as HTMLInputElement).value)} required />
              </div>
              <div className="space-y-2">
                <Label>Password</Label>
                <Input type="password" placeholder="••••••••" value={signInPassword} onChange={(e) => setSignInPassword((e.target as HTMLInputElement).value)} required />
              </div>
              <Button type="submit" className="w-full">Login</Button>

              <div className="mt-3 text-center text-sm">
                Don't have an account? <button type="button" onClick={() => setDialogOpen(true)} className="underline">Register here</button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Account</DialogTitle>
            <DialogDescription>Join A.U.G HOMES today</DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSignup(e); }} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input type="text" placeholder="John Doe" value={signupData.name} onChange={(e) => setSignupData({ ...signupData, name: (e.target as HTMLInputElement).value })} required />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" placeholder="your@email.com" value={signupData.email} onChange={(e) => setSignupData({ ...signupData, email: (e.target as HTMLInputElement).value })} required />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" placeholder="••••••••" value={signupData.password} onChange={(e) => setSignupData({ ...signupData, password: (e.target as HTMLInputElement).value })} required />
            </div>
            <div className="space-y-2">
              <Label>Confirm Password</Label>
              <Input type="password" placeholder="••••••••" value={signupData.confirmPassword} onChange={(e) => setSignupData({ ...signupData, confirmPassword: (e.target as HTMLInputElement).value })} required />
            </div>
            {signupError && <div className="text-sm text-red-500">{signupError}</div>}
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={signupData.password.length === 0 || signupData.password !== signupData.confirmPassword}>Create Account</Button>
              <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>Cancel</Button>
            </div>
          </form>
          <DialogFooter />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Signup;
