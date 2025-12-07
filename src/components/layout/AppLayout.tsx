import { Link, Outlet, useLocation } from "react-router-dom";
import { useConvexAuth, useAuthActions } from "@convex-dev/auth/react";
import { Home, ShoppingBag, UploadCloud, Trophy, User, LogOut } from "lucide-react";
import { Button } from "../ui/button";
import { AuthDialog } from "../auth/AuthDialog";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AppLayout() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const { signOut } = useAuthActions();
    const location = useLocation();

    const navItems = [
        { label: "Home", icon: Home, path: "/" },
        { label: "Marketplace", icon: ShoppingBag, path: "/marketplace" },
        { label: "Challenges", icon: Trophy, path: "/challenges" },
    ];

    return (
        <div className="min-h-screen bg-background text-foreground font-sans flex flex-col relative overflow-x-hidden">

            {/* Decorative gradients */}
            <div className="fixed top-0 left-0 w-full h-[300px] bg-gradient-to-b from-primary/5 to-transparent pointer-events-none z-0" />

            {/* Top Navigation (Desktop + Mobile Header) */}
            <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
                <div className="container flex h-16 items-center justify-between px-4 md:px-6">
                    <Link to="/" className="flex items-center gap-2 font-heading font-bold text-xl tracking-tight z-10">
                        <div className="w-8 h-8 bg-primary text-primary-foreground flex items-center justify-center rounded-lg shadow-lg shadow-primary/20">
                            A
                        </div>
                        <span className="hidden sm:inline-block">ARCH.Market</span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-1 bg-secondary/50 p-1 rounded-full border border-border/50 backdrop-blur-md">
                        {navItems.map((item) => (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${location.pathname === item.path
                                        ? "bg-background text-foreground shadow-sm"
                                        : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                                    }`}
                            >
                                {item.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3 z-10">
                        {/* Upload Button (Desktop) */}
                        <Link to="/upload" className="hidden sm:block">
                            <Button variant="ghost" size="sm" className="gap-2">
                                <UploadCloud className="w-4 h-4" /> Upload
                            </Button>
                        </Link>

                        {/* Auth Placeholder */}
                        {isLoading ? (
                            <div className="w-8 h-8 rounded-full bg-muted animate-pulse" />
                        ) : isAuthenticated ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold ring-2 ring-background cursor-pointer">
                                        U
                                    </div>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem asChild>
                                        <Link to="/profile" className="cursor-pointer">Profile</Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link to="/upload" className="cursor-pointer">Upload Design</Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => signOut()} className="cursor-pointer text-destructive">
                                        <LogOut className="mr-2 h-4 w-4" /> Log out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <AuthDialog />
                        )}
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 container py-6 px-4 md:px-6 relative z-10">
                <Outlet />
            </main>

            {/* Mobile Bottom Nav */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border/40 bg-background/80 backdrop-blur-xl z-50 pb-safe">
                <nav className="flex items-center justify-around h-16">
                    {navItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex flex-col items-center gap-1 p-2 transition-colors ${location.pathname === item.path ? "text-primary" : "text-muted-foreground"
                                }`}
                        >
                            <item.icon className={`h-5 w-5 ${location.pathname === item.path ? "fill-primary/20" : ""}`} />
                            <span className="text-[10px] font-medium">{item.label}</span>
                        </Link>
                    ))}
                    <Link
                        to="/upload"
                        className={`flex flex-col items-center gap-1 p-2 transition-colors ${location.pathname === "/upload" ? "text-primary" : "text-muted-foreground"
                            }`}
                    >
                        <UploadCloud className={`h-5 w-5 ${location.pathname === "/upload" ? "fill-primary/20" : ""}`} />
                        <span className="text-[10px] font-medium">Upload</span>
                    </Link>
                    {isAuthenticated ? (
                        <Link
                            to="/profile"
                            className={`flex flex-col items-center gap-1 p-2 transition-colors ${location.pathname === "/profile" ? "text-primary" : "text-muted-foreground"
                                }`}
                        >
                            <User className={`h-5 w-5 ${location.pathname === "/profile" ? "fill-primary/20" : ""}`} />
                            <span className="text-[10px] font-medium">Profile</span>
                        </Link>
                    ) : (
                        <div className="flex flex-col items-center gap-1 p-2 text-muted-foreground">
                            <User className="h-5 w-5" />
                            <span className="text-[10px] font-medium">Sign In</span>
                        </div>
                    )}
                </nav>
            </div>
        </div>
    );
}
