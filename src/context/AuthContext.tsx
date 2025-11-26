import React, { createContext, useContext, useEffect, useState } from "react";
import { auth as firebaseAuth } from "@/lib/firebaseClient";
import propImg1 from "@/assets/property-1.jpg";
import propImg2 from "@/assets/property-2.jpg";
import propImg3 from "@/assets/property-3.jpg";

type UserInfo = {
  name?: string;
  email?: string;
  role?: "admin" | "user";
};

type AuthState = {
  isAuthenticated: boolean;
  isAdmin: boolean;
  user?: UserInfo | null;
};

type AuthContextType = {
  auth: AuthState;
  login: (opts?: { isAdmin?: boolean; user?: UserInfo }) => void;
  logout: () => void;
  signInWithFirebase?: (email: string, password: string) => Promise<boolean>;
  getAuthHeaders?: () => Promise<Record<string, string>>;
};

const defaultAuth: AuthState = { isAuthenticated: false, isAdmin: false, user: null };

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [auth, setAuth] = useState<AuthState>(() => {
    try {
      const raw = localStorage.getItem("auth");
      if (!raw) return defaultAuth;
      return JSON.parse(raw) as AuthState;
    } catch (e) {
      return defaultAuth;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("auth", JSON.stringify(auth));
    } catch (e) {
      // ignore
    }
  }, [auth]);

  // Seed a demo user for easy login when no mock users exist
  useEffect(() => {
    try {
      const raw = localStorage.getItem("mock_users");
      if (!raw) {
        const demo = [
          {
            id: `seed-${Date.now()}`,
            name: "Demo User",
            email: "demo@example.com",
            phone: "",
            address: "",
            password: "password123",
            createdAt: new Date().toISOString(),
          },
        ];
        localStorage.setItem("mock_users", JSON.stringify(demo));
        // eslint-disable-next-line no-console
        console.info("Seeded demo user: demo@example.com / password123");
      }
    } catch (e) {
      // ignore
    }
  }, []);

  // Seed sample agents and properties when missing
  useEffect(() => {
    try {
      const rawAgents = localStorage.getItem("mock_agents");
      const rawProps = localStorage.getItem("mock_properties");

      // Ensure a consistent set of enriched demo agents exist (agents 1..10)
      if (!rawAgents) {
        const enrichedAgents = [
          { id: 'agent-1', name: 'Chidi Okafor', email: 'agent1@example.com', phone: '08010000001', location: 'Rayfield', image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop', paid: true, approved: true, properties: 8, reviews: 128, createdAt: new Date().toISOString() },
          { id: 'agent-2', name: 'Amina Bello', email: 'agent2@example.com', phone: '08010000002', location: 'Bukuru', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop', paid: true, approved: true, properties: 7, reviews: 102, createdAt: new Date().toISOString() },
          { id: 'agent-3', name: 'Ibrahim Musa', email: 'agent3@example.com', phone: '08010000003', location: 'Terminus', image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop', paid: true, approved: true, properties: 6, reviews: 78, createdAt: new Date().toISOString() },
          { id: 'agent-4', name: 'Grace Pwajok', email: 'agent4@example.com', phone: '08010000004', location: 'Zaria Road', image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop', paid: true, approved: true, properties: 6, reviews: 95, createdAt: new Date().toISOString() },
          { id: 'agent-5', name: 'Daniel Gyang', email: 'agent5@example.com', phone: '08010000005', location: 'Lamingo', image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop', paid: true, approved: true, properties: 5, reviews: 64, createdAt: new Date().toISOString() },
          { id: 'agent-6', name: 'Blessing Dung', email: 'agent6@example.com', phone: '08010000006', location: 'Rantya', image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop', paid: true, approved: true, properties: 6, reviews: 88, createdAt: new Date().toISOString() },
          { id: 'agent-7', name: 'Samuel Kalu', email: 'agent7@example.com', phone: '08010000007', location: 'Anglo Jos', image: 'https://images.unsplash.com/photo-1545996124-1f6a6b0b0c3b?w=400&h=400&fit=crop', paid: true, approved: true, properties: 4, reviews: 54, createdAt: new Date().toISOString() },
          { id: 'agent-8', name: 'Ngozi Eze', email: 'agent8@example.com', phone: '08010000008', location: 'Bukuru Estates', image: 'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=400&h=400&fit=crop', paid: true, approved: true, properties: 6, reviews: 71, createdAt: new Date().toISOString() },
          { id: 'agent-9', name: 'Aisha Musa', email: 'agent9@example.com', phone: '08010000009', location: 'Rayfield', image: 'https://images.unsplash.com/photo-1544005310-3f84b5b6e9b5?w=400&h=400&fit=crop', paid: true, approved: true, properties: 9, reviews: 120, createdAt: new Date().toISOString() },
          { id: 'agent-10', name: 'John Adeyemi', email: 'agent10@example.com', phone: '08010000010', location: 'Apo', image: 'https://images.unsplash.com/photo-1547425260-6d7f5f0b8b1e?w=400&h=400&fit=crop', paid: true, approved: true, properties: 5, reviews: 68, createdAt: new Date().toISOString() },
        ];

        localStorage.setItem("mock_agents", JSON.stringify(enrichedAgents));
        // eslint-disable-next-line no-console
        console.info(`Seeded ${enrichedAgents.length} enriched demo agents`);
      }

      if (!rawProps) {
        // load agents from storage (either newly created or existing)
        const agents = JSON.parse(localStorage.getItem("mock_agents") || "[]");
        const propTypes = ["Apartment", "Duplex", "Bungalow", "Villa", "Flat", "Terrace", "Studio"];
        const locations = ["Rayfield", "Bukuru", "Terminus", "Lamingo", "Anglo Jos", "Dogon Dutse", "Jos North"];

        const sampleImages = [propImg1, propImg2, propImg3];

        const MAX_PRICE = 100000000;
        const MIN_PRICE = 100000; // ensure seeded properties start at ₦100,000
        const props = Array.from({ length: 50 }).map((_, idx) => {
          const owner = agents[idx % Math.max(1, agents.length)];
          const price = Math.floor(MIN_PRICE + Math.random() * (MAX_PRICE - MIN_PRICE));
          return {
            id: `prop-${(idx + 1).toString().padStart(3, "0")}`,
            ownerEmail: owner ? owner.email : `agent${(idx % 10) + 1}@example.com`,
            title: `${propTypes[idx % propTypes.length]} in ${locations[idx % locations.length]}`,
            price: price.toString(),
            description: `Spacious ${propTypes[idx % propTypes.length].toLowerCase()} located at ${locations[idx % locations.length]}. Ideal for families and investors.`,
            images: [sampleImages[idx % sampleImages.length]],
            videos: [],
            createdAt: new Date(Date.now() - idx * 1000 * 60 * 60 * 24).toISOString(),
          };
        });

        localStorage.setItem("mock_properties", JSON.stringify(props));
        // eslint-disable-next-line no-console
        console.info(`Seeded ${props.length} demo properties`);
      }
        // Ensure any existing mock_properties have prices clamped to our MIN_PRICE..MAX_PRICE
        try {
          const existing = JSON.parse(localStorage.getItem("mock_properties") || "[]") as any[];
          let changed = false;
          const fixed = existing.map((p) => {
            const obj = { ...p };
            const parsed = Number(String(obj.price || "").replace(/[^0-9.-]+/g, "")) || 0;
            const clamped = Math.min(Math.max(parsed, MIN_PRICE), MAX_PRICE);
            if (parsed !== clamped) changed = true;
            obj.price = String(clamped);
            return obj;
          });
          if (changed) {
            localStorage.setItem("mock_properties", JSON.stringify(fixed));
            // eslint-disable-next-line no-console
            console.info("Normalized existing mock_properties prices to new range");
          }
        } catch (e) {
          // ignore
        }
    } catch (e) {
      // ignore
    }
  }, []);

  // Ensure a developer-specified agent account exists for easy login
  useEffect(() => {
    try {
      const agentEmail = "agent.you@example.com";

      // ensure mock_users contains the agent user
      const rawUsers = localStorage.getItem("mock_users");
      const users = rawUsers ? JSON.parse(rawUsers) as any[] : [];
      const hasAgentUser = users.some((u) => String(u.email).toLowerCase() === agentEmail);
      if (!hasAgentUser) {
        users.push({
          id: `agent-user-${Date.now()}`,
          name: "You Agent",
          email: agentEmail,
          phone: "08010000000",
          address: "",
          password: "agentpass123",
          createdAt: new Date().toISOString(),
          role: "agent",
        });
        localStorage.setItem("mock_users", JSON.stringify(users));
        // eslint-disable-next-line no-console
        console.info(`Seeded agent user: ${agentEmail} / agentpass123`);
      }

      // ensure mock_agents contains a matching agent record
      const rawAgents = localStorage.getItem("mock_agents");
      const agents = rawAgents ? JSON.parse(rawAgents) as any[] : [];
      const hasAgentRecord = agents.some((a) => String(a.email).toLowerCase() === agentEmail);
      if (!hasAgentRecord) {
        agents.push({
          id: `agent-you-${Date.now()}`,
          name: "You Agent",
          email: agentEmail,
          phone: "08010000000",
          location: "Jos North",
          image: "",
          paid: false,
          approved: true,
          createdAt: new Date().toISOString(),
        });
        localStorage.setItem("mock_agents", JSON.stringify(agents));
        // eslint-disable-next-line no-console
        console.info(`Seeded agent record for: ${agentEmail}`);
      }
    } catch (e) {
      // ignore
    }
  }, []);

  const login = (opts?: { isAdmin?: boolean; user?: UserInfo }) => {
    setAuth({ isAuthenticated: true, isAdmin: !!opts?.isAdmin, user: opts?.user ?? null });
  };

  const logout = () => {
    setAuth(defaultAuth);
    try {
      (async () => {
        try {
          const name = "firebase/auth";
          const mod = await import(/* @vite-ignore */ name);
          const { signOut } = mod as any;
          if (firebaseAuth) await signOut(firebaseAuth as any);
        } catch (e) {
          // ignore
        }
      })();
    } catch (e) {
      // ignore
    }
  };

  const signInWithFirebase = async (email: string, password: string) => {
    if (!firebaseAuth) return false;
    try {
      const name = "firebase/auth";
      const mod = await import(/* @vite-ignore */ name);
      const { signInWithEmailAndPassword } = mod as any;
      const cred = await signInWithEmailAndPassword(firebaseAuth as any, email, password);
      const token = await cred.user.getIdToken();
      // store token for API calls
      try {
        localStorage.setItem('id_token', token);
      } catch (e) {
        // ignore
      }
      setAuth({ isAuthenticated: true, isAdmin: false, user: { name: cred.user.displayName || '', email: cred.user.email || '' } });
      return true;
    } catch (e) {
      return false;
    }
  };

  const getAuthHeaders = async () => {
    try {
      // prefer firebase current user
      if (firebaseAuth && (firebaseAuth as any).currentUser) {
        const t = await (firebaseAuth as any).currentUser.getIdToken();
        return { Authorization: `Bearer ${t}` };
      }
      const t = localStorage.getItem('id_token');
      if (t) return { Authorization: `Bearer ${t}` };
    } catch (e) {
      // ignore
    }
    return {};
  };

  return <AuthContext.Provider value={{ auth, login, logout, signInWithFirebase, getAuthHeaders }}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

export default AuthContext;
