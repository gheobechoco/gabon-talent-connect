import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SchoolStats from "@/components/ecole/SchoolStats";
import { BarChart3 } from "lucide-react";

const SchoolStatistics = () => {
  const { user, isLoading: authLoading, primaryRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && (!user || primaryRole !== "school")) {
      navigate("/auth");
    }
  }, [user, authLoading, primaryRole, navigate]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-muted rounded" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-primary" />
              Statistiques
            </h1>
            <p className="text-muted-foreground">
              Vue d'ensemble des performances de votre établissement
            </p>
          </div>

          <SchoolStats />
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default SchoolStatistics;
