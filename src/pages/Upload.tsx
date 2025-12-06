import { useState, useEffect } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, UploadCloud, Trophy } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Id } from "../../convex/_generated/dataModel";

export default function Upload() {
    const [searchParams] = useSearchParams();
    const challengeId = searchParams.get("challengeId");

    const generateUploadUrl = useMutation(api.designs.generateUploadUrl);
    const createDesign = useMutation(api.designs.create);
    const submitChallenge = useMutation(api.challenges.submit);
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [price, setPrice] = useState("0");
    const [category, setCategory] = useState("residential");
    const [image, setImage] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!image) return;

        setIsUploading(true);
        try {
            // 1. Get URL
            const postUrl = await generateUploadUrl();

            // 2. Upload File
            const result = await fetch(postUrl, {
                method: "POST",
                headers: { "Content-Type": image.type },
                body: image,
            });
            const { storageId } = await result.json();

            if (challengeId) {
                // A. Challenge Submission
                const designId = await createDesign({
                    title,
                    description,
                    price: 0,
                    category,
                    thumbnailId: storageId as Id<"_storage">,
                    imageIds: [storageId as Id<"_storage">],
                    tags: ["challenge-entry"],
                });

                // Now we should have designId (backend updated)
                if (designId) {
                    await submitChallenge({
                        challengeId: challengeId as Id<"challenges">,
                        designId: designId as Id<"designs">,
                        description
                    });
                } else {
                    // Fallback if backend update didn't propagate or return type issue in runtime
                    console.warn("No design ID returned, submission might fail linking.");
                }

            } else {
                // B. Regular Upload
                await createDesign({
                    title,
                    description,
                    price: parseInt(price) * 100,
                    category,
                    thumbnailId: storageId as Id<"_storage">,
                    imageIds: [storageId as Id<"_storage">],
                    tags: ["architecture", "student"],
                });
            }

            navigate(challengeId ? `/challenges/${challengeId}` : "/");
        } catch (error) {
            console.error("Upload failed:", error);
            alert("Failed to upload. Ensure you are logged in.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto py-12 px-4">
            <div className="mb-8">
                {challengeId ? (
                    <div className="flex items-center gap-2 text-primary mb-2">
                        <Trophy className="w-5 h-5" />
                        <span className="font-bold uppercase tracking-wide">Challenge Entry</span>
                    </div>
                ) : null}
                <h1 className="text-3xl font-heading font-bold mb-2">
                    {challengeId ? "Submit Your Entry" : "Upload Design"}
                </h1>
                <p className="text-muted-foreground">
                    {challengeId ? "Showcase your skills and compete for the prize." : "Share your architectural work with the community."}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 bg-card p-6 md:p-8 rounded-xl border shadow-sm">
                <div className="space-y-2">
                    <label className="text-sm font-medium">Project Title</label>
                    <Input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g. Modern Concrete Villa"
                        required
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">Description</label>
                    <textarea
                        className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe your design, software used, and inspiration..."
                        required
                    />
                </div>

                {!challengeId && (
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Price (USD)</label>
                            <Input
                                type="number"
                                min="0"
                                step="0.01"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Category</label>
                            <select
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="residential">Residential</option>
                                <option value="commercial">Commercial</option>
                                <option value="interior">Interior</option>
                                <option value="landscape">Landscape</option>
                                <option value="concept">Concept</option>
                            </select>
                        </div>
                    </div>
                )}

                <div className="space-y-2">
                    <label className="text-sm font-medium">Preview Image</label>
                    <div className="border-2 border-dashed rounded-lg p-6 text-center hover:bg-muted/50 transition-colors cursor-pointer relative">
                        <input
                            type="file"
                            accept="image/*"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={(e) => setImage(e.target.files?.[0] || null)}
                            required
                        />
                        <div className="flex flex-col items-center gap-2">
                            <UploadCloud className="h-8 w-8 text-muted-foreground" />
                            {image ? (
                                <span className="text-primary font-medium">{image.name}</span>
                            ) : (
                                <span className="text-muted-foreground text-sm">Click to browse or drag image here</span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="pt-4">
                    <Button type="submit" className="w-full h-11" disabled={isUploading}>
                        {isUploading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
                            </>
                        ) : (
                            challengeId ? "Submit Entry" : "Publish Design"
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}
