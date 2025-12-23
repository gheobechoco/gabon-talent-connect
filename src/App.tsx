import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import EspaceRecruteur from "./pages/EspaceRecruteur";
import EspaceEcole from "./pages/EspaceEcole";
import PublierAnnonce from "./pages/PublierAnnonce";
import CreerPorteCV from "./pages/CreerPorteCV";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/espace-recruteur" element={<EspaceRecruteur />} />
          <Route path="/espace-ecole" element={<EspaceEcole />} />
          <Route path="/publier-annonce" element={<PublierAnnonce />} />
          <Route path="/creer-portecv" element={<CreerPorteCV />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
