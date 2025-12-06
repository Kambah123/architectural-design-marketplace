import { useState, useEffect } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { DesignCard } from "@/components/DesignCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, X } from "lucide-react";
// import { Slider } from "@/components/ui/slider"; // Assuming we might add slider later

export default function Marketplace() {
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [category, setCategory] = useState("all");
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 500);
        return () => clearTimeout(timer);
    }, [search]);

    const designs = useQuery(api.designs.list, {
        search: debouncedSearch,
        category: category === "all" ? undefined : category,
        limit: 50
    });

    const categories = [
        { id: "all", label: "All Categories" },
        { id: "residential", label: "Residential" },
        { id: "commercial", label: "Commercial" },
        { id: "interior", label: "Interior" },
        { id: "landscape", label: "Landscape" },
        { id: "concept", label: "Concept" },
    ];

    return (
        <div className="flex flex-col md:flex-row gap-8 py-8 container min-h-screen">

            {/* Mobile Filter Toggle */}
            <div className="md:hidden flex items-center gap-4 mb-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search marketplace..."
                        className="pl-9 bg-secondary/50 border-input"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <Button variant="outline" onClick={() => setIsMobileFiltersOpen(true)}>
                    <SlidersHorizontal className="h-4 w-4" />
                </Button>
            </div>

            {/* Sidebar Filters */}
            <aside className={`
        fixed inset-0 z-50 bg-background p-6 transition-transform transform md:relative md:transform-none md:w-64 md:border-r md:p-0 md:bg-transparent md:z-0
        ${isMobileFiltersOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
      `}>
                <div className="flex items-center justify-between mb-6 md:hidden">
                    <h2 className="font-heading font-bold text-xl">Filters</h2>
                    <Button variant="ghost" size="icon" onClick={() => setIsMobileFiltersOpen(false)}>
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <div className="space-y-8 sticky top-24">
                    {/* Search (Desktop) */}
                    <div className="hidden md:block relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search..."
                            className="pl-9"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div>
                        <h3 className="font-medium mb-4 text-sm uppercase tracking-wide text-muted-foreground">Categories</h3>
                        <div className="space-y-2">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setCategory(cat.id)}
                                    className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${category === cat.id
                                            ? "bg-primary text-primary-foreground font-medium"
                                            : "hover:bg-muted text-muted-foreground hover:text-foreground"
                                        }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Price Filter Placeholder - can be expanded */}
                    <div>
                        <h3 className="font-medium mb-4 text-sm uppercase tracking-wide text-muted-foreground">Price</h3>
                        <div className="flex gap-2">
                            <Button variant={category === 'free' ? "default" : "outline"} size="sm" className="w-full text-xs">Free</Button>
                            <Button variant="outline" size="sm" className="w-full text-xs">Paid</Button>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Grid */}
            <main className="flex-1">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-2xl font-heading font-bold">
                        {category === 'all' ? 'All Designs' : categories.find(c => c.id === category)?.label}
                    </h1>
                    <span className="text-muted-foreground text-sm">
                        {designs ? `${designs.length} results` : "Loading..."}
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {designs === undefined ? (
                        [...Array(6)].map((_, i) => (
                            <div key={i} className="aspect-[4/5] bg-muted animate-pulse rounded-xl" />
                        ))
                    ) : designs.length === 0 ? (
                        <div className="col-span-full py-20 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
                            <p>No results found for "{debouncedSearch}" in {category}</p>
                            <Button variant="link" onClick={() => { setSearch(""); setCategory("all") }}>Clear filters</Button>
                        </div>
                    ) : (
                        designs.map((design) => (
                            <DesignCard
                                key={design._id}
                                id={design._id}
                                title={design.title}
                                imageUrl={""} // TODO storage
                                authorName={design.author?.displayName || "Unknown"}
                                likes={design.likeCount || 0}
                            />
                        ))
                    )}
                </div>
            </main>
        </div>
    );
}
