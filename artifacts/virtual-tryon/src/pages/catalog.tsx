import React, { useState } from "react";
import { useLocation } from "wouter";
import { useListItems, useListCategories, useListWishlist, useAddToWishlist, useRemoveFromWishlist } from "@workspace/api-client-react";
import { ItemCard } from "@/components/ItemCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { getListWishlistQueryKey } from "@workspace/api-client-react";

export default function Catalog() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [activeGender, setActiveGender] = useState<string | null>(null);
  
  const { data: items, isLoading } = useListItems({
    categoryId: activeCategory,
    search: search.length > 2 ? search : undefined,
    gender: activeGender
  });
  
  const { data: categories } = useListCategories();
  const { data: wishlist } = useListWishlist();
  
  const addWishlist = useAddToWishlist();
  const removeWishlist = useRemoveFromWishlist();
  const queryClient = useQueryClient();

  const handleWishlistToggle = (itemId: number) => {
    const wishlistItem = wishlist?.find(w => w.itemId === itemId);
    if (wishlistItem) {
      removeWishlist.mutate({ id: wishlistItem.id }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey() });
        }
      });
    } else {
      addWishlist.mutate({ data: { itemId } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey() });
        }
      });
    }
  };

  const isWishlisted = (itemId: number) => {
    return wishlist?.some(w => w.itemId === itemId) || false;
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-12 text-center md:text-left">
        <h1 className="text-4xl md:text-5xl font-serif mb-4">The Catalog</h1>
        <p className="text-muted-foreground max-w-2xl">Browse our entire collection. Filter by category, style, or search for something specific to add to your virtual fitting room.</p>
      </header>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 shrink-0 space-y-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search pieces..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-white/5 border-white/10 rounded-sm h-12 focus-visible:ring-primary"
            />
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Categories
            </h3>
            <div className="space-y-2">
              <button 
                onClick={() => setActiveCategory(null)}
                className={cn(
                  "w-full text-left px-3 py-2 text-sm rounded-sm transition-colors",
                  activeCategory === null ? "bg-white/10 text-white font-medium" : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}
              >
                All Categories
              </button>
              {categories?.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={cn(
                    "w-full text-left px-3 py-2 text-sm rounded-sm transition-colors",
                    activeCategory === cat.id ? "bg-white/10 text-white font-medium" : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  )}
                >
                  {cat.name} <span className="float-right text-xs opacity-50">{cat.itemCount}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4">Gender</h3>
            <div className="space-y-2">
              {['unisex', 'mens', 'womens'].map(gender => (
                <button 
                  key={gender}
                  onClick={() => setActiveGender(activeGender === gender ? null : gender)}
                  className={cn(
                    "w-full text-left px-3 py-2 text-sm rounded-sm transition-colors capitalize",
                    activeGender === gender ? "bg-white/10 text-white font-medium" : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  )}
                >
                  {gender}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Grid */}
        <main className="flex-1">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse flex flex-col gap-3">
                  <div className="aspect-[3/4] bg-white/5 rounded-sm"></div>
                  <div className="h-4 bg-white/5 rounded-sm w-3/4"></div>
                  <div className="h-3 bg-white/5 rounded-sm w-1/2"></div>
                </div>
              ))}
            </div>
          ) : items?.length === 0 ? (
            <div className="text-center py-24 bg-white/[0.02] border border-white/5 rounded-sm">
              <h3 className="text-xl font-serif mb-2">No pieces found</h3>
              <p className="text-muted-foreground">Try adjusting your filters or search term.</p>
              <Button 
                variant="outline" 
                className="mt-6 border-white/20 rounded-sm"
                onClick={() => {
                  setSearch("");
                  setActiveCategory(null);
                  setActiveGender(null);
                }}
              >
                Clear all filters
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items?.map(item => (
                <ItemCard 
                  key={item.id} 
                  item={item} 
                  onWishlistToggle={handleWishlistToggle}
                  isWishlisted={isWishlisted(item.id)}
                />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
