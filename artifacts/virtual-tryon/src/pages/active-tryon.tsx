import React, { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { useGetTryon, getGetTryonQueryKey, useUpdateTryon, useListItems, ClothingItem } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Edit2, Check, Search, Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";

// Avatar SVG Component - a stylized fashion illustration silhouette
const AvatarSilhouette = ({ items, onZoneClick }: { items: Record<string, ClothingItem | null>, onZoneClick: (zone: string) => void }) => {
  return (
    <div className="relative w-full max-w-sm mx-auto aspect-[1/2] bg-white/[0.02] border border-white/5 rounded-sm p-4 flex items-center justify-center">
      <svg viewBox="0 0 200 400" className="w-full h-full opacity-20">
        {/* Head */}
        <circle cx="100" cy="40" r="20" fill="currentColor" />
        {/* Torso */}
        <path d="M 70 80 Q 100 70 130 80 L 125 180 Q 100 190 75 180 Z" fill="currentColor" />
        {/* Arms */}
        <path d="M 70 80 L 40 160 M 130 80 L 160 160" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        {/* Legs */}
        <path d="M 85 185 L 75 320 M 115 185 L 125 320" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
        {/* Feet */}
        <path d="M 75 320 L 65 330 L 85 330 Z M 125 320 L 135 330 L 115 330 Z" fill="currentColor" />
      </svg>

      {/* Overlay Zones */}
      {['top', 'outerwear', 'bottom', 'shoes', 'accessory'].map((zone) => {
        const item = items[zone];
        
        let positionClasses = "";
        switch(zone) {
          case 'top': positionClasses = "top-[20%] left-1/2 -translate-x-1/2 w-[60%] h-[25%]"; break;
          case 'outerwear': positionClasses = "top-[18%] left-1/2 -translate-x-1/2 w-[80%] h-[40%] pointer-events-none"; break;
          case 'bottom': positionClasses = "top-[45%] left-1/2 -translate-x-1/2 w-[55%] h-[35%]"; break;
          case 'shoes': positionClasses = "bottom-[5%] left-1/2 -translate-x-1/2 w-[60%] h-[15%]"; break;
          case 'accessory': positionClasses = "top-[5%] left-[20%] w-[30%] h-[15%]"; break;
        }

        return (
          <div 
            key={zone}
            onClick={() => onZoneClick(zone)}
            className={cn(
              "absolute border-2 border-dashed cursor-pointer transition-all duration-300 flex items-center justify-center overflow-hidden bg-black/40 backdrop-blur-sm",
              positionClasses,
              item ? "border-primary/50 hover:border-primary z-10" : "border-white/10 hover:border-white/30 z-0",
              zone === 'outerwear' && "pointer-events-auto z-20"
            )}
          >
            {item ? (
              <>
                {item.imageUrl && <img src={item.imageUrl} className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen" alt="" />}
                <div className="relative z-10 text-center p-2 bg-background/80 w-full border-y border-white/10">
                  <span className="block text-[10px] uppercase tracking-widest text-primary font-bold mb-0.5">{zone}</span>
                  <span className="block text-xs font-serif truncate">{item.name}</span>
                </div>
              </>
            ) : (
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold flex items-center gap-1">
                <Plus className="w-3 h-3" /> {zone}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default function ActiveTryon() {
  const [, params] = useRoute("/tryon/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  
  const { data: session, isLoading } = useGetTryon(id, {
    query: { enabled: !!id, queryKey: getGetTryonQueryKey(id) }
  });
  
  const { data: items } = useListItems();
  const updateTryon = useUpdateTryon();
  const queryClient = useQueryClient();

  const [isEditingName, setIsEditingName] = useState(false);
  const [name, setName] = useState("");
  const [activeZone, setActiveZone] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (session) {
      setName(session.name);
    }
  }, [session]);

  const handleUpdateName = () => {
    if (!name.trim() || name === session?.name) {
      setIsEditingName(false);
      return;
    }
    
    updateTryon.mutate({ id, data: { name } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTryonQueryKey(id) });
        setIsEditingName(false);
      }
    });
  };

  const handleItemSelect = (item: ClothingItem) => {
    if (!session) return;
    
    // Filter out existing item in the same body part if replacing
    const currentItems = session.items || [];
    const newItems = currentItems.filter(i => i.bodyPart !== item.bodyPart);
    newItems.push(item);
    
    updateTryon.mutate({ id, data: { itemIds: newItems.map(i => i.id) } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTryonQueryKey(id) });
        setActiveZone(null);
      }
    });
  };

  const handleRemoveItem = (itemId: number) => {
    if (!session) return;
    
    const newItems = (session.items || []).filter(i => i.id !== itemId);
    
    updateTryon.mutate({ id, data: { itemIds: newItems.map(i => i.id) } }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTryonQueryKey(id) });
      }
    });
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-24 flex justify-center"><div className="animate-pulse w-8 h-8 bg-white/10 rounded-full" /></div>;
  }

  if (!session) {
    return <div className="container mx-auto px-4 py-24 text-center">Session not found.</div>;
  }

  // Map session items to zones
  const zonedItems: Record<string, ClothingItem | null> = {
    top: null, bottom: null, shoes: null, outerwear: null, accessory: null
  };
  
  session.items?.forEach(item => {
    if (zonedItems[item.bodyPart] !== undefined) {
      zonedItems[item.bodyPart] = item;
    }
  });

  // Filter catalog items for active zone
  const filteredCatalog = items?.filter(item => {
    if (activeZone && item.bodyPart !== activeZone) return false;
    if (search && !item.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
        <div className="flex items-center gap-4">
          {isEditingName ? (
            <div className="flex items-center gap-2">
              <Input 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                className="text-2xl font-serif h-12 w-64 bg-transparent border-white/20 focus-visible:ring-primary rounded-sm"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleUpdateName()}
              />
              <Button size="icon" variant="ghost" onClick={handleUpdateName}>
                <Check className="w-4 h-4 text-primary" />
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3 group">
              <h1 className="text-3xl md:text-4xl font-serif">{session.name}</h1>
              <button 
                onClick={() => setIsEditingName(true)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-muted-foreground hover:text-white"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Avatar Section */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <AvatarSilhouette items={zonedItems} onZoneClick={setActiveZone} />
          
          <div className="mt-8 w-full max-w-sm">
            <h3 className="text-xs uppercase tracking-widest font-bold mb-4 border-b border-white/5 pb-2">Current Outfit</h3>
            <div className="space-y-3">
              {['top', 'bottom', 'shoes', 'outerwear', 'accessory'].map(zone => {
                const item = zonedItems[zone];
                if (!item) return null;
                
                return (
                  <div key={zone} className="flex items-center justify-between p-3 bg-white/5 rounded-sm border border-white/5">
                    <div className="flex items-center gap-3">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt="" className="w-10 h-10 object-cover rounded-sm" />
                      ) : (
                        <div className="w-10 h-10 bg-white/10 flex items-center justify-center text-xs font-serif rounded-sm">F</div>
                      )}
                      <div>
                        <div className="text-[10px] uppercase tracking-widest text-primary font-bold">{zone}</div>
                        <div className="text-sm font-medium line-clamp-1">{item.name}</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
              {!session.items?.length && (
                <div className="text-sm text-muted-foreground italic text-center py-4">No items added yet. Click a zone to add pieces.</div>
              )}
            </div>
          </div>
        </div>

        {/* Wardrobe Section */}
        <div className="lg:col-span-7 bg-white/[0.02] border border-white/5 p-6 rounded-sm min-h-[600px] flex flex-col">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-serif">
              {activeZone ? (
                <>Select <span className="text-primary capitalize">{activeZone}</span></>
              ) : (
                "Wardrobe"
              )}
            </h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background border-white/10 rounded-sm focus-visible:ring-primary"
              />
            </div>
            {activeZone && (
              <Button variant="ghost" onClick={() => setActiveZone(null)} className="text-muted-foreground hover:text-white">
                Clear Selection
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 overflow-y-auto pr-2 pb-4 flex-1 content-start">
            {filteredCatalog?.map(item => (
              <div 
                key={item.id} 
                className={cn(
                  "group relative aspect-[3/4] bg-background border border-white/5 rounded-sm overflow-hidden cursor-pointer",
                  session.items?.some(i => i.id === item.id) ? "border-primary ring-1 ring-primary" : "hover:border-white/20"
                )}
                onClick={() => handleItemSelect(item)}
              >
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground/30 font-serif text-3xl">F</div>
                )}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/90 to-transparent p-3 translate-y-2 group-hover:translate-y-0 transition-transform">
                  <div className="text-[10px] uppercase tracking-widest text-primary mb-1">{item.brand || 'FitCheck'}</div>
                  <div className="text-xs font-medium line-clamp-1">{item.name}</div>
                </div>
                {session.items?.some(i => i.id === item.id) && (
                  <div className="absolute top-2 right-2 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </div>
            ))}
            {filteredCatalog?.length === 0 && (
              <div className="col-span-full py-12 text-center text-muted-foreground">
                No items found for this selection.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
