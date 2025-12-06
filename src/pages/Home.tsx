import { Button } from "@/components/ui/button"
import { DesignCard } from "@/components/DesignCard";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Link } from "react-router-dom";

export default function Home() {
    const designs = useQuery(api.designs.list, { limit: 20 });

    return (
        <div className="space-y-12 pb-12">
            {/* Hero Section */}
            <section className="text-center space-y-6 py-12 md:py-20 relative overflow-hidden">
                {/* Background Decorative Blob (Optional) */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-accent/5 rounded-full blur-3xl -z-10" />

                <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold tracking-tight text-foreground">
                    Curated Architectural <br className="hidden md:block" /> <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Excellence</span>
                </h1>
                <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                    The premier marketplace for student projects, BIM components, and premium design resources.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
                    <Link to="/marketplace">
                        <Button size="lg" className="rounded-full px-8 h-12 text-base shadow-lg shadow-primary/20 w-full sm:w-auto">Browse Designs</Button>
                    </Link>
                    <Link to="/upload">
                        <Button size="lg" variant="outline" className="rounded-full px-8 h-12 text-base border-muted-foreground/20 w-full sm:w-auto">Upload Work</Button>
                    </Link>
                </div>
            </section>

            {/* Masonry Grid */}
            <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6 px-2">
                {designs === undefined ? (
                    // Loading Skeletons
                    [...Array(8)].map((_, i) => (
                        <div key={i} className="aspect-[4/5] bg-muted animate-pulse rounded-xl break-inside-avoid mb-6" />
                    ))
                ) : designs.length === 0 ? (
                    <div className="col-span-full text-center py-20 text-muted-foreground bg-muted/30 rounded-xl border border-dashed border-muted">
                        <p>No designs found. Be the first to upload!</p>
                    </div>
                ) : (
                    designs.map((design) => (
                        <DesignCard
                            key={design._id}
                            id={design._id}
                            title={design.title}
                            imageUrl={""} // TODO: Resolve storage URL
                            authorName={design.author?.displayName || "Unknown Architect"}
                            likes={design.likeCount || 0}
                        />
                    ))
                )}
            </div>
        </div>
    )
}
