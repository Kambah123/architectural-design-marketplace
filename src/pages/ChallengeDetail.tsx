import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { DesignCard } from "@/components/DesignCard";
import { Clock, Trophy, UploadCloud, ChevronLeft } from "lucide-react";
import { Id } from "../../convex/_generated/dataModel";

export default function ChallengeDetail() {
    const { id } = useParams<{ id: string }>();
    const challenge = useQuery(api.challenges.get, { id: id as Id<"challenges"> });
    const submissions = useQuery(api.challenges.getSubmissions, { challengeId: id as Id<"challenges"> });

    if (challenge === undefined) return <div className="container py-20 animate-pulse">Loading Challenge...</div>;
    if (!challenge) return <div className="container py-20 text-center">Challenge not found</div>;

    return (
        <div className="container py-8 max-w-5xl mx-auto">
            <Link to="/challenges" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
                <ChevronLeft className="w-4 h-4" /> Back to Challenges
            </Link>

            {/* Hero */}
            <div className="relative rounded-2xl overflow-hidden bg-foreground text-background mb-12">
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent z-10" />
                <div className="relative z-20 p-8 md:p-12 max-w-3xl">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="bg-primary text-primary-foreground px-3 py-1 text-xs font-bold rounded uppercase">Active</span>
                        <span className="text-white/80 uppercase tracking-widest text-sm">{challenge.category}</span>
                    </div>
                    <h1 className="text-3xl md:text-5xl font-heading font-bold mb-6 text-white">{challenge.title}</h1>
                    <div className="flex flex-wrap gap-6 text-white/90">
                        <div className="flex items-center gap-2">
                            <Trophy className="w-5 h-5 text-yellow-400" />
                            <span className="font-bold text-lg">${challenge.prize.toLocaleString()} Prize</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="w-5 h-5" />
                            <span>Ends {new Date(challenge.endDate).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-12">
                <div className="md:col-span-2 space-y-8">
                    <div className="prose prose-neutral dark:prose-invert max-w-none">
                        <h2 className="font-heading">The Brief</h2>
                        <p className="whitespace-pre-line">{challenge.brief}</p>

                        <h3>Submission Requirements</h3>
                        <ul>
                            <li>High resolution rendering (min 1920x1080)</li>
                            <li>Short conceptual description</li>
                            <li>Source file (Optional)</li>
                        </ul>
                    </div>

                    <div className="border-t pt-8">
                        <h2 className="text-2xl font-bold font-heading mb-6">Entries ({submissions?.length || 0})</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {!submissions ? (
                                [...Array(2)].map((_, i) => <div key={i} className="aspect-[4/5] bg-muted animate-pulse rounded-xl" />)
                            ) : submissions.length === 0 ? (
                                <div className="col-span-full py-12 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
                                    No entries yet. Be the first!
                                </div>
                            ) : (
                                submissions.map((sub) => (
                                    <DesignCard
                                        key={sub._id}
                                        id={sub.designId}
                                        title={sub.design?.title || "Submission"}
                                        authorName={sub.user?.name || "Participant"}
                                        likes={0} // sub.design?.likeCount ideally
                                    />
                                ))
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="p-6 rounded-xl border bg-card shadow-sm sticky top-24">
                        <h3 className="font-bold text-lg mb-2">Ready to submit?</h3>
                        <p className="text-sm text-muted-foreground mb-6">
                            Upload your design and tag it to this challenge to enter.
                        </p>
                        <Link to={`/upload?challengeId=${challenge._id}`}>
                            <Button className="w-full gap-2">
                                <UploadCloud className="w-4 h-4" /> Submit Entry
                            </Button>
                        </Link>
                        <p className="text-xs text-center text-muted-foreground mt-4">
                            By submitting, you agree to the competition rules.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
