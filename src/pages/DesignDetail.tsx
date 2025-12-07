import { useParams, Link } from "react-router-dom";
import { useQuery } from "convex/react";
import { useConvexAuth } from "@convex-dev/auth/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Heart, Share2, Download, ShieldCheck, User, Folder, Lock } from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";
import FlutterwaveButton from "@/components/payment/FlutterwaveButton";
import { toast } from "sonner";
import { useState } from "react";

export default function DesignDetail() {
    const { id } = useParams<{ id: string }>();
    const design = useQuery(api.designs.get, { id: id as Id<"designs"> });
    const { isAuthenticated } = useConvexAuth();
    const [downloading, setDownloading] = useState(false);

    if (design === undefined) {
        return <div className="animate-pulse h-96 bg-muted rounded-xl container mt-8" />;
    }

    if (design === null) {
        return <div className="container py-20 text-center">Design not found</div>;
    }

    const handleDownload = () => {
        // Real logic would fetch signed URL from Convex
        setDownloading(true);
        setTimeout(() => {
            setDownloading(false);
            toast.success("Download started!");
            // Temporary demo link
            window.open("https://github.com/Kambah123", "_blank");
        }, 1500);
    };

    return (
        <div className="container py-8 max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                {/* Left Column: Gallery */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="aspect-video bg-muted rounded-xl overflow-hidden relative group">
                        {/* Main Image Placeholder - Real implementation would use design.imageIds[0] */}
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground bg-secondary/20">
                            {design.hasPurchased ? (
                                <span className="text-green-600 font-bold bg-green-100 px-4 py-2 rounded-full">
                                    Unlocked & Ready
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <Lock className="w-5 h-5" />
                                    Watermarked Preview
                                </span>
                            )}
                        </div>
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
                        </div>
                    </div>

                    <div className="p-6 rounded-xl border bg-card shadow-sm space-y-6">
                        <div className="flex items-center justify-between">
                            <span className="text-2xl font-bold">
                                {design.price > 0 ? `₦${design.price.toLocaleString()}` : "Free"}
                            </span>
                            <span className="text-xs uppercase font-medium text-muted-foreground border px-2 py-0.5 rounded">
                                License: Personal
                            </span>
                        </div>

                        <div className="space-y-3">
                            {design.hasPurchased || design.price === 0 ? (
                                <Button
                                    className="w-full h-12 text-base bg-green-600 hover:bg-green-700"
                                    onClick={handleDownload}
                                    disabled={downloading}
                                >
                                    <Download className="mr-2 w-5 h-5" />
                                    {downloading ? "Preparing..." : "Download Files"}
                                </Button>
                            ) : isAuthenticated ? (
                                <FlutterwaveButton
                                    amount={design.price} // using raw amount for now
                                    email="user@example.com" // In real app, pass actual user email
                                    name="Architect"
                                    title={design.title}
                                    designId={design._id}
                                    onSuccess={() => {
                                        // Force re-fetch or rely on internal cache?
                                        // Ideally, query subscription updates auto
                                    }}
                                />
                            ) : (
                                <Button className="w-full h-12" variant="secondary" disabled>
                                    Sign In to Purchase
                                </Button>
                            )}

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
                                <span>Secured by Flutterwave</span>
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
                </div>
            </div>
        </div>
    );
}
