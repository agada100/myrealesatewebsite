import React from "react";

const Analytics = () => {
  // Mock analytics
  const popularLocations = [
    { name: "Rayfield", count: 120 },
    { name: "Bukuru", count: 90 },
    { name: "Terminus", count: 70 },
  ];

  return (
    <div className="p-8 container mx-auto">
      <h1 className="text-2xl font-bold mb-4">Analytics</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card p-4 rounded border border-border">
          <h2 className="font-semibold mb-2">Popular Locations (Jos North)</h2>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {popularLocations.map((l) => (
              <li key={l.name} className="flex justify-between">
                <span>{l.name}</span>
                <span className="font-semibold">{l.count}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-card p-4 rounded border border-border">
          <h2 className="font-semibold mb-2">Performance Metrics</h2>
          <div className="text-sm text-muted-foreground">
            <div>Daily active users: 224</div>
            <div>Average listing views: 45</div>
            <div>Bounce rate: 28%</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
