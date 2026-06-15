import React from "react";
import { Link, useLocation } from "wouter";
import { Search, ShoppingBag, LayoutDashboard, Heart, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();

  const navItems = [
    { href: "/catalog", label: "Catalog", icon: Search },
    { href: "/tryon", label: "Studio", icon: Zap },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/stats", label: "Dashboard", icon: LayoutDashboard },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30">
      <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-primary rounded-sm flex items-center justify-center text-primary-foreground font-serif font-bold group-hover:scale-105 transition-transform duration-300">
              F
            </div>
            <span className="font-serif text-lg font-semibold tracking-wide">FitCheck</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <span
                  className={cn(
                    "px-4 py-2 text-sm font-medium transition-colors relative group",
                    location.startsWith(item.href) ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {item.label}
                  {location.startsWith(item.href) && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                      initial={false}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Link href="/wishlist">
              <span className="p-2 text-muted-foreground hover:text-foreground transition-colors hover:bg-white/5 rounded-full cursor-pointer">
                <ShoppingBag className="w-5 h-5" />
              </span>
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
      
      <footer className="border-t border-white/5 bg-background py-12 mt-20">
        <div className="container mx-auto px-4 text-center">
          <div className="w-8 h-8 bg-primary/20 text-primary mx-auto rounded-sm flex items-center justify-center font-serif font-bold mb-4">
            F
          </div>
          <p className="text-sm text-muted-foreground font-medium uppercase tracking-widest">
            FitCheck Studio
          </p>
        </div>
      </footer>
    </div>
  );
}
