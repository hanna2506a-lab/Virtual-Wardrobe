import React from "react";
import { Link } from "wouter";
import { ClothingItem } from "@workspace/api-client-react";
import { Heart, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

interface ItemCardProps {
  item: ClothingItem;
  onWishlistToggle?: (id: number) => void;
  isWishlisted?: boolean;
}

export function ItemCard({ item, onWishlistToggle, isWishlisted }: ItemCardProps) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="group relative flex flex-col gap-3"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-white/5 rounded-sm">
        {item.imageUrl ? (
          <img 
            src={item.imageUrl} 
            alt={item.name} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 font-serif text-4xl">
            F
          </div>
        )}
        
        {item.isNew && (
          <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 uppercase tracking-wider">
            New
          </div>
        )}
        
        {onWishlistToggle && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onWishlistToggle(item.id);
            }}
            className="absolute top-3 right-3 p-2 rounded-full bg-background/20 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-background/40"
          >
            <Heart className={cn("w-4 h-4", isWishlisted ? "fill-primary text-primary" : "text-white")} />
          </button>
        )}
        
        <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-background/90 to-transparent">
          <Link href={`/catalog/${item.id}`}>
            <Button variant="secondary" className="w-full rounded-sm font-medium uppercase tracking-wide text-xs h-10">
              Quick View
            </Button>
          </Link>
        </div>
      </div>
      
      <Link href={`/catalog/${item.id}`} className="block">
        <div className="flex flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-serif text-lg font-medium leading-tight line-clamp-1 group-hover:text-primary transition-colors">{item.name}</h3>
            <span className="font-medium whitespace-nowrap">${item.price.toFixed(2)}</span>
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span className="uppercase tracking-widest text-[10px]">{item.brand || 'FitCheck'}</span>
            <span className="capitalize text-xs">{item.categoryName}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
