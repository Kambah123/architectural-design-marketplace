import { useParams } from "react-router-dom";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Heart, Share2, Download, ShieldCheck, User, Folder } from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";

export default function DesignDetail() {
    const { id } = useParams<{ id: string }>();
    const design = useQuery(api.designs.get, { id: id as Id<"designs"> });

    if (design === undefined) {
        return <div className="animate-pulse h-96 bg-muted rounded-xl container mt-8" />;
    }

    if (design === null) {
        return <div className="container py-20 text-center">Design not found</div>;
    }

    return (
        <div className="container py-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Left Column: Gallery */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="aspect-video bg-muted rounded-xl overflow-hidden relative group">
                        {/* Main Image Placeholder */}
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground bg-secondary/20">
                            View Gallery
                        </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                        {/* Thumbnails */}
                        {[1, 2, 3, 4].map((i) => (
                            <div key={i} className="aspect-square bg-muted rounded-lg cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all" />
                        ))}
                    </div>

                    <div className="prose prose-neutral dark:prose-invert max-w-none pt-8">
                        <h3 className="font-heading text-xl font-semibold">Description</h3>
                        <p className="text-muted-foreground whitespace-pre-line">
                            {design.description || "No description provided."}
                        </p>
                    </div>
                </div>

                {/* Right Column: Info & Actions */}
                <div className="space-y-8">
                    <div>
                        <h1 className="text-3xl font-heading font-bold mb-2">{design.title}</h1>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1.5 bg-muted px-2 py-1 rounded-md">
                                <Folder className="w-3.5 h-3.5" />
                                {design.category}
                            </span>
                            <span>•</span>
                            <span>{new Date(design._creationTime).toLocaleDateString()}</span>
                        </div>
                    </div>

                    <div className="p-6 rounded-xl border bg-card shadow-sm space-y-6">
                        <div className="flex items-center justify-between">
                            <span className="text-2xl font-bold">
                                {design.price > 0 ? `$${(design.price / 100).toFixed(2)}` : "Free"}
                            </span>
                            <span className="text-xs uppercase font-medium text-muted-foreground border px-2 py-0.5 rounded">
                                License: Personal
                            </span>
                        </div>

                        <div className="space-y-3">
                            <Button className="w-full h-12 text-base relative overflow-hidden group">
                                {design.price > 0 ? "Buy Now" : "Download Free"}
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                            </Button>
                            <div className="flex gap-3">
                                <Button variant="outline" className="flex-1 gap-2">
                                    <Heart className="w-4 h-4" /> Save
                                </Button>
                                <Button variant="outline" className="flex-1 gap-2">
                                    <Share2 className="w-4 h-4" /> Share
                                </Button>
                            </div>
                        </div>

                        <div className="text-xs text-muted-foreground space-y-2 pt-2 border-t">
                            <div className="flex items-center gap-2">
                                <ShieldCheck className="w-3.5 h-3.5 text-green-500" />
                                <span>Secure payment via Paystack</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 rounded-xl border bg-secondary/5">
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                            <User className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <div>
                            <p className="font-medium text-sm">Created by</p>
                            <Link to={`/profile/${design.authorId}`} className="font-bold hover:underline">
                                {design.author?.displayName || "Anonymous"}
                            </Link>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {design.tags?.map((tag) => (
                            <span key={tag} className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">
                                #{tag}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
