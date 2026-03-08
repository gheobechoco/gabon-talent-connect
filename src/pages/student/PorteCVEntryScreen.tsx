import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Briefcase } from "lucide-react";

export default function PorteCVEntryScreen() {
  const [progress, setProgress] = useState(0);
  const [checking, setChecking] = useState(true);
  const [hasPorteCV, setHasPorteCV] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Vérifier si l'utilisateur a déjà un PorteCV
  useEffect(() => {
    const checkPorteCV = async () => {
      if (!user) return;
      try {
        const { data: student } = await supabase
          .from("students")
          .select("id")
          .eq("user_id", user.id)
          .single();

        if (student) {
          const { data: portecv } = await supabase
            .from("portecv")
            .select("id")
            .eq("student_id", student.id)
            .maybeSingle();
          setHasPorteCV(!!portecv);
        }
      } catch (error) {
        console.error("Erreur lors de la vérification du PorteCV:", error);
      } finally {
        setChecking(false);
      }
    };

    checkPorteCV();
  }, [user]);

  // Gérer la progression et la redirection
  useEffect(() => {
    if (checking) return;

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          // Redirection après chargement
          if (hasPorteCV) {
            navigate("/student/portecv/edit");
          } else {
            navigate("/student/portecv/create");
          }
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    return () => clearInterval(timer);
  }, [checking, hasPorteCV, navigate]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      {/* Fond avec dégradé bleu de la plateforme */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#136AD5] to-[#0E4FA0]"></div>
      
      {/* Éléments décoratifs */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-white/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>

      <div className="relative z-10 text-center space-y-8">
        {/* Logo statique */}
        <div className="relative">
          <div className="absolute inset-0 bg-white/20 rounded-full blur-2xl"></div>
          <div className="relative bg-white rounded-3xl p-8 shadow-2xl">
            <Briefcase className="w-20 h-20 text-[#136AD5] mx-auto mb-4" />
            <h1 className="text-4xl font-bold text-gray-900">
              PorteCV<span className="text-[#F5B01B]">+</span>
            </h1>
            <p className="text-sm text-gray-500 mt-2">Premium Edition</p>
          </div>
        </div>

        {/* Barre de progression animée */}
        <div className="w-80 mx-auto space-y-3">
          <div className="h-2 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
            <div
              className="h-full bg-gradient-to-r from-[#F5B01B] to-[#D48D0C] rounded-full transition-all duration-300 ease-out relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/30 animate-pulse"></div>
            </div>
          </div>
          <p className="text-white text-sm font-medium">
            Chargement... {progress}%
          </p>
        </div>

        {/* Points de chargement animés */}
        <div className="flex items-center justify-center gap-2">
          <div className="w-3 h-3 bg-white rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{ animationDelay: "0.4s" }}></div>
        </div>
      </div>
    </div>
  );
}