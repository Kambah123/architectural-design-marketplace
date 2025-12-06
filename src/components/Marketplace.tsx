import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { DesignCard } from "./DesignCard";
import { useState } from "react";
import { Search, Filter } from "lucide-react";

interface MarketplaceProps {
  onViewDesign: (id: string) => void;
}

export function Marketplace({ onViewDesign }: MarketplaceProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
  const [showFilters, setShowFilters] = useState(false);

  const searchResults = useQuery(
    api.designs.search,
    searchQuery.trim() ? { 
      query: searchQuery.trim(),
      category: selectedCategory,
      limit: 50 
    } : "skip"
  );

  const allDesigns = useQuery(
    api.designs.list,
    !searchQuery.trim() ? { 
      category: selectedCategory,
      limit: 50 
    } : "skip"
  );

  const designs = searchQuery.trim() ? searchResults : allDesigns;

  const categories = [
    { id: "residential", name: "Residential" },
    { id: "commercial", name: "Commercial" },
    { id: "interior", name: "Interior" },
    { id: "landscape", name: "Landscape" },
    { id: "concept", name: "Concept" },
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-4">Marketplace</h1>
        <p className="text-gray-400">
          Browse and purchase premium architectural designs
        </p>
      </div>

      {/* Search and Filters */}
      <div className="mb-8 space-y-4">
        {/* Search Bar */}
        <form onSubmit={handleSearch} className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search designs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-[#1A1D23] border border-[#2A2D34] rounded-xl text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </form>

        {/* Filter Toggle */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 bg-[#1A1D23] border border-[#2A2D34] rounded-lg text-gray-300 hover:bg-[#2A2D34] transition-colors"
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
          
          {(selectedCategory || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory(undefined);
                setSearchQuery("");
              }}
              className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Category Filters */}
        {showFilters && (
          <div className="bg-[#1A1D23] border border-[#2A2D34] rounded-xl p-4">
            <h3 className="font-medium mb-3">Categories</h3>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedCategory(undefined)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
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
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    selectedCategory === category.id
                      ? "bg-blue-500 text-white"
                      : "bg-[#2A2D34] text-gray-300 hover:bg-[#3A3D44]"
                  }`}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <div>
        {designs === undefined ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-[#2A2D34] rounded-xl h-64 mb-4"></div>
                <div className="bg-[#2A2D34] rounded h-4 mb-2"></div>
                <div className="bg-[#2A2D34] rounded h-3 w-2/3"></div>
              </div>
            ))}
          </div>
        ) : designs.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-gray-400 text-lg mb-2">No designs found</p>
            <p className="text-gray-500">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-400">
                {designs.length} design{designs.length !== 1 ? 's' : ''} found
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {designs.map((design) => (
                <DesignCard
                  key={design._id}
                  design={design}
                  onClick={() => onViewDesign(design._id)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
