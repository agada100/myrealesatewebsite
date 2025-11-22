import React, { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Star, MapPin, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import PropertyCard from "@/components/PropertyCard";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";
import { toast } from "sonner";

type Agent = any;

const sampleProperties = [
  {
    id: "1",
    title: "Modern 3-Bedroom Apartment",
    location: "Rayfield, Jos North",
    price: "45,000,000",
    bedrooms: 3,
    bathrooms: 2,
    size: "1,200 sqft",
    image: property1,
    type: "sale" as const,
  },
  {
    id: "2",
    title: "Elegant 4-Bedroom Duplex",
    location: "Bukuru, Jos North",
    price: "1,500,000",
    bedrooms: 4,
    bathrooms: 3,
    size: "2,500 sqft",
    image: property2,
    type: "rent" as const,
  },
  {
    id: "3",
    title: "Spacious 2-Bedroom Bungalow",
    location: "Terminus, Jos North",
    price: "28,000,000",
    bedrooms: 2,
    bathrooms: 2,
    size: "950 sqft",
    image: property3,
    type: "sale" as const,
  },
];

const AgentProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState("");

  useEffect(() => {
    // try load from mock_agents
    try {
      const raw = localStorage.getItem("mock_agents");
      const agents = raw ? (JSON.parse(raw) as any[]) : [];
      const found = agents.find((a) => String(a.id) === String(id));
      if (found) {
        setAgent(found);
      } else {
        // fallback to a small sample if not found
        const sample = {
          id: id ?? "sample",
          name: "Agent",
          location: "Jos North",
          image: "",
          bio: "Experienced agent",
        } as Agent;
        setAgent(sample);
      }
    } catch (e) {
      setAgent(null);
    }

    // load reviews
    try {
      const rawR = localStorage.getItem("mock_reviews");
      const all = rawR ? (JSON.parse(rawR) as any[]) : [];
      const agentReviews = all.filter((r) => String(r.agentId) === String(id));
      setReviews(agentReviews);
    } catch (e) {
      setReviews([]);
    }
  }, [id]);

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    const sum = reviews.reduce((s, r) => s + (r.rating || 0), 0);
    return +(sum / reviews.length).toFixed(1);
  }, [reviews]);

  const addReview = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      toast.error("Please provide your name and a comment");
      return;
    }
    const newR = { id: `${Date.now()}-${Math.random()}`, agentId: id, name, rating, comment, createdAt: new Date().toISOString() };
    const rawR = localStorage.getItem("mock_reviews");
    const all = rawR ? (JSON.parse(rawR) as any[]) : [];
    all.unshift(newR);
    localStorage.setItem("mock_reviews", JSON.stringify(all));
    setReviews((s) => [newR, ...s]);
    setName("");
    setRating(5);
    setComment("");
    toast.success("Review submitted");
  };

  // determine agent properties: try mock properties first
  const agentProperties = useMemo(() => {
    try {
      const raw = localStorage.getItem("mock_properties");
      const props = raw ? (JSON.parse(raw) as any[]) : [];
      const p = props.filter((p) => String(p.agentId) === String(id));
      if (p.length) return p;
    } catch (e) {}
    // fallback: return sample properties that match agent.location
    if (!agent) return sampleProperties;
    return sampleProperties.filter((p) => agent.location && p.location?.toLowerCase().includes((agent.location as string).toLowerCase()));
  }, [agent, id]);

  if (!agent) return <div className="p-8">Agent not found</div>;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card p-6">
        <div className="flex gap-6 items-center">
          {agent.image ? (
            <img src={agent.image} alt={agent.name} className="h-32 w-32 object-cover object-center rounded-full" />
          ) : (
            <div className="h-32 w-32 rounded-full bg-muted flex items-center justify-center text-xl font-bold">{(agent.name || "A").charAt(0)}</div>
          )}
          <div>
            <h1 className="text-2xl font-bold">{agent.name}</h1>
            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="flex items-center gap-1"><Star className="h-4 w-4 text-yellow-400" /> {avgRating} ({reviews.length})</div>
              {agent.location && <div className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {agent.location}</div>}
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{agent.bio ?? "No bio available."}</p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Properties by {agent.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {agentProperties.length ? (
                agentProperties.map((p) => <PropertyCard key={p.id} {...p} />)
              ) : (
                <div className="text-muted-foreground">No properties listed by this agent yet.</div>
              )}
            </div>
          </div>

          <aside>
            <div className="bg-card p-4 rounded border border-border mb-4">
              <h3 className="font-semibold mb-2">Leave a review</h3>
              <form onSubmit={addReview} className="space-y-3">
                <div>
                  <Label>Your name</Label>
                  <Input value={name} onChange={(e) => setName((e.target as HTMLInputElement).value)} />
                </div>
                <div>
                  <Label>Rating (1-5)</Label>
                  <Input type="number" min={1} max={5} value={rating} onChange={(e) => setRating(Number((e.target as HTMLInputElement).value))} />
                </div>
                <div>
                  <Label>Comment</Label>
                  <Input value={comment} onChange={(e) => setComment((e.target as HTMLInputElement).value)} />
                </div>
                <Button type="submit" className="w-full">Submit Review</Button>
              </form>
            </div>

            <div className="bg-card p-4 rounded border border-border">
              <h3 className="font-semibold mb-3">Reviews</h3>
              {reviews.length === 0 && <div className="text-muted-foreground">No reviews yet.</div>}
              {reviews.map((r) => (
                <div key={r.id} className="mb-3">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{r.name}</div>
                    <div className="text-sm text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</div>
                  </div>
                  <div className="text-sm text-muted-foreground">Rating: {r.rating}</div>
                  <div className="mt-1">{r.comment}</div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default AgentProfile;
