import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getSchoolLogo } from "@/lib/schoolLogos";

/** School of the signed-in student (name + logo), for wizard previews. */
export function useMySchool() {
  const [school, setSchool] = useState<{ name?: string; logo?: string }>({});
  useEffect(() => {
    let active = true;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("students")
        .select("schools(name, logo_url)")
        .eq("user_id", user.id)
        .maybeSingle();
      const s = (data as any)?.schools;
      if (active && s?.name) setSchool({ name: s.name, logo: getSchoolLogo(s.name, s.logo_url) });
    })();
    return () => { active = false; };
  }, []);
  return school;
}
