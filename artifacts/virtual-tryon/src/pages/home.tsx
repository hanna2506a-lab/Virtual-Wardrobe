import React from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronRight, BarChart3, Clock, Sparkles } from "lucide-react";
import { useGetStats, useListItems } from "@workspace/api-client-react";
import { ItemCard } from "@/components/ItemCard";

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
};

export default function Home() {
  const { data: stats } = useGetStats();
  const { data: featuredItems } = useListItems({ search: undefined });

  return (
    <div className="pb-24">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="/hero.png" 
            alt="Fashion Editorial" 
            className="w-full h-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/40 to-background"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-background/80"></div>
        </div>

        <div className="container relative z-10 mx-auto px-4 flex flex-col items-center text-center">
          <motion.div
            initial="initial"
            animate="animate"
            variants={stagger}
            className="max-w-3xl flex flex-col items-center"
          >
            <motion.span variants={fadeUp} className="text-primary font-bold tracking-[0.3em] uppercase text-sm mb-6 block">
              The Virtual Style Studio
            </motion.span>
            
            <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl lg:text-8xl font-serif font-medium leading-[1.1] mb-6">
              Curate Your <br/><span className="text-white/40 italic">Signature</span> Look
            </motion.h1>
            
            <motion.p variants={fadeUp} className="text-lg md:text-xl text-muted-foreground mb-10 max-w-xl font-light">
              Assemble outfits, mix collections, and find your aesthetic in our digital fitting room. Editorial curation meets smart wardrobe.
            </motion.p>
            
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link href="/catalog">
                <Button size="lg" className="w-full sm:w-auto h-14 px-8 text-sm tracking-widest uppercase rounded-none bg-primary text-primary-foreground hover:bg-primary/90">
                  Explore Catalog
                </Button>
              </Link>
              <Link href="/tryon">
                <Button size="lg" variant="outline" className="w-full sm:w-auto h-14 px-8 text-sm tracking-widest uppercase rounded-none border-white/20 hover:bg-white/5">
                  Enter Studio
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats Banner */}
      {stats && (
        <section className="border-y border-white/5 bg-white/[0.02]">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/5">
              <div className="py-8 px-4 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-serif mb-2">{stats.totalItems}</span>
                <span className="text-xs uppercase tracking-widest text-muted-foreground">Curated Pieces</span>
              </div>
              <div className="py-8 px-4 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-serif mb-2">{stats.totalTryons}</span>
                <span className="text-xs uppercase tracking-widest text-muted-foreground">Looks Created</span>
              </div>
              <div className="py-8 px-4 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-serif mb-2">{stats.totalCategories}</span>
                <span className="text-xs uppercase tracking-widest text-muted-foreground">Categories</span>
              </div>
              <div className="py-8 px-4 flex flex-col items-center justify-center text-center">
                <span className="text-4xl font-serif mb-2">{stats.totalWishlisted}</span>
                <span className="text-xs uppercase tracking-widest text-muted-foreground">Wishlisted</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Items */}
      <section className="py-24 container mx-auto px-4">
        <div className="flex items-end justify-between mb-12">
          <div>
            <h2 className="text-3xl md:text-4xl font-serif mb-3">Featured <span className="italic text-muted-foreground">Selection</span></h2>
            <p className="text-muted-foreground">Our styling team's current obsessions.</p>
          </div>
          <Link href="/catalog" className="hidden md:flex items-center gap-2 text-sm uppercase tracking-widest font-medium hover:text-primary transition-colors">
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {featuredItems?.slice(0, 4).map((item, i) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <ItemCard item={item} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Banners */}
      <section className="container mx-auto px-4 pb-24">
        <div className="grid md:grid-cols-2 gap-6 h-[500px]">
          <Link href="/catalog?category=streetwear" className="relative group overflow-hidden block h-full">
            <img src="/cat-streetwear.png" alt="Streetwear" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />
            <div className="absolute inset-0 p-8 flex flex-col justify-end">
              <h3 className="text-3xl font-serif mb-2">Streetwear</h3>
              <div className="flex items-center gap-2 text-sm uppercase tracking-widest text-primary font-medium opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                Explore <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </Link>
          <div className="grid grid-rows-2 gap-6 h-full">
            <Link href="/catalog?category=avant-garde" className="relative group overflow-hidden block h-full">
              <img src="/cat-avantgarde.png" alt="Avant-Garde" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />
              <div className="absolute inset-0 p-8 flex flex-col justify-end">
                <h3 className="text-2xl font-serif mb-2">Avant-Garde</h3>
              </div>
            </Link>
            <Link href="/catalog?category=minimalist" className="relative group overflow-hidden block h-full">
              <img src="/cat-minimalist.png" alt="Minimalist" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />
              <div className="absolute inset-0 p-8 flex flex-col justify-end">
                <h3 className="text-2xl font-serif mb-2">Minimalist</h3>
              </div>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
