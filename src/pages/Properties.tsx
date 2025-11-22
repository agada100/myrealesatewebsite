import { useState, useEffect, useMemo } from "react";
import PropertyCard from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Search, SlidersHorizontal } from "lucide-react";
import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

const Properties = () => {
  const initialIsLarge = typeof window !== "undefined" && !!(window.matchMedia && window.matchMedia("(min-width: 1024px)").matches);
  const [isLarge, setIsLarge] = useState<boolean>(initialIsLarge);
  const [showFilters, setShowFilters] = useState<boolean>(initialIsLarge);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = (e: MediaQueryListEvent) => {
      setIsLarge(e.matches);
      setShowFilters(e.matches);
    };
    if ((mq as any).addEventListener) {
      mq.addEventListener("change", handler as any);
    } else {
      // @ts-ignore
      mq.addListener(handler);
    }
    return () => {
      if ((mq as any).removeEventListener) {
        mq.removeEventListener("change", handler as any);
      } else {
        // @ts-ignore
        mq.removeListener(handler);
      }
    };
  }, []);
  const MAX_PRICE = 100_000_000;
  const [priceRange, setPriceRange] = useState<[number, number]>([0, MAX_PRICE]);
  const [minInput, setMinInput] = useState(String(priceRange[0]));
  const [maxInput, setMaxInput] = useState(String(priceRange[1]));

  useEffect(() => {
    setMinInput(String(priceRange[0]));
    setMaxInput(String(priceRange[1]));
  }, [priceRange]);

  const fullFormat = (v: number) => new Intl.NumberFormat("en-NG").format(v);

  const abbrev = (v: number) => {
    if (v >= 1_000_000_000) return `${+(v / 1_000_000_000).toFixed(1).replace(/\.0$/, "")}B`;
    if (v >= 1_000_000) return `${+(v / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
    if (v >= 1000) return `${+(v / 1000).toFixed(1).replace(/\.0$/, "")}K`;
    return `${v}`;
  };

  // Parse user-entered price strings like "100k", "$100,000", "100000" into numbers
  const parsePrice = (input: string): number | null => {
    if (!input) return null;
    const s = String(input).trim().toLowerCase();
    // remove whitespace and currency symbols
    const cleaned = s.replace(/[,\s\$₦]/g, "");
    // match trailing k/m/b multipliers
    const m = cleaned.match(/^(-?\d+(?:\.\d+)?)(k|m|b)?$/);
    if (!m) return null;
    const num = Number(m[1]);
    if (Number.isNaN(num)) return null;
    const mult = m[2];
    if (mult === "k") return Math.round(num * 1_000);
    if (mult === "m") return Math.round(num * 1_000_000);
    if (mult === "b") return Math.round(num * 1_000_000_000);
    return Math.round(num);
  };

  // Mixed-scale ticks (Option B) and snapping helper
  const ticks = [
    100_000,
    200_000,
    500_000,
    1_000_000,
    2_000_000,
    5_000_000,
    10_000_000,
    25_000_000,
    50_000_000,
    100_000_000,
  ];

  const closestTick = (v: number) => {
    if (v <= ticks[0]) return ticks[0];
    let best = ticks[0];
    let bestDiff = Math.abs(v - best);
    for (let i = 1; i < ticks.length; i++) {
      const diff = Math.abs(v - ticks[i]);
      if (diff < bestDiff) {
        best = ticks[i];
        bestDiff = diff;
      }
    }
    return best;
  };

  // Normalize existing stored properties to the new price range (100k - 100M)
  useEffect(() => {
    try {
      const raw = localStorage.getItem("mock_properties");
      if (!raw) return;
      const stored = JSON.parse(raw) as any[];
      let changed = false;
      const normalized = stored.map((p) => {
        const obj = { ...p };
        const parsed = Number(String(obj.price || "").replace(/[^0-9.-]+/g, "")) || 0;
        const clamped = Math.min(Math.max(parsed, 100_000), MAX_PRICE);
        if (parsed !== clamped) changed = true;
        obj.price = String(clamped);
        return obj;
      });
      if (changed) {
        localStorage.setItem("mock_properties", JSON.stringify(normalized));
        // update in-memory `properties` state so UI reflects migration
        setProperties(normalized.map((p, idx) => ({
          id: p.id || `prop-${idx}`,
          title: p.title || `Property ${idx + 1}`,
          location: (p.title && String(p.title).includes(" in ") ? String(p.title).split(" in ").pop() : p.location) || "Jos North",
          price: p.price || "0",
          bedrooms: p.bedrooms ?? 3,
          bathrooms: p.bathrooms ?? 2,
          size: p.size || "1,200 sqft",
          image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : property1,
          type: (p.type === "rent" ? "rent" : "sale") as const,
        })));
      }
    } catch (e) {
      // ignore migration errors
    }
    // run only once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Expose a manual normalize function so user can force-update stored prices immediately
  const normalizeStoredProperties = () => {
    try {
      const raw = localStorage.getItem("mock_properties");
      if (!raw) {
        // nothing to normalize
        window.alert("No stored properties to normalize. Clearing localStorage will revert to defaults.");
        return;
      }
      const stored = JSON.parse(raw) as any[];
      const normalized = stored.map((p) => {
        const obj = { ...p };
        const parsed = Number(String(obj.price || "").replace(/[^0-9.-]+/g, "")) || 0;
        const clamped = Math.min(Math.max(parsed, 100_000), MAX_PRICE);
        obj.price = String(clamped);
        return obj;
      });
      localStorage.setItem("mock_properties", JSON.stringify(normalized));
      setProperties(normalized.map((p, idx) => ({
        id: p.id || `prop-${idx}`,
        title: p.title || `Property ${idx + 1}`,
        location: (p.title && String(p.title).includes(" in ") ? String(p.title).split(" in ").pop() : p.location) || "Jos North",
        price: p.price || "0",
        bedrooms: p.bedrooms ?? 3,
        bathrooms: p.bathrooms ?? 2,
        size: p.size || "1,200 sqft",
        image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : property1,
        type: (p.type === "rent" ? "rent" : "sale") as const,
      })));
      window.alert("Stored properties normalized to ₦100,000 - ₦100,000,000.");
    } catch (e) {
      window.alert("Failed to normalize stored properties.");
    }
  };

  // Filter state (inputs)
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPropType, setSelectedPropType] = useState("all");
  const [selectedListingType, setSelectedListingType] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("all");
  const [selectedBedrooms, setSelectedBedrooms] = useState("any");
  const [selectedBathrooms, setSelectedBathrooms] = useState("any");

  // Applied filters snapshot (applies when user clicks Apply Filters)
  const [appliedFilters, setAppliedFilters] = useState({
    searchTerm: "",
    propType: "all",
    listingType: "all",
    location: "all",
    bedrooms: "any",
    bathrooms: "any",
    priceRange,
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 10;

  const defaultProperties = [
    {
      id: "1",
      title: "Modern 3-Bedroom Apartment",
      location: "Rayfield, Jos North",
      price: "100,000",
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
      price: "250,000",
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
      price: "1,000,000",
      bedrooms: 2,
      bathrooms: 2,
      size: "950 sqft",
      image: property3,
      type: "sale" as const,
    },
    {
      id: "4",
      title: "Luxury 5-Bedroom Villa",
      location: "Lamingo, Jos North",
      price: "25,000,000",
      bedrooms: 5,
      bathrooms: 4,
      size: "3,500 sqft",
      image: property1,
      type: "sale" as const,
    },
    {
      id: "5",
      title: "Cozy 2-Bedroom Flat",
      location: "Anglo Jos, Jos North",
      price: "5,000,000",
      bedrooms: 2,
      bathrooms: 1,
      size: "750 sqft",
      image: property2,
      type: "rent" as const,
    },
    {
      id: "6",
      title: "Executive 3-Bedroom Terrace",
      location: "Dogon Dutse, Jos North",
      price: "100,000,000",
      bedrooms: 3,
      bathrooms: 3,
      size: "1,800 sqft",
      image: property3,
      type: "sale" as const,
    },
  ];

  const [properties, setProperties] = useState(() => {
    try {
      const raw = localStorage.getItem("mock_properties");
      if (!raw) return defaultProperties;
      const stored = JSON.parse(raw) as any[];
      // map stored shape to PropertyCard props
      return stored.map((p, idx) => {
        const raw = String(p.price || "").replace(/[^0-9.-]+/g, "");
        const num = Number(raw) || 0;
        const clamped = Math.max(100_000, Math.min(num, MAX_PRICE));
        return ({
          id: p.id || `prop-${idx}`,
          title: p.title || `Property ${idx + 1}`,
          location: (p.title && String(p.title).includes(" in ") ? String(p.title).split(" in ").pop() : p.location) || "Jos North",
          price: String(clamped),
          bedrooms: p.bedrooms ?? 3,
          bathrooms: p.bathrooms ?? 2,
          size: p.size || "1,200 sqft",
          image: Array.isArray(p.images) && p.images.length > 0 ? p.images[0] : property1,
          type: (p.type === "rent" ? "rent" : "sale") as const,
        });
      });
    } catch (err) {
      return defaultProperties;
    }
  });

  const filteredProperties = useMemo(() => {
    const pf = properties.filter((p) => {
      try {
        const price = Number(String(p.price).replace(/[^0-9.-]+/g, "")) || 0;
        const [low, high] = appliedFilters.priceRange || priceRange;
        if (price < low || price > high) return false;
        if (appliedFilters.listingType && appliedFilters.listingType !== "all" && p.type !== appliedFilters.listingType) return false;
        if (appliedFilters.propType && appliedFilters.propType !== "all") {
          const want = String(appliedFilters.propType).toLowerCase();
          if (!String(p.title).toLowerCase().includes(want)) return false;
        }
        if (appliedFilters.location && appliedFilters.location !== "all") {
          if (!String(p.location).toLowerCase().includes(String(appliedFilters.location).toLowerCase())) return false;
        }
        if (appliedFilters.bedrooms && appliedFilters.bedrooms !== "any") {
          if (Number(p.bedrooms) < Number(appliedFilters.bedrooms)) return false;
        }
        if (appliedFilters.bathrooms && appliedFilters.bathrooms !== "any") {
          if (Number(p.bathrooms) < Number(appliedFilters.bathrooms)) return false;
        }
        if (appliedFilters.searchTerm) {
          const rawQ = String(appliedFilters.searchTerm).trim();
          const parsedPrice = parsePrice(rawQ);
          if (parsedPrice !== null) {
            // If user searched a numeric price (e.g. 100k), match properties within a tolerance
            // Use a 10% tolerance and a minimum absolute tolerance of 5,000
            const tol = Math.max(5000, Math.round(parsedPrice * 0.1));
            if (Math.abs(price - parsedPrice) > tol) return false;
          } else {
            const q = rawQ.toLowerCase();
            if (!String(p.title).toLowerCase().includes(q)) return false;
          }
        }
        return true;
      } catch (e) {
        return true;
      }
    });
    return pf;
  }, [properties, appliedFilters, priceRange]);

  const goToPage = (n: number) => {
    const next = Math.max(1, Math.min(n, totalPages));
    setCurrentPage(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Pagination calculations
  const totalPages = Math.max(1, Math.ceil(filteredProperties.length / ITEMS_PER_PAGE));
  // ensure current page is valid when filteredProperties changes
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredProperties.length]);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedProperties = filteredProperties.slice(startIndex, endIndex);
  const showingFrom = filteredProperties.length === 0 ? 0 : startIndex + 1;
  const showingTo = Math.min(filteredProperties.length, endIndex);

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground py-12">
        <div className="container mx-auto px-4 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Property Listings</h1>
          <p className="text-lg text-primary-foreground/90">
            Browse our extensive collection of properties in Jos North LGA
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className={`lg:w-80 ${showFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-card p-6 rounded-lg border border-border sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Filters</h2>
                <Button variant="ghost" size="sm" onClick={() => setShowFilters(false)} className="lg:hidden">
                  Close
                </Button>
              </div>

              <div className="space-y-6">
                {/* Search */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search properties..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm((e.target as HTMLInputElement).value)} />
                  </div>
                </div>

                {/* Property Type */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Property Type</label>
                  <Select value={selectedPropType} onValueChange={(v) => setSelectedPropType(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="duplex">Duplex</SelectItem>
                      <SelectItem value="bungalow">Bungalow</SelectItem>
                      <SelectItem value="villa">Villa</SelectItem>
                      <SelectItem value="land">Land</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Listing Type */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Listing Type</label>
                  <Select value={selectedListingType} onValueChange={(v) => setSelectedListingType(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sale or Rent" />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="sale">For Sale</SelectItem>
                      <SelectItem value="rent">For Rent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Location */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Location</label>
                  <Select value={selectedLocation} onValueChange={(v) => setSelectedLocation(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      <SelectItem value="all">All Locations</SelectItem>
                      <SelectItem value="rayfield">Rayfield</SelectItem>
                      <SelectItem value="bukuru">Bukuru</SelectItem>
                      <SelectItem value="terminus">Terminus</SelectItem>
                      <SelectItem value="lamingo">Lamingo</SelectItem>
                      <SelectItem value="anglo">Anglo Jos</SelectItem>
                      <SelectItem value="dogon">Dogon Dutse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Price Range */}
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Price Range (
                    <span title={`₦${fullFormat(0)}`}>₦{abbrev(0)}</span>
                    {' '}-{' '}
                    <span title={`₦${fullFormat(priceRange[1])}`}>₦{abbrev(priceRange[1])}</span>
                    )
                    <div className="text-xs text-muted-foreground mt-1">
                      ₦{fullFormat(0)} - ₦{fullFormat(priceRange[1])}
                    </div>
                  </label>
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-3 mt-4">
                      <div>
                        <label className="text-xs text-muted-foreground">Min Price</label>
                        <Input
                          value={minInput}
                          onChange={(e) => setMinInput((e.target as HTMLInputElement).value)}
                          onBlur={() => {
                            const parsed = (parsePrice(minInput) ?? Number(String(minInput).replace(/[^0-9.-]+/g, ""))) || priceRange[0];
                            const clamped = Math.max(0, Math.min(parsed, priceRange[1] ?? MAX_PRICE));
                            setPriceRange([clamped, priceRange[1]]);
                          }}
                          className="mt-1"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-muted-foreground">Max Price</label>
                        <Input
                          value={maxInput}
                          onChange={(e) => setMaxInput((e.target as HTMLInputElement).value)}
                          onBlur={() => {
                            const parsed = (parsePrice(maxInput) ?? Number(String(maxInput).replace(/[^0-9.-]+/g, ""))) || priceRange[1];
                            const clamped = Math.max(priceRange[0] ?? 100_000, Math.min(parsed, MAX_PRICE));
                            setPriceRange([priceRange[0], clamped]);
                          }}
                          className="mt-1"
                        />
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">You can enter numbers or formats like <code>100k</code>, <code>1.5m</code>.</div>
                  </div>
                  
                  <div className="flex justify-between text-sm mt-2">
                    <div className="text-muted-foreground">Min: ₦{fullFormat(priceRange[0])}</div>
                    <div className="text-muted-foreground">Max: ₦{fullFormat(priceRange[1])}</div>
                  </div>
                </div>

                {/* Bedrooms */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Bedrooms</label>
                  <Select value={selectedBedrooms} onValueChange={(v) => setSelectedBedrooms(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      <SelectItem value="any">Any</SelectItem>
                      <SelectItem value="1">1+</SelectItem>
                      <SelectItem value="2">2+</SelectItem>
                      <SelectItem value="3">3+</SelectItem>
                      <SelectItem value="4">4+</SelectItem>
                      <SelectItem value="5">5+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Bathrooms */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Bathrooms</label>
                  <Select value={selectedBathrooms} onValueChange={(v) => setSelectedBathrooms(v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any" />
                    </SelectTrigger>
                    <SelectContent className="bg-card">
                      <SelectItem value="any">Any</SelectItem>
                      <SelectItem value="1">1+</SelectItem>
                      <SelectItem value="2">2+</SelectItem>
                      <SelectItem value="3">3+</SelectItem>
                      <SelectItem value="4">4+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex gap-2">
                  <Button variant="hero" className="flex-1" onClick={() => {
                    setAppliedFilters({
                      searchTerm,
                      propType: selectedPropType,
                      listingType: selectedListingType,
                      location: selectedLocation,
                      bedrooms: selectedBedrooms,
                      bathrooms: selectedBathrooms,
                      priceRange,
                    });
                    setCurrentPage(1);
                  }}>
                    Apply Filters
                  </Button>
                    <Button variant="outline" className="w-36" onClick={() => {
                    // Reset filter inputs and applied filters
                    const defaultPriceRange: [number, number] = [0, MAX_PRICE];
                    setSearchTerm("");
                    setSelectedPropType("all");
                    setSelectedListingType("all");
                    setSelectedLocation("all");
                    setSelectedBedrooms("any");
                    setSelectedBathrooms("any");
                    setPriceRange(defaultPriceRange);
                    setAppliedFilters({
                      searchTerm: "",
                      propType: "all",
                      listingType: "all",
                      location: "all",
                      bedrooms: "any",
                      bathrooms: "any",
                      priceRange: defaultPriceRange,
                    });
                    setCurrentPage(1);
                  }}>
                    Reset Filters
                  </Button>
                  <Button variant="ghost" className="w-36" onClick={() => normalizeStoredProperties()}>
                    Normalize Prices
                  </Button>
                </div>
              </div>
            </div>
          </aside>

          {/* Properties Grid */}
          <main className="flex-1">
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold">{filteredProperties.length} Properties Found</h2>
                <p className="text-muted-foreground">Showing {showingFrom}-{showingTo} of {filteredProperties.length} results</p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={showFilters ? "default" : "outline"}
                  size="default"
                  onClick={() => setShowFilters(!showFilters)}
                  aria-pressed={showFilters}
                >
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  {showFilters ? "Filters (open)" : "Filters"}
                </Button>
                <Select>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent className="bg-card">
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="bedrooms">Bedrooms</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Properties Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {paginatedProperties.map((property) => (
                <PropertyCard key={property.id} {...property} />
              ))}
            </div>

            {/* Pagination Controls */}
            <div className="mt-6 flex items-center justify-center">
              <nav className="inline-flex items-center space-x-2" aria-label="Pagination">
                <Button variant="outline" size="sm" onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>
                  Previous
                </Button>

                {
                  // generate a sliding window of page numbers around current page
                  (() => {
                    const pages: number[] = [];
                    let start = Math.max(1, currentPage - 2);
                    let end = Math.min(totalPages, currentPage + 2);
                    if (currentPage <= 3) {
                      start = 1;
                      end = Math.min(5, totalPages);
                    }
                    if (currentPage > totalPages - 3) {
                      end = totalPages;
                      start = Math.max(1, totalPages - 4);
                    }
                    for (let i = start; i <= end; i++) pages.push(i);
                    return pages.map((p) => (
                      <Button
                        key={p}
                        variant={p === currentPage ? "default" : "outline"}
                        size="sm"
                        onClick={() => goToPage(p)}
                      >
                        {p}
                      </Button>
                    ));
                  })()
                }

                <Button variant="outline" size="sm" onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>
                  Next
                </Button>
              </nav>
            </div>


          </main>
        </div>
      </div>
    </div>
  );
};

export default Properties;
