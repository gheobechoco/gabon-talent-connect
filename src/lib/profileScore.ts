/**
 * Calcule un score de profil cohérent entre dashboard et preview public.
 * Base 60% pour la complétion, +20% certifications, +10% preuves,
 * +5% expériences, +5% langues. Plafonné à 100.
 */
export interface ProfileScoreInput {
  completion?: number; // 0-100 (completion_percentage du PorteCV)
  certifications?: number;
  proofs?: number;
  experiences?: number;
  languages?: number;
}

export function getProfileScore(s: ProfileScoreInput): number {
  const base = Math.min(60, Math.round(((s.completion ?? 0) / 100) * 60));
  const cert = (s.certifications ?? 0) > 0 ? 20 : 0;
  const proofs = (s.proofs ?? 0) > 0 ? 10 : 0;
  const exp = (s.experiences ?? 0) > 0 ? 5 : 0;
  const lang = (s.languages ?? 0) > 0 ? 5 : 0;
  return Math.min(100, base + cert + proofs + exp + lang);
}
