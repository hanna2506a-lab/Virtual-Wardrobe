import React, { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useGetItem, getGetItemQueryKey, useListWishlist, useAddToWishlist, useRemoveFromWishlist, getListWishlistQueryKey, useCreateTryon, getListTryonQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Heart, Plus, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function ItemDetail() {
  const [, params] = useRoute("/catalog/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: item, isLoading } = useGetItem(id, {
    query: { enabled: !!id, queryKey: getGetItemQueryKey(id) }
  });
  
  const { data: wishlist } = useListWishlist();
  const addWishlist = useAddToWishlist();
  const removeWishlist = useRemoveFromWishlist();
  const createTryon = useCreateTryon();
  const queryClient = useQueryClient();

  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const isWishlisted = wishlist?.some(w => w.itemId === id) || false;
  const wishlistItemId = wishlist?.find(w => w.itemId === id)?.id;

  const handleWishlistToggle = () => {
    if (isWishlisted && wishlistItemId) {
      removeWishlist.mutate({ id: wishlistItemId }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey() });
          toast({ title: "Removed from wishlist" });
        }
      });
    } else {
      addWishlist.mutate({ data: { itemId: id } }, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListWishlistQueryKey() });
          toast({ title: "Added to wishlist" });
        }
      });
    }
  };

  const handleCreateTryon = () => {
    if (!item) return;
    createTryon.mutate({ data: { name: `Look with ${item.name}`, itemIds: [item.id] } }, {
      onSuccess: (session) => {
        queryClient.invalidateQueries({ queryKey: getListTryonQueryKey() });
        toast({ title: "Started new try-on session" });
        setLocation(`/tryon/${session.id}`);
      }
    });
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-24 flex justify-center"><div className="animate-pulse w-8 h-8 bg-white/10 rounded-full" /></div>;
  }

  if (!item) {
    return <div className="container mx-auto px-4 py-24 text-center">Item not found.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <button 
        onClick={() => setLocation("/catalog")}
        className="flex items-center gap-2 text-sm uppercase tracking-widest text-muted-foreground hover:text-white transition-colors mb-12"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Catalog
      </button>

      <div className="grid md:grid-cols-2 gap-12 lg:gap-24">
        {/* Image */}
        <div className="aspect-[3/4] bg-white/5 relative overflow-hidden rounded-sm">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 font-serif text-6xl">F</div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="mb-8">
            <span className="text-sm font-medium uppercase tracking-widest text-primary mb-2 block">
              {item.brand || "FitCheck"}
            </span>
            <h1 className="text-4xl md:text-5xl font-serif mb-4 leading-tight">{item.name}</h1>
            <div className="text-2xl font-medium mb-6">${item.price.toFixed(2)}</div>
            <p className="text-muted-foreground font-light leading-relaxed">
              {item.description || "A staple piece for any considered wardrobe. Tailored for comfort without compromising on form."}
            </p>
          </div>

          <div className="space-y-8 mb-12">
            {item.colors && item.colors.length > 0 && (
              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold mb-3">Color</h3>
                <div className="flex gap-3">
                  {item.colors.map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={cn(
                        "w-8 h-8 rounded-full border-2 transition-all",
                        selectedColor === color ? "border-primary scale-110" : "border-transparent hover:border-white/30"
                      )}
                      style={{ backgroundColor: color.toLowerCase() }}
                      title={color}
                    />
                  ))}
                </div>
              </div>
            )}

            {item.sizes && item.sizes.length > 0 && (
              <div>
                <h3 className="text-xs uppercase tracking-widest font-bold mb-3">Size</h3>
                <div className="flex flex-wrap gap-3">
                  {item.sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={cn(
                        "px-4 py-2 border rounded-sm text-sm transition-all uppercase tracking-wider",
                        selectedSize === size 
                          ? "border-primary text-primary bg-primary/10" 
                          : "border-white/10 hover:border-white/30 text-muted-foreground hover:text-white"
                      )}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mt-auto">
            <Button 
              size="lg" 
              className="flex-1 rounded-sm h-14 bg-white text-black hover:bg-white/90 text-sm uppercase tracking-widest font-bold"
              onClick={handleCreateTryon}
            >
              <Plus className="w-4 h-4 mr-2" /> Try It On
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="sm:w-14 shrink-0 rounded-sm h-14 border-white/20 hover:bg-white/10"
              onClick={handleWishlistToggle}
            >
              <Heart className={cn("w-5 h-5", isWishlisted && "fill-primary text-primary border-none")} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
