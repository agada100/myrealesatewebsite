import { Link } from "react-router-dom";
import { MapPin, Bed, Bath, Maximize, Heart } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";

const formatPrice = (value: string | number) => {
  try {
    let num = typeof value === "string" ? Number(String(value).replace(/[^0-9.-]+/g, "")) : Number(value);
    if (Number.isNaN(num)) return String(value);

    // Round up to a readable figure depending on magnitude
    const abs = Math.abs(num);
    let factor = 1000; // default round to nearest thousand
    if (abs >= 10000000) {
      factor = 1000000; // round to millions
    } else if (abs >= 1000000) {
      factor = 100000; // round to hundred-thousands
    } else if (abs >= 100000) {
      factor = 1000; // thousands
    }
    // round up
    num = Math.ceil(num / factor) * factor;

    return new Intl.NumberFormat("en-NG").format(num);
  } catch (e) {
    return String(value);
  }
};

interface PropertyCardProps {
  id: string;
  title: string;
  location: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  size: string;
  image: string;
  type: "sale" | "rent";
}

const PropertyCard = ({
  id,
  title,
  location,
  price,
  bedrooms,
  bathrooms,
  size,
  image,
  type,
}: PropertyCardProps) => {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <div className="group bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative h-56 overflow-hidden">
        <img
          src={image}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {/* Favorite Button */}
        <button
          onClick={() => setIsFavorite(!isFavorite)}
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white transition-colors"
          aria-label="Add to favorites"
        >
          <Heart
            className={`h-5 w-5 transition-all ${
              isFavorite ? "fill-red-500 text-red-500" : "text-foreground/70"
            }`}
          />
        </button>
        {/* Type Badge */}
        <div className="absolute top-3 left-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
            type === "sale" 
              ? "bg-primary text-primary-foreground" 
              : "bg-secondary text-secondary-foreground"
          }`}>
            For {type === "sale" ? "Sale" : "Rent"}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        {/* Price */}
        <div className="mb-3 flex items-baseline gap-2">
          <p className="text-2xl font-extrabold text-primary tracking-tight">₦{formatPrice(price)}</p>
          {type === "rent" && <span className="text-sm text-muted-foreground">/month</span>}
        </div>

        {/* Title */}
        <Link to={`/property/${id}`}>
          <h3 className="text-lg font-semibold mb-2 hover:text-primary transition-colors line-clamp-1">
            {title}
          </h3>
        </Link>

        {/* Location */}
        <div className="flex items-center gap-2 text-muted-foreground mb-4">
          <MapPin className="h-4 w-4" />
          <span className="text-sm line-clamp-1">{location}</span>
        </div>

        {/* Features */}
        <div className="flex items-center gap-4 pb-4 border-b border-border">
          <div className="flex items-center gap-1.5">
            <Bed className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{bedrooms}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Bath className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{bathrooms}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Maximize className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">{size}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-4 flex gap-2">
          <Link to={`/property/${id}`} className="flex-1">
            <Button variant="default" className="w-full">
              View Details
            </Button>
          </Link>
          <Button variant="outline" size="default">
            Contact
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
