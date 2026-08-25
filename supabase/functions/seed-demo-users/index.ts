import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const DEMO_USERS = [
  { email: "etudiant.demo@portecv.ga", role: "student", first_name: "Marie", last_name: "NDONG" },
  { email: "recruteur.demo@portecv.ga", role: "recruiter", first_name: "Paul", last_name: "OBAME" },
  { email: "ecole.demo@portecv.ga", role: "school", first_name: "Sup", last_name: "de Com" },
];

const PASSWORD = "PorteCV2026!";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const results: Array<Record<string, unknown>> = [];

    for (const u of DEMO_USERS) {
      // Look for an existing user with this email
      const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      const existing = list?.users?.find((x) => x.email === u.email);

      if (existing) {
        await admin.auth.admin.updateUserById(existing.id, {
          password: PASSWORD,
          email_confirm: true,
          user_metadata: { role: u.role, first_name: u.first_name, last_name: u.last_name },
        });
        results.push({ email: u.email, role: u.role, status: "updated" });
      } else {
        const { error } = await admin.auth.admin.createUser({
          email: u.email,
          password: PASSWORD,
          email_confirm: true,
          user_metadata: { role: u.role, first_name: u.first_name, last_name: u.last_name },
        });
        if (error) {
          results.push({ email: u.email, role: u.role, status: "error", message: error.message });
          continue;
        }
        results.push({ email: u.email, role: u.role, status: "created" });
      }
    }

    // Make sure roles are correct (trigger only runs on insert)
    for (const u of DEMO_USERS) {
      const { data: list } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
      const found = list?.users?.find((x) => x.email === u.email);
      if (!found) continue;
      await admin.from("user_roles").delete().eq("user_id", found.id);
      await admin.from("user_roles").insert({ user_id: found.id, role: u.role });
      if (u.role === "school") {
        const { data: school } = await admin.from("schools").select("id").limit(1).maybeSingle();
        if (school) {
          const { data: link } = await admin
            .from("school_admins")
            .select("id")
            .eq("user_id", found.id)
            .maybeSingle();
          if (!link) {
            await admin.from("school_admins").insert({ user_id: found.id, school_id: school.id, position: "Directeur" });
          }
        }
      }
    }

    return new Response(JSON.stringify({ password: PASSWORD, results }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
