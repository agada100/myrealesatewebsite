import { useState } from "react";
import { Link } from "react-router-dom";
import { Star, MapPin, Building2, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Agent {
  id: string;
  name: string;
  location: string;
  rating: number;
  reviews: number;
  properties: number;
  specialization: string;
  image: string;
  bio: string;
}

const sampleAgents: Agent[] = [
  {
    id: "1",
    name: "Chidi Okafor",
    location: "Rayfield, Jos North",
    rating: 4.95,
    reviews: 128,
    properties: 42,
    specialization: "Residential Sales",
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop",
    bio: "Top-performing residential sales agent with a track record of matching families to ideal homes across Jos North. Known for clear communication and excellent negotiation skills."
  },
  {
    id: "2",
    name: "Amina Bello",
    location: "Bukuru, Jos North",
    rating: 4.9,
    reviews: 102,
    properties: 37,
    specialization: "Commercial Properties",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop",
    bio: "Specialist in commercial sales and investment-grade rental properties; helps businesses find strategic locations with strong ROI potential."
  },
  {
    id: "3",
    name: "Ibrahim Musa",
    location: "Dogon Dutse, Jos North",
    rating: 4.85,
    reviews: 78,
    properties: 29,
    specialization: "Property Development",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop",
    bio: "Experienced developer and project manager focusing on quality, timely delivery and sustainable designs across new developments."
  },
  {
    id: "4",
    name: "Grace Pwajok",
    location: "Zaria Road, Jos North",
    rating: 4.92,
    reviews: 95,
    properties: 33,
    specialization: "Residential Rentals",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop",
    bio: "Dedicated rental specialist helping families and professionals secure comfortable, well-priced homes with great landlords."
  },
  {
    id: "5",
    name: "Daniel Gyang",
    location: "Lamingo, Jos North",
    rating: 4.8,
    reviews: 64,
    properties: 21,
    specialization: "Land Sales",
    image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop",
    bio: "Trusted advisor for land acquisitions and development projects, with deep local market knowledge and strong legal compliance practice."
  },
  {
    id: "6",
    name: "Blessing Dung",
    location: "Rantya, Jos North",
    rating: 4.9,
    reviews: 88,
    properties: 27,
    specialization: "Luxury Homes",
    image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop",
    bio: "Specializes in high-end residential properties and bespoke client services for premium buyers and sellers."
  },
  {
    id: "7",
    name: "Samuel Kalu",
    location: "Anglo Jos, Jos North",
    rating: 4.86,
    reviews: 54,
    properties: 18,
    specialization: "Residential Sales",
    image: "https://images.unsplash.com/photo-1545996124-1f6a6b0b0c3b?w=400&h=400&fit=crop",
    bio: "Client-first agent focused on family homes and relocation support; offers personalized tours and post-sale assistance."
  },
  {
    id: "8",
    name: "Ngozi Eze",
    location: "Terminus, Jos North",
    rating: 4.88,
    reviews: 71,
    properties: 24,
    specialization: "Property Management",
    image: "https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=400&h=400&fit=crop",
    bio: "Expert in property management and landlord services; keeps properties tenanted and maintained for optimal returns."
  },
  {
    id: "9",
    name: "Aisha Musa",
    location: "Rayfield, Jos North",
    rating: 4.94,
    reviews: 120,
    properties: 44,
    specialization: "Luxury & Waterfront",
    image: "https://images.unsplash.com/photo-1544005310-3f84b5b6e9b5?w=400&h=400&fit=crop",
    bio: "Top luxury listings agent with a focus on premium locations, exceptional staging and fast sales for high-value properties."
  },
  {
    id: "10",
    name: "John Adeyemi",
    location: "Bukuru, Jos North",
    rating: 4.87,
    reviews: 68,
    properties: 20,
    specialization: "Land & Commercial",
    image: "https://images.unsplash.com/photo-1547425260-6d7f5f0b8b1e?w=400&h=400&fit=crop",
    bio: "Strong background in land transactions and commercial deals; helps investors identify strategic opportunities."
  }
];

const Agents = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState<string>("all");
  const [hoveredImage, setHoveredImage] = useState<string | null>(null);
  // load approved agents from mock storage
  const loadApprovedAgents = (): Agent[] => {
    try {
      const raw = localStorage.getItem("mock_agents");
      if (!raw) return [];
      const items = JSON.parse(raw) as any[];
      return items
        .filter((it) => it.approved)
        .map((it) => ({
          id: it.id,
          name: it.name,
          location: it.location || "",
          rating: it.rating ?? 4.5,
          reviews: it.reviews ?? 0,
          properties: it.properties ?? 0,
          specialization: it.specialization ?? "Agent",
          image: it.image || it.image || "",
          bio: it.bio ?? "",
        } as Agent));
    } catch (e) {
      return [];
    }
  };

  const approvedAgents = loadApprovedAgents();

  const specializations = ["all", "Residential Sales", "Commercial Properties", "Property Development", "Residential Rentals", "Land Sales", "Luxury Homes"];

  const allAgents = [...approvedAgents, ...sampleAgents];


  const filteredAgents = allAgents.filter(agent => {
    const matchesSearch = agent.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         agent.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpec = selectedSpecialization === "all" || agent.specialization === selectedSpecialization;
    return matchesSearch && matchesSpec;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hover preview overlay for full image (pointer-events-none so it doesn't block hover) */}
      {hoveredImage && (
        <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
          <div className="bg-black/40 p-4 rounded">
            <img src={hoveredImage} alt="preview" className="max-w-[90vw] max-h-[90vh] object-contain rounded shadow-lg" />
          </div>
        </div>
      )}
      {/* Header */}
      <section className="bg-gradient-to-br from-primary/10 via-secondary/10 to-background py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Our Trusted Agents</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Connect with experienced real estate professionals serving Jos North Local Government Area
            </p>
            
            {/* Search Bar */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search agents by name or location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button variant="default">Search</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b bg-background/95 sticky top-16 z-40 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {specializations.map((spec) => (
              <Button
                key={spec}
                variant={selectedSpecialization === spec ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSpecialization(spec)}
                className="whitespace-nowrap"
              >
                {spec === "all" ? "All Agents" : spec}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Agents Grid */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAgents.map((agent) => (
              <Card key={agent.id} className="overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <CardHeader className="p-0">
                  <div
                    className="relative h-48 overflow-hidden"
                    onMouseEnter={() => agent.image && setHoveredImage(agent.image)}
                    onMouseLeave={() => setHoveredImage(null)}
                  >
                    <img
                      src={agent.image}
                      alt={agent.name}
                      className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-110"
                    />
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-background/90 backdrop-blur">
                        <Star className="h-3 w-3 fill-yellow-500 text-yellow-500 mr-1" />
                        {agent.rating} ({agent.reviews})
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-2">{agent.name}</h3>
                  <div className="flex items-center gap-2 text-muted-foreground mb-3">
                    <MapPin className="h-4 w-4" />
                    <span className="text-sm">{agent.location}</span>
                  </div>
                  <Badge variant="secondary" className="mb-4">
                    {agent.specialization}
                  </Badge>
                  <p className="text-sm text-muted-foreground mb-4">{agent.bio}</p>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 pb-4 border-b">
                    <div className="flex items-center gap-1">
                      <Building2 className="h-4 w-4" />
                      <span>{agent.properties} Properties</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4" />
                      <span>{agent.reviews} Reviews</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Link to={`/agent/${agent.id}`} className="flex-1">
                      <Button variant="default" className="w-full">View Profile</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredAgents.length === 0 && (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">No agents found matching your criteria</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Agents;
