import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Briefcase, Loader2 } from "lucide-react";
import { useTx } from "@/contexts/LanguageContext";

export default function PorteCVEntryScreen() {
  const [progress, setProgress] = useState(0);
  const [checking, setChecking] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const tx = useTx();

  // Vérifier si l'utilisateur a un PorteCV et récupérer l'ID de l'étudiant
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
          setStudentId(student.id);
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
          if (studentId) {
            // Redirection vers la vue publique du PorteCV
            navigate(`/portecv/${studentId}`);
          } else {
            navigate("/student/portecv/create");
          }
          return 100;
        }
        return prev + 2;
      });
    }, 30);

    return () => clearInterval(timer);
  }, [checking, studentId, navigate]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-xs space-y-4 text-center" role="status" aria-live="polite">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-md border bg-card">
          <Briefcase className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <p className="font-sans text-lg font-semibold">PorteCV</p>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-primary transition-[width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          {studentId || checking
            ? tx("Ouverture de votre PorteCV…", "Opening your PorteCV…")
            : tx("Préparation de l'assistant…", "Preparing the wizard…")}
        </p>
      </div>
    </div>
  );
}
