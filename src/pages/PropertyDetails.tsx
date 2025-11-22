import { useParams, Link, useNavigate } from "react-router-dom";
import { MapPin, Bed, Bath, Maximize, Heart, Share2, Mail, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription, DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const PropertyDetails = () => {
  const { id } = useParams();
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  // Mock property data
  const property = {
    id: id || "1",
    title: "Luxury 4 Bedroom Duplex with BQ",
    location: "Rayfield, Jos North",
    price: "45,000,000",
    type: "sale" as const,
    bedrooms: 4,
    bathrooms: 3,
    size: "450 sqm",
    description: "Beautiful 4 bedroom duplex with a Boys Quarter, located in the serene Rayfield area of Jos North. This property features modern finishes, spacious rooms, a well-equipped kitchen, and a large compound with ample parking space. Perfect for families looking for comfort and luxury in a prime location.",
    features: [
      "Air Conditioning",
      "Fitted Kitchen",
      "Balcony",
      "Parking Space",
      "Security",
      "Generator",
      "Water Supply",
      "Tiled Floors"
    ],
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop"
    ],
    agent: {
      name: "Chidi Okafor",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop",
      rating: 4.8,
      properties: 23
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied to clipboard!");
  };

  const navigate = useNavigate();
  const { auth } = useAuth();

  const handleContact = () => {
    // navigate to chat page with property context
    navigate(`/chat?propertyId=${encodeURIComponent(property.id)}&title=${encodeURIComponent(property.title)}`);
  };

  const handlePurchase = () => {
    // (deprecated) use confirm dialog instead
  };

  const [openPurchase, setOpenPurchase] = useState(false);

  const confirmPurchase = () => {
    // show success message to user
    toast.success("Your agent will contact you shortly!");

    // create admin notification in localStorage
    try {
      const raw = localStorage.getItem("admin_notifications");
      const existing = raw ? JSON.parse(raw) as any[] : [];
      const userLabel = auth?.user?.name || auth?.user?.email || "Guest";
      const notif = {
        id: `notif-${Date.now()}`,
        type: "purchase_intent",
        propertyId: property.id,
        propertyTitle: property.title,
        user: userLabel,
        timestamp: new Date().toISOString(),
        read: false,
      };
      existing.unshift(notif);
      localStorage.setItem("admin_notifications", JSON.stringify(existing));
      // notify in-tab listeners that admin notifications changed
      try { window.dispatchEvent(new Event('admin_notifications_changed')); } catch (e) {}
    } catch (e) {
      // ignore
    }
    setOpenPurchase(false);
    // navigate to checkout page so user can complete payment
    try {
      navigate(`/checkout?propertyId=${encodeURIComponent(property.id)}&title=${encodeURIComponent(property.title)}`);
    } catch (e) {
      // ignore navigation errors
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-6">
        <Link to="/properties">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Properties
          </Button>
        </Link>
      </div>

      {/* Image Gallery */}
      <section className="container mx-auto px-4 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative h-[400px] md:h-[500px] rounded-lg overflow-hidden">
            <img
              src={property.images[selectedImage]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            {property.images.slice(1).map((img, idx) => (
              <div
                key={idx}
                className="relative h-[120px] md:h-[160px] rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity"
                onClick={() => setSelectedImage(idx + 1)}
              >
                <img src={img} alt={`Property ${idx + 2}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Property Details */}
      <section className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <Badge className="mb-2">
                      For {property.type === "sale" ? "Sale" : "Rent"}
                    </Badge>
                    <h1 className="text-3xl font-bold mb-2">{property.title}</h1>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>{property.location}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setIsFavorite(!isFavorite)}
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          isFavorite ? "fill-red-500 text-red-500" : ""
                        }`}
                      />
                    </Button>
                    <Button variant="outline" size="icon" onClick={handleShare}>
                      <Share2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                <div className="text-3xl font-bold text-primary mb-6">
                  ₦{property.price}
                </div>

                <div className="flex items-center gap-6 pb-6 border-b">
                  <div className="flex items-center gap-2">
                    <Bed className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{property.bedrooms} Beds</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bath className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{property.bathrooms} Baths</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Maximize className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{property.size}</span>
                  </div>
                </div>

                <div className="pt-6">
                  <h2 className="text-xl font-bold mb-4">Description</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    {property.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold mb-4">Features & Amenities</h2>
                <div className="grid grid-cols-2 gap-3">
                  {property.features.map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <div className="h-2 w-2 rounded-full bg-primary" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Contact Agent</h3>
                <div className="flex items-center gap-3 mb-6">
                  <img
                    src={property.agent.image}
                    alt={property.agent.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold">{property.agent.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {property.agent.properties} Properties
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <Button variant="outline" className="w-full gap-2" onClick={handleContact}>
                    <Mail className="h-4 w-4" />
                    Send Message
                  </Button>
                  <Dialog open={openPurchase} onOpenChange={setOpenPurchase}>
                    <DialogTrigger asChild>
                      <Button className="w-full mt-2">Purchase</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Confirm Purchase</DialogTitle>
                        <DialogDescription>Are you sure you want to express interest in purchasing this property? An agent will contact you shortly.</DialogDescription>
                      </DialogHeader>
                      <div className="mt-4 flex gap-2 justify-end">
                        <Button variant="outline" onClick={() => setOpenPurchase(false)}>Cancel</Button>
                        <Button onClick={confirmPurchase}>Confirm</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">Location</h3>
                <div className="aspect-video rounded-lg overflow-hidden">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d63041.74842332612!2d8.858896!3d9.899961!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x105273f4e3b7e6c5%3A0x6be72c6e3c6f7e3!2sJos%20North%2C%20Plateau!5e0!3m2!1sen!2sng!4v1234567890"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PropertyDetails;
