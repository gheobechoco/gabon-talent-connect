import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

interface SchoolData {
  schoolId: string | null;
  schoolName: string;
  schoolCity: string;
  schoolLogo: string | null;
  isLoading: boolean;
}

const SchoolContext = createContext<SchoolData | undefined>(undefined);

export const SchoolProvider = ({ children }: { children: ReactNode }) => {
  const { user, primaryRole } = useAuth();
  const [schoolId, setSchoolId] = useState<string | null>(null);
  const [schoolName, setSchoolName] = useState("");
  const [schoolCity, setSchoolCity] = useState("");
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user && primaryRole === "school") {
      fetchSchool();
    } else {
      setIsLoading(false);
    }
  }, [user, primaryRole]);

  const fetchSchool = async () => {
    try {
      setIsLoading(true);
      const { data: adminData } = await supabase
        .from("school_admins")
        .select("school_id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (adminData?.school_id) {
        setSchoolId(adminData.school_id);
        const { data: school } = await supabase
          .from("schools")
          .select("name, city, logo_url")
          .eq("id", adminData.school_id)
          .maybeSingle();

        if (school) {
          setSchoolName(school.name);
          setSchoolCity(school.city || "");
          setSchoolLogo(school.logo_url);
        }
      }
    } catch (error) {
      console.error("Error fetching school:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SchoolContext.Provider value={{ schoolId, schoolName, schoolCity, schoolLogo, isLoading }}>
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (context === undefined) {
    throw new Error("useSchool must be used within a SchoolProvider");
  }
  return context;
};
