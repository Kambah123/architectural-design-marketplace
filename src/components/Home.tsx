import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { DesignCard } from "./DesignCard";
import { useState } from "react";

interface HomeProps {
  onViewDesign: (id: string) => void;
}

export function Home({ onViewDesign }: HomeProps) {
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  
  const featuredDesigns = useQuery(api.designs.list, { featured: true, limit: 6 });
  const recentDesigns = useQuery(api.designs.list, { 
    category: selectedCategory,
    limit: 20 
  });

  const categories = [
    { id: "residential", name: "Residential" },
    { id: "commercial", name: "Commercial" },
    { id: "interior", name: "Interior" },
    { id: "landscape", name: "Landscape" },
    { id: "concept", name: "Concept" },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="text-center mb-16">
        <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-400 to-orange-400 bg-clip-text text-transparent">
          Premium Architectural Designs
        </h1>
        <p className="text-xl text-gray-400 max-w-2xl mx-auto">
          Discover exceptional architectural designs from talented creators worldwide. 
          Find inspiration, purchase premium plans, and bring your vision to life.
        </p>
      </section>

      {/* Featured Designs */}
      {featuredDesigns && featuredDesigns.length > 0 && (
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-8">Featured Designs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredDesigns.map((design) => (
              <DesignCard
                key={design._id}
                design={design}
                onClick={() => onViewDesign(design._id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Category Filter */}
      <section className="mb-8">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setSelectedCategory(undefined)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              !selectedCategory
                ? "bg-blue-500 text-white"
                : "bg-[#2A2D34] text-gray-300 hover:bg-[#3A3D44]"
            }`}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? "bg-blue-500 text-white"
                  : "bg-[#2A2D34] text-gray-300 hover:bg-[#3A3D44]"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {/* Recent Designs */}
      <section>
        <h2 className="text-2xl font-bold mb-8">
          {selectedCategory 
            ? `${categories.find(c => c.id === selectedCategory)?.name} Designs`
            : "Latest Designs"
          }
        </h2>
        
        {recentDesigns === undefined ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-[#2A2D34] rounded-xl h-64 mb-4"></div>
                <div className="bg-[#2A2D34] rounded h-4 mb-2"></div>
                <div className="bg-[#2A2D34] rounded h-3 w-2/3"></div>
              </div>
            ))}
          </div>
        ) : recentDesigns.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg">No designs found in this category.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {recentDesigns.map((design) => (
              <DesignCard
                key={design._id}
                design={design}
                onClick={() => onViewDesign(design._id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
