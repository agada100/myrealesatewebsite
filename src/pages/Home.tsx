import { useState } from "react";
import { Search } from "lucide-react";
import HeroSlider from "@/components/HeroSlider";
import PropertyCard from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

const Home = () => {
  type PropertyType = "sale" | "rent";

  interface Property {
    id: string;
    title: string;
    location: string;
    price: string; // formatted price, e.g. "45,000,000"
    bedrooms: number;
    bathrooms: number;
    size: string;
    image: string;
    type: PropertyType;
  }

  const featuredProperties: Property[] = [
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

  const [typeQuery, setTypeQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [priceQuery, setPriceQuery] = useState("");
  const [filteredProperties, setFilteredProperties] = useState<Property[]>(featuredProperties);

  const parsePrice = (priceStr: string) => {
    if (!priceStr) return NaN;
    const cleaned = priceStr.replace(/[^0-9.-]/g, "");
    return Number(cleaned);
  };

  const parseQueryRange = (q: string) => {
    // Support formats: "min-max", "max" (treated as max), "min+" (min and up)
    if (!q) return { min: NaN, max: NaN };
    const cleaned = q.replace(/[^0-9\-+]/g, "");
    if (cleaned.includes("-")) {
      const [a, b] = cleaned.split("-").map((s) => Number(s || NaN));
      return { min: a, max: b };
    }
    if (cleaned.endsWith("+")) {
      const n = Number(cleaned.slice(0, -1));
      return { min: n, max: NaN };
    }
    // single number -> treat as max
    const single = Number(cleaned);
    return { min: NaN, max: single };
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const qType = typeQuery.trim().toLowerCase();
    const qLocation = locationQuery.trim().toLowerCase();
    const qPrice = priceQuery.trim();
    const { min, max } = parseQueryRange(qPrice);

    const results = featuredProperties.filter((p) => {
      // type filter
      if (qType) {
        if (!p.type.toLowerCase().includes(qType) && !p.title.toLowerCase().includes(qType)) return false;
      }
      // location filter
      if (qLocation && !p.location.toLowerCase().includes(qLocation)) return false;
      // price filter
      if (qPrice) {
        const pNum = parsePrice(p.price);
        if (!isNaN(min) && !isNaN(max)) {
          if (isNaN(pNum) || pNum < min || pNum > max) return false;
        } else if (!isNaN(min)) {
          if (isNaN(pNum) || pNum < min) return false;
        } else if (!isNaN(max)) {
          if (isNaN(pNum) || pNum > max) return false;
        }
      }
      return true;
    });

    setFilteredProperties(results);
  };

  const handleClear = () => {
    setTypeQuery("");
    setLocationQuery("");
    setPriceQuery("");
    setFilteredProperties(featuredProperties);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <HeroSlider />

      {/* Search Section */}
      <section className="py-12 bg-muted/30">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-card p-6 rounded-lg shadow-lg border border-border">
              <h2 className="text-2xl font-bold mb-6 text-center">Find Your Perfect Property</h2>
              <form onSubmit={handleSearch}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    placeholder="Property type (e.g., Apartment or sale/rent)"
                    className="bg-background"
                    value={typeQuery}
                    onChange={(e) => setTypeQuery((e.target as HTMLInputElement).value)}
                  />
                  <Input
                    placeholder="Location in Jos North"
                    className="bg-background"
                    value={locationQuery}
                    onChange={(e) => setLocationQuery((e.target as HTMLInputElement).value)}
                  />
                  <Input
                    placeholder="Price range (e.g. 1000000-5000000 or 3000000+)"
                    className="bg-background"
                    value={priceQuery}
                    onChange={(e) => setPriceQuery((e.target as HTMLInputElement).value)}
                  />
                </div>

                <div className="flex gap-3 mt-4">
                  <Button type="submit" variant="hero" className="flex-1" size="lg">
                    <Search className="mr-2 h-5 w-5" />
                    Search Properties
                  </Button>
                  <Button type="button" variant="outline" className="w-40" onClick={handleClear}>
                    Clear
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Properties</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Discover our handpicked selection of premium properties in Jos North LGA
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {filteredProperties.map((property) => (
              <PropertyCard key={property.id} {...property} />
            ))}
          </div>

          <div className="text-center">
            <Button variant="outline" size="lg">
              View All Properties
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2">500+</div>
              <div className="text-primary-foreground/80">Properties Listed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2">200+</div>
              <div className="text-primary-foreground/80">Happy Clients</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2">50+</div>
              <div className="text-primary-foreground/80">Verified Agents</div>
            </div>
            <div className="text-center">
              <div className="text-4xl md:text-5xl font-bold mb-2">100%</div>
              <div className="text-primary-foreground/80">Satisfaction Rate</div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose A.U.G HOMES</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Your trusted partner in finding the perfect property in Jos North
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Search className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Easy Property Search</h3>
              <p className="text-muted-foreground">
                Advanced search filters to help you find exactly what you're looking for in Jos North
              </p>
            </div>

            <div className="text-center p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-secondary/10 flex items-center justify-center">
                <Search className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Verified Listings</h3>
              <p className="text-muted-foreground">
                All properties are verified and authenticated by our team of experts
              </p>
            </div>

            <div className="text-center p-6 rounded-lg bg-card border border-border hover:shadow-lg transition-shadow">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-accent/10 flex items-center justify-center">
                <Search className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Expert Support</h3>
              <p className="text-muted-foreground">
                Professional agents ready to assist you throughout your property journey
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
