import React from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/Layout";
import NotFound from "@/pages/not-found";

// Pages
import Home from "@/pages/home";
import Catalog from "@/pages/catalog";
import ItemDetail from "@/pages/item-detail";
import TryonList from "@/pages/tryon-list";
import ActiveTryon from "@/pages/active-tryon";
import Wishlist from "@/pages/wishlist";
import StatsDashboard from "@/pages/stats";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/catalog" component={Catalog} />
        <Route path="/catalog/:id" component={ItemDetail} />
        <Route path="/tryon" component={TryonList} />
        <Route path="/tryon/:id" component={ActiveTryon} />
        <Route path="/wishlist" component={Wishlist} />
        <Route path="/stats" component={StatsDashboard} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
