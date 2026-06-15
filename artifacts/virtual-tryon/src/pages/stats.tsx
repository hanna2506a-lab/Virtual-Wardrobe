import React from "react";
import { useGetStats } from "@workspace/api-client-react";
import { LayoutDashboard, BarChart3, TrendingUp, Users, ShoppingBag } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function StatsDashboard() {
  const { data: stats, isLoading } = useGetStats();

  if (isLoading) {
    return <div className="container mx-auto px-4 py-24 flex justify-center"><div className="animate-pulse w-8 h-8 bg-white/10 rounded-full" /></div>;
  }

  if (!stats) return null;

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-12 border-b border-white/10 pb-8">
        <h1 className="text-4xl md:text-5xl font-serif mb-4 flex items-center gap-4">
          <LayoutDashboard className="w-8 h-8 text-primary" /> Dashboard
        </h1>
        <p className="text-muted-foreground max-w-xl">Platform insights and your personal styling metrics.</p>
      </header>

      {/* Primary Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        <div className="bg-white/5 border border-white/5 rounded-sm p-6 relative overflow-hidden group">
          <div className="absolute right-0 top-0 opacity-5 -translate-y-1/4 translate-x-1/4 group-hover:scale-110 transition-transform duration-500">
            <ShoppingBag className="w-32 h-32" />
          </div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2">Total Items</p>
          <div className="text-4xl md:text-5xl font-serif text-white">{stats.totalItems}</div>
        </div>
        
        <div className="bg-white/5 border border-white/5 rounded-sm p-6 relative overflow-hidden group">
          <div className="absolute right-0 top-0 opacity-5 -translate-y-1/4 translate-x-1/4 group-hover:scale-110 transition-transform duration-500">
            <BarChart3 className="w-32 h-32" />
          </div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2">Categories</p>
          <div className="text-4xl md:text-5xl font-serif text-white">{stats.totalCategories}</div>
        </div>
        
        <div className="bg-primary/10 border border-primary/20 rounded-sm p-6 relative overflow-hidden group">
          <div className="absolute right-0 top-0 opacity-10 text-primary -translate-y-1/4 translate-x-1/4 group-hover:scale-110 transition-transform duration-500">
            <Users className="w-32 h-32" />
          </div>
          <p className="text-xs uppercase tracking-widest text-primary font-bold mb-2">Try-On Sessions</p>
          <div className="text-4xl md:text-5xl font-serif text-primary">{stats.totalTryons}</div>
        </div>
        
        <div className="bg-white/5 border border-white/5 rounded-sm p-6 relative overflow-hidden group">
          <div className="absolute right-0 top-0 opacity-5 -translate-y-1/4 translate-x-1/4 group-hover:scale-110 transition-transform duration-500">
            <TrendingUp className="w-32 h-32" />
          </div>
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-bold mb-2">Wishlisted</p>
          <div className="text-4xl md:text-5xl font-serif text-white">{stats.totalWishlisted}</div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Popular Categories */}
        <div className="bg-white/[0.02] border border-white/5 rounded-sm p-8">
          <h2 className="text-2xl font-serif mb-6 flex items-center gap-3 border-b border-white/10 pb-4">
            <TrendingUp className="w-5 h-5 text-primary" /> Popular Categories
          </h2>
          <div className="space-y-6">
            {stats.popularCategories?.map((cat, index) => {
              // Calculate percentage based on max count
              const maxCount = Math.max(...(stats.popularCategories?.map(c => c.count) || [1]));
              const percentage = (cat.count / maxCount) * 100;
              
              return (
                <div key={cat.name}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">{cat.name}</span>
                    <span className="text-muted-foreground">{cat.count} items</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1, delay: index * 0.1, ease: "easeOut" }}
                      className={cn("h-full rounded-full", index === 0 ? "bg-primary" : "bg-white/20")}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info Box */}
        <div className="bg-gradient-to-br from-white/5 to-transparent border border-white/5 rounded-sm p-8 flex flex-col justify-center text-center">
          <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="font-serif text-2xl font-bold">F</span>
          </div>
          <h3 className="text-2xl font-serif mb-4">Editorial Insight</h3>
          <p className="text-muted-foreground leading-relaxed max-w-md mx-auto">
            Our catalog is constantly evolving. The style algorithms show a heavy preference toward minimalist aesthetics this season. Consider integrating more structured outerwear into your try-on sessions.
          </p>
        </div>
      </div>
    </div>
  );
}
