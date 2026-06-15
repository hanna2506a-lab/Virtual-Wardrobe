import React from "react";
import { Link, useLocation } from "wouter";
import { useListTryon, useCreateTryon, useDeleteTryon, getListTryonQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function TryonList() {
  const { data: sessions, isLoading } = useListTryon();
  const createTryon = useCreateTryon();
  const deleteTryon = useDeleteTryon();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const handleCreate = () => {
    createTryon.mutate({ data: { name: `Session ${format(new Date(), 'MMM d, yyyy')}`, itemIds: [] } }, {
      onSuccess: (session) => {
        queryClient.invalidateQueries({ queryKey: getListTryonQueryKey() });
        setLocation(`/tryon/${session.id}`);
      }
    });
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    e.stopPropagation();
    deleteTryon.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTryonQueryKey() });
      }
    });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 border-b border-white/10 pb-8">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif mb-4">The Studio</h1>
          <p className="text-muted-foreground max-w-xl">Your personal fitting room. Create, mix, and match outfits on your digital avatar.</p>
        </div>
        <Button 
          onClick={handleCreate}
          className="rounded-sm bg-primary text-primary-foreground hover:bg-primary/90 uppercase tracking-widest text-xs h-12 px-6"
        >
          <Plus className="w-4 h-4 mr-2" /> New Session
        </Button>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-white/5 animate-pulse rounded-sm border border-white/5" />
          ))}
        </div>
      ) : sessions?.length === 0 ? (
        <div className="text-center py-32 bg-white/[0.02] border border-white/5 rounded-sm">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
            <Plus className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-serif mb-3">No sessions yet</h3>
          <p className="text-muted-foreground mb-8">Start your first styling session to visualize outfits.</p>
          <Button onClick={handleCreate} variant="outline" className="border-white/20 rounded-sm">
            Create First Look
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sessions?.map(session => (
            <Link key={session.id} href={`/tryon/${session.id}`} className="group block">
              <div className="bg-white/5 border border-white/5 rounded-sm p-6 h-full flex flex-col hover:bg-white/10 transition-colors relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="font-serif text-xl mb-1 group-hover:text-primary transition-colors">{session.name}</h3>
                    <p className="text-xs text-muted-foreground tracking-widest uppercase">
                      {format(new Date(session.createdAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <button 
                    onClick={(e) => handleDelete(e, session.id)}
                    className="p-2 text-muted-foreground hover:text-destructive transition-colors z-10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {session.items?.slice(0, 3).map((item, i) => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-background overflow-hidden bg-white/10">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="w-full h-full flex items-center justify-center text-xs font-serif">F</span>
                        )}
                      </div>
                    ))}
                    {(session.items?.length || 0) > 3 && (
                      <div className="w-10 h-10 rounded-full border-2 border-background bg-white/10 flex items-center justify-center text-xs text-white">
                        +{(session.items?.length || 0) - 3}
                      </div>
                    )}
                  </div>
                  
                  <span className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
