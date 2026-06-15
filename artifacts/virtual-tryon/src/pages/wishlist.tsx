import React from "react";
import { Link } from "wouter";
import { useListWishlist, useRemoveFromWishlist, getListWishlistQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Trash2, Heart, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function Wishlist() {
  const { data: wishlist, isLoading } = useListWishlist();
  const removeWishlist = useRemoveFromWishlist();
  const queryClient = useQueryClient();

  const handleRemove = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    removeWishlist.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey() });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-12 border-b border-white/10 pb-8">
        <h1 className="text-4xl md:text-5xl font-serif mb-4 flex items-center gap-4">
          <Heart className="w-8 h-8 text-primary fill-primary" /> Wishlist
        </h1>
        <p className="text-muted-foreground max-w-xl">Your saved pieces. Curated and ready for when you decide to make them yours.</p>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="aspect-[3/4] bg-white/5 animate-pulse rounded-sm" />
          ))}
        </div>
      ) : wishlist?.length === 0 ? (
        <div className="text-center py-32 bg-white/[0.02] border border-white/5 rounded-sm">
          <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-6 opacity-20" />
          <h3 className="text-2xl font-serif mb-3">Your wishlist is empty</h3>
          <p className="text-muted-foreground mb-8">Save pieces you love to keep track of your future style.</p>
          <Link href="/catalog">
            <Button variant="outline" className="border-white/20 rounded-sm uppercase tracking-widest text-xs h-12 px-8">
              Explore Catalog
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {wishlist?.map((item) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="group relative"
            >
              <Link href={`/catalog/${item.itemId}`} className="block">
                <div className="aspect-[3/4] relative bg-white/5 rounded-sm overflow-hidden mb-4">
                  {item.item.imageUrl ? (
                    <img src={item.item.imageUrl} alt={item.item.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 font-serif text-4xl">F</div>
                  )}
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-serif text-lg leading-tight mb-1 group-hover:text-primary transition-colors">{item.item.name}</h3>
                    <div className="text-sm font-medium">${item.item.price.toFixed(2)}</div>
                  </div>
                </div>
              </Link>
              
              <button 
                onClick={(e) => handleRemove(e, item.id)}
                className="absolute top-4 right-4 p-2.5 bg-background/80 backdrop-blur-md rounded-full text-muted-foreground hover:text-destructive hover:bg-background transition-colors z-10 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
