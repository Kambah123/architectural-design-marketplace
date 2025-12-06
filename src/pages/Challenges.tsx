import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Trophy, Clock, Calendar } from "lucide-react";

export default function Challenges() {
    const challenges = useQuery(api.challenges.list, { status: "active" });

    return (
        <div className="container py-8 max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-4">
                <div>
                    <h1 className="text-4xl font-heading font-bold mb-2">Design Challenges</h1>
                    <p className="text-muted-foreground max-w-2xl">
                        Compete with architects worldwide. Win prizes, gain recognition, and sharpen your skills.
                    </p>
                </div>
                <Button variant="outline">View Past Winners</Button>
            </div>

            <div className="space-y-8">
                {challenges === undefined ? (
                    // Skeletons
                    [1, 2].map(i => (
                        <div key={i} className="h-64 bg-muted animate-pulse rounded-xl" />
                    ))
                ) : challenges.length === 0 ? (
                    <div className="py-20 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
                        <Trophy className="w-12 h-12 mx-auto mb-4 opacity-20" />
                        <p>No active challenges at the moment. Check back soon!</p>
                    </div>
                ) : (
                    challenges.map((challenge) => (
                        <Link to={`/challenges/${challenge._id}`} key={challenge._id} className="group block relative overflow-hidden rounded-xl border bg-card hover:shadow-lg transition-shadow">
                            <div className="grid md:grid-cols-3">
                                <div className="h-48 md:h-auto bg-secondary/20 relative">
                                    {/* Banner Placeholder */}
                                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30 font-bold text-4xl uppercase tracking-widest">
                                        {challenge.category}
                                    </div>
                                    <div className="absolute top-4 left-4 bg-background/90 backdrop-blur text-xs font-bold px-2 py-1 rounded">
                                        ACTIVE
                                    </div>
                                </div>
                                <div className="p-6 md:p-8 md:col-span-2 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-sm font-medium text-primary flex items-center gap-1">
                                                <Trophy className="w-4 h-4" /> Prize: ${challenge.prize}
                                            </span>
                                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                                                <Clock className="w-4 h-4" /> {Math.ceil((challenge.endDate - Date.now()) / (1000 * 60 * 60 * 24))} days left
                                            </span>
                                        </div>
                                        <h2 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors">{challenge.title}</h2>
                                        <p className="text-muted-foreground line-clamp-2 mb-4">{challenge.description}</p>
                                    </div>

                                    <div className="flex items-center justify-between pt-4 border-t">
                                        <div className="text-sm text-muted-foreground">
                                            <span className="font-bold text-foreground">{challenge.submissionCount}</span> entries
                                        </div>
                                        <Button>Join Challenge</Button>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))
                )}
            </div>
        </div>
    );
}
