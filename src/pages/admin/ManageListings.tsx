import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import PropertyCard from "@/components/PropertyCard";
import property1 from "@/assets/property-1.jpg";

const initial = [
  { id: "1", title: "Modern 3-Bedroom Apartment", location: "Rayfield", price: "45,000,000", image: property1 },
  { id: "2", title: "Elegant Duplex", location: "Bukuru", price: "1,500,000", image: property1 },
];

const ManageListings = () => {
  const [listings, setListings] = useState(initial);

  const remove = (id: string) => setListings((s) => s.filter((l) => l.id !== id));
  const approveAll = () => {
    // mock bulk action
    alert("Approved all listings (mock)");
  };

  return (
    <div className="p-8 container mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Manage Listings</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={approveAll}>
            Approve All
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings.map((l) => (
          <div key={l.id} className="space-y-2">
            <PropertyCard {...{ id: l.id, title: l.title, location: l.location, price: l.price, bedrooms: 3, bathrooms: 2, size: "1200 sqft", image: l.image, type: "sale" }} />
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => remove(l.id)}>Delete</Button>
              <Button variant="secondary">Edit</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageListings;
