import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

export function AuthDialog() {
    const { signIn } = useAuthActions();
    const [isOpen, setIsOpen] = useState(false);
    const [flow, setFlow] = useState<"signIn" | "signUp">("signIn");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        try {
            // "password" provider matches what is exported in convex/auth.ts
            await signIn("password", { email, password, flow });
            setIsOpen(false);
        } catch (err: any) {
            console.error(err);
            setError(err.message || "Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="rounded-full px-4">
                    {flow === "signIn" ? "Sign In" : "Get Started"}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{flow === "signIn" ? "Welcome Back" : "Create Account"}</DialogTitle>
                    <DialogDescription>
                        {flow === "signIn"
                            ? "Enter your credentials to access your account."
                            : "Join the largest architectural community in Nigeria."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-4">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="architect@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            autoComplete="username"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    {error && <p className="text-destructive text-sm font-medium">{error}</p>}

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        {flow === "signIn" ? "Sign In" : "Sign Up"}
                    </Button>

                    <div className="text-center text-sm text-muted-foreground pt-2">
                        {flow === "signIn" ? (
                            <>
                                Don't have an account?{" "}
                                <button type="button" onClick={() => setFlow("signUp")} className="text-primary hover:underline font-medium">
                                    Sign up
                                </button>
                            </>
                        ) : (
                            <>
                                Already have an account?{" "}
                                <button type="button" onClick={() => setFlow("signIn")} className="text-primary hover:underline font-medium">
                                    Sign in
                                </button>
                            </>
                        )}
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
