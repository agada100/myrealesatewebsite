import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogHeader, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login, signInWithFirebase, getAuthHeaders } = useAuth();
  const [tabValue, setTabValue] = useState<string>("login");
  const [agentSignInVisible, setAgentSignInVisible] = useState(true);
  const [agentSignInEmail, setAgentSignInEmail] = useState("");
  const [agentSignInPassword, setAgentSignInPassword] = useState("");
  const [agentDialogOpen, setAgentDialogOpen] = useState(false);
  const [clientDialogOpen, setClientDialogOpen] = useState(false);
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientAddress, setClientAddress] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);
  const [clientPassword, setClientPassword] = useState("");
  const [clientConfirmPassword, setClientConfirmPassword] = useState("");
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [signupData, setSignupData] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  // agent registration state
  const [agentName, setAgentName] = useState("");
  const [agentEmail, setAgentEmail] = useState("");
  const [agentPhone, setAgentPhone] = useState("");
  const [agentLocation, setAgentLocation] = useState("");
  const [agentImageFile, setAgentImageFile] = useState<File | null>(null);
  const [agentImagePreview, setAgentImagePreview] = useState<string | null>(null);
  const [agentImageError, setAgentImageError] = useState<string | null>(null);

  const generateId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Check mock_users for credentials
    try {
      const raw = localStorage.getItem("mock_users");
      const users = raw ? (JSON.parse(raw) as any[]) : [];
      const found = users.find((u) => String(u.email).toLowerCase() === String(loginData.email).toLowerCase());
      if (!found) {
        // try firebase sign-in if available
        if (signInWithFirebase) {
          signInWithFirebase(loginData.email, loginData.password).then((ok) => {
            if (ok) {
              toast.success("Firebase login successful");
              navigate("/");
            } else {
              toast.error("No account found for this email. Please register.");
            }
          });
          return;
        }
        toast.error("No account found for this email. Please register.");
        return;
      }
      if (!found.password || found.password !== loginData.password) {
        toast.error("Invalid password");
        return;
      }
      const name = found.name || loginData.email.split("@")[0];
      login({ isAdmin: false, user: { name, email: found.email, role: "user" } });
      toast.success("Login successful!");
      navigate("/");
    } catch (err) {
      toast.error("Login failed");
    }
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (signupData.password !== signupData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    // treat signup as logged in for now (regular user)
    login({ isAdmin: false, user: { name: signupData.name || signupData.email, email: signupData.email, role: "user" } });
    toast.success("Account created successfully!");
    navigate("/");
  };

  const handleAgentRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentName.trim() || !agentEmail.trim()) {
      toast.error("Please provide name and email");
      return;
    }
    if (!agentImageFile) {
      toast.error("Please upload an image (min 2MB)");
      return;
    }
    if (agentImageFile.size < 2 * 1024 * 1024) {
      toast.error("Image must be at least 2MB");
      return;
    }

    // convert image to data URL
    const fileToDataUrl = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

    // append to mock_agents in localStorage (admin will approve from ManageAgents)
    try {
      const raw = localStorage.getItem("mock_agents");
      const agents = raw ? (JSON.parse(raw) as any[]) : [];
      let imageUrl: string | null = null;
      // try server upload when authenticated
      try {
        const headers = (await getAuthHeaders?.()) || {};
        const uploadResp = await import("@/lib/api").then((m) => m.uploadFileToServer(agentImageFile!, headers));
        imageUrl = uploadResp?.url || null;
      } catch (e) {
        // fallback to data URL
        // eslint-disable-next-line no-console
        console.warn("upload fallback", e);
      }

      const imgData = imageUrl || (await fileToDataUrl(agentImageFile!));
      const newAgent = {
        id: generateId(),
        name: agentName.trim(),
        email: agentEmail.trim(),
        phone: agentPhone.trim(),
        location: agentLocation.trim(),
        image: imgData,
        paid: false,
        approved: false,
        createdAt: new Date().toISOString(),
      };
      agents.unshift(newAgent);
      localStorage.setItem("mock_agents", JSON.stringify(agents));
      setAgentName("");
      setAgentEmail("");
      setAgentPhone("");
      setAgentLocation("");
      setAgentImageFile(null);
      setAgentImagePreview(null);
      toast.success("Agent registration submitted — awaiting admin approval (payment required before approval)");
    } catch (err) {
      toast.error("Failed to submit registration");
    }
  };

  const handleAgentPayAndRegister = async (e?: React.FormEvent) => {
    // This simulates a payment flow and registers the agent as paid
    if (e) e.preventDefault();
    if (!agentName.trim() || !agentEmail.trim()) {
      toast.error("Please provide name and email");
      return;
    }
    if (!agentImageFile) {
      toast.error("Please upload an image (min 2MB)");
      return;
    }
    if (agentImageFile.size < 2 * 1024 * 1024) {
      toast.error("Image must be at least 2MB");
      return;
    }

    const fileToDataUrl = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

    try {
      const raw = localStorage.getItem("mock_agents");
      const agents = raw ? (JSON.parse(raw) as any[]) : [];
      let imageUrl: string | null = null;
      try {
        const headers = (await getAuthHeaders?.()) || {};
        const uploadResp = await import("@/lib/api").then((m) => m.uploadFileToServer(agentImageFile!, headers));
        imageUrl = uploadResp?.url || null;
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn("upload fallback", e);
      }
      const imgData = imageUrl || (await fileToDataUrl(agentImageFile));
      const newAgent = {
        id: generateId(),
        name: agentName.trim(),
        email: agentEmail.trim(),
        phone: agentPhone.trim(),
        location: agentLocation.trim(),
        image: imgData,
        paid: true,
        approved: false,
        createdAt: new Date().toISOString(),
      };
      agents.unshift(newAgent);
      localStorage.setItem("mock_agents", JSON.stringify(agents));
      setAgentName("");
      setAgentEmail("");
      setAgentPhone("");
      setAgentLocation("");
      setAgentImageFile(null);
      setAgentImagePreview(null);
      toast.success("Payment recorded — registration submitted and ready for admin approval");
    } catch (err) {
      toast.error("Payment/registration failed");
    }
  };

  const handleAgentSignIn = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      const raw = localStorage.getItem("mock_agents");
      const agents = raw ? (JSON.parse(raw) as any[]) : [];
      const found = agents.find((a) => String(a.email).toLowerCase() === String(agentSignInEmail).toLowerCase());
      if (!found) {
        // try firebase sign-in for agents as a fallback
        if (signInWithFirebase) {
          signInWithFirebase(agentSignInEmail, agentSignInPassword).then((ok) => {
            if (ok) {
              toast.success("Firebase agent login successful");
              navigate("/");
            } else {
              toast.error("Agent not found. Please register or contact support.");
            }
          });
          return;
        }
        toast.error("Agent not found. Please register or contact support.");
        return;
      }
      if (!found.approved) {
        toast.error("Your agent account is not yet approved by admin.");
        return;
      }
      // mock: password not enforced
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
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <Building2 className="h-10 w-10 text-primary" />
            <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              A.U.G HOMES
            </span>
          </Link>
          <p className="text-muted-foreground">Access your account</p>
        </div>

        <Tabs value={tabValue} onValueChange={(v) => setTabValue(v)} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="agent">Agent Login</TabsTrigger>
            </TabsList>

          <TabsContent value="login">
            <Card>
              <CardHeader>
                <CardTitle>Welcome Back</CardTitle>
                <CardDescription>Login to your A.U.G HOMES account</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="your@email.com"
                      value={loginData.email}
                      onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginData.password}
                      onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    Login
                  </Button>
                  
                  <div className="mt-3 text-center text-sm">
                    Don't have an account? <button type="button" onClick={() => setClientDialogOpen(true)} className="underline">Register here</button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="agent">
            <Card>
              <CardHeader>
                <CardTitle>Agent Access</CardTitle>
                <CardDescription>Sign in as an agent or register a new agent account</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Agent Sign In (default visible) */}
                {agentSignInVisible && (
                  <form onSubmit={handleAgentSignIn} className="space-y-4 mb-4">
                    <div className="space-y-2">
                      <Label>Agent Email</Label>
                      <Input type="email" value={agentSignInEmail} onChange={(e) => setAgentSignInEmail((e.target as HTMLInputElement).value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label>Password</Label>
                      <Input type="password" placeholder="(not required for mock)" value={agentSignInPassword} onChange={(e) => setAgentSignInPassword((e.target as HTMLInputElement).value)} />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" className="flex-1">Sign In</Button>
                    </div>
                    <div className="mt-3 text-center text-sm">
                      Don't have an account? <button type="button" onClick={() => setAgentDialogOpen(true)} className="underline">Register here</button>
                    </div>
                  </form>
                )}

                {/* Agent registration is available in a modal */}
                <Dialog open={agentDialogOpen} onOpenChange={setAgentDialogOpen}>
                  <DialogContent>
                    <DialogTitle>Agent Registration</DialogTitle>
                    <DialogDescription>Register as an agent — registration will be sent for admin approval</DialogDescription>
                    <form onSubmit={(e) => { e.preventDefault(); handleAgentRegister(e as any); setAgentDialogOpen(false); }} className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <Label htmlFor="agent-name">Full Name</Label>
                        <Input id="agent-name" placeholder="Jane Agent" value={agentName} onChange={(e) => setAgentName((e.target as HTMLInputElement).value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="agent-email">Email</Label>
                        <Input id="agent-email" type="email" placeholder="agent@email.com" value={agentEmail} onChange={(e) => setAgentEmail((e.target as HTMLInputElement).value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="agent-phone">Phone</Label>
                        <Input id="agent-phone" placeholder="0801xxxxxxx" value={agentPhone} onChange={(e) => setAgentPhone((e.target as HTMLInputElement).value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="agent-location">Location</Label>
                        <Input id="agent-location" placeholder="Rayfield, Jos North" value={agentLocation} onChange={(e) => setAgentLocation((e.target as HTMLInputElement).value)} />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="agent-image">Profile Image (min 2MB)</Label>
                        <Input id="agent-image" type="file" accept="image/*" onChange={(e) => {
                          const f = (e.target as HTMLInputElement).files?.[0] ?? null;
                          setAgentImageFile(f);
                          if (f) {
                            if (f.size < 2 * 1024 * 1024) {
                              setAgentImageError("Image must be at least 2MB");
                              setAgentImagePreview(null);
                            } else {
                              setAgentImageError(null);
                              const url = URL.createObjectURL(f);
                              setAgentImagePreview(url);
                            }
                          } else {
                            setAgentImagePreview(null);
                            setAgentImageError(null);
                          }
                        }} />
                        {agentImagePreview && <img src={agentImagePreview} alt="preview" className="mt-2 h-24 object-cover rounded" />}
                        {agentImageError && <div className="text-sm text-red-500">{agentImageError}</div>}
                      </div>

                      <div className="flex gap-2">
                        <Button type="submit" variant="default" className="flex-1" disabled={!agentName.trim() || !agentEmail.trim() || !!agentImageError}>Register as Agent</Button>
                        <Button type="button" variant="secondary" onClick={(e) => { handleAgentPayAndRegister(e as any); setAgentDialogOpen(false); }} disabled={!agentName.trim() || !agentEmail.trim() || !!agentImageError}>Pay Now & Register</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
          {/* Client registration modal */}
          <Dialog open={clientDialogOpen} onOpenChange={setClientDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Register</DialogTitle>
                <DialogDescription>Create a client account</DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setClientError(null);
                  if (!clientName.trim() || !clientEmail.trim() || !clientPhone.trim() || !clientAddress.trim()) {
                    setClientError("Please fill all fields");
                    return;
                  }
                  try {
                    const raw = localStorage.getItem("mock_users");
                      const users = raw ? (JSON.parse(raw) as any[]) : [];
                      const newUser = { id: `${Date.now()}-${Math.random().toString(36).slice(2,9)}`, name: clientName.trim(), email: clientEmail.trim(), phone: clientPhone.trim(), address: clientAddress.trim(), password: clientPassword, createdAt: new Date().toISOString() };
                    users.unshift(newUser);
                    localStorage.setItem("mock_users", JSON.stringify(users));
                    // login the new client
                    login({ isAdmin: false, user: { name: newUser.name, email: newUser.email, role: "user" } });
                    toast.success("Account created and logged in");
                    setClientName("");
                    setClientEmail("");
                    setClientPhone("");
                    setClientAddress("");
                    setClientDialogOpen(false);
                    navigate("/");
                  } catch (err) {
                    setClientError("Failed to create account");
                  }
                }}
                className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input value={clientName} onChange={(e) => setClientName((e.target as HTMLInputElement).value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" value={clientEmail} onChange={(e) => setClientEmail((e.target as HTMLInputElement).value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input value={clientPhone} onChange={(e) => setClientPhone((e.target as HTMLInputElement).value)} required />
                </div>
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input value={clientAddress} onChange={(e) => setClientAddress((e.target as HTMLInputElement).value)} required />
                </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" value={clientPassword} onChange={(e) => setClientPassword((e.target as HTMLInputElement).value)} required />
            </div>
            <div className="space-y-2">
              <Label>Confirm Password</Label>
              <Input type="password" value={clientConfirmPassword} onChange={(e) => setClientConfirmPassword((e.target as HTMLInputElement).value)} required />
            </div>
                {clientError && <div className="text-sm text-red-500">{clientError}</div>}
            <div className="flex gap-2">
              <Button type="submit" variant="default" className="flex-1" disabled={!clientName.trim() || !clientEmail.trim() || !clientPhone.trim() || !clientAddress.trim() || !clientPassword || clientPassword !== clientConfirmPassword}>Create Account</Button>
                  <Button type="button" variant="ghost" onClick={() => setClientDialogOpen(false)}>Cancel</Button>
                </div>
              </form>
              <DialogFooter />
            </DialogContent>
          </Dialog>
    </div>
  );
};

export default Login;
