import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { DesignCard } from "@/components/DesignCard";
import { Settings, MapPin, Link as LinkIcon, Edit3 } from "lucide-react";
import { useState } from "react";

export default function Profile() {
    const userData = useQuery(api.profiles.get);
    const myDesigns = useQuery(api.profiles.getMyDesigns);
    const [activeTab, setActiveTab] = useState<"designs" | "saved" | "earnings">("designs");

    if (userData === undefined) return <div className="container py-20 animate-pulse">Loading Profile...</div>;
    if (userData === null) return <div className="container py-20 text-center">Please log in to view profile.</div>;

    const { user, profile } = userData;

    return (
        <div className="container py-8 max-w-6xl mx-auto">
            {/* Profile Header */}
            <div className="flex flex-col md:flex-row gap-6 md:gap-12 items-start mb-12">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full bg-muted border-4 border-background shadow-xl overflow-hidden shrink-0">
                    {/* Avatar Placeholder */}
                    <div className="w-full h-full flex items-center justify-center bg-secondary text-secondary-foreground text-4xl">
                        {user.name?.[0]?.toUpperCase()}
                    </div>
                </div>

                <div className="flex-1 space-y-4 pt-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-heading font-bold">{profile?.displayName || user.name}</h1>
                            <p className="text-muted-foreground">Architecture Student • Lagos, NG</p>
                        </div>
                        <Button variant="outline" size="sm" className="gap-2">
                            <Edit3 className="w-4 h-4" /> Edit Profile
                        </Button>
                    </div>

                    <p className="max-w-xl text-foreground/80 leading-relaxed">
                        {profile?.bio || "Passionate about sustainable architecture and modernist principles. Creating resources for students."}
                    </p>

                    <div className="flex gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" /> {profile?.location || "Nigeria"}
                        </div>
                        <div className="flex items-center gap-1">
                            <LinkIcon className="w-4 h-4" /> {profile?.website || "portfolio.com"}
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-8 pt-2">
                        <div>
                            <span className="block text-xl font-bold">{myDesigns?.length || 0}</span>
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">Designs</span>
                        </div>
                        <div>
                            <span className="block text-xl font-bold">128</span>
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">Downloads</span>
                        </div>
                        <div>
                            <span className="block text-xl font-bold">1.2k</span>
                            <span className="text-xs text-muted-foreground uppercase tracking-wider">Likes</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b mb-8 flex gap-8">
                <button
                    onClick={() => setActiveTab("designs")}
                    className={`pb-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'designs' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                >
                    My Designs
                </button>
                <button
                    onClick={() => setActiveTab("saved")}
                    className={`pb-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'saved' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                >
                    Saved Items
                </button>
                <button
                    onClick={() => setActiveTab("earnings")}
                    className={`pb-4 text-sm font-medium transition-colors border-b-2 ${activeTab === 'earnings' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                >
                    Earnings
                </button>
            </div>

            {/* Tab Content */}
            <div className="min-h-[300px]">
                {activeTab === "designs" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {!myDesigns ? (
                            [...Array(3)].map((_, i) => <div key={i} className="aspect-[4/5] bg-muted animate-pulse rounded-xl" />)
                        ) : myDesigns.length === 0 ? (
                            <div className="col-span-full py-12 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
                                No designs uploaded yet.
                            </div>
                        ) : (
                            myDesigns.map((design) => (
                                <DesignCard
                                    key={design._id}
                                    id={design._id}
                                    title={design.title}
                                    authorName="Me"
                                    likes={design.likeCount || 0}
                                />
                            ))
                        )}
                    </div>
                )}

                {activeTab === "saved" && (
                    <div className="py-12 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
                        <p>Saved items will appear here.</p>
                    </div>
                )}

                {activeTab === "earnings" && (
                    <div className="max-w-2xl">
                        <div className="bg-card border rounded-xl p-6 mb-6">
                            <h3 className="text-sm uppercase tracking-wider text-muted-foreground mb-1">Total Earnings</h3>
                            <div className="text-4xl font-bold font-heading">$0.00</div>
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-heading font-semibold">Recent Transactions</h3>
                            <p className="text-muted-foreground text-sm">No transactions yet.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
