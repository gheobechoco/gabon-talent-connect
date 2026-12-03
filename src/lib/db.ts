import { supabase } from "@/integrations/supabase/client";

/**
 * Accès non typé au client Supabase, pour les tables et fonctions ajoutées par la migration
 * 20261203120000_team_settings_billing.sql tant que `types.ts` n'a pas été régénéré
 * (`supabase gen types typescript`).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = supabase as any;

/** Vrai si l'erreur indique que la migration n'est pas encore appliquée. */
export const isMissingSchema = (error: { code?: string; message?: string } | null | undefined) =>
  !!error && (error.code === "42P01" || error.code === "42703" || error.code === "PGRST202" || error.code === "PGRST204" || /does not exist|could not find/i.test(error.message || ""));
