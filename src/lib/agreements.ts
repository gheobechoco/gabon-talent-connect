/**
 * Conventions de stage et contrats numériques (école, entreprise, étudiant), registre des
 * stagiaires et apprentis, rapport d'insertion et vérification publique.
 * Base : supabase/migrations/20261207090000_market_fit.sql. Toutes les règles sont côté base (RLS + RPC).
 */
import { db } from "@/lib/db";

export type AgreementKind = "stage_academique" | "stage_insertion" | "apprentissage" | "professionnalisation";
export type AgreementStatus = "draft" | "pending_signatures" | "signed" | "cancelled" | "completed";
export type AgreementRole = "student" | "company" | "school";

export const AGREEMENT_KINDS: Record<AgreementKind, { fr: string; en: string; law: string }> = {
  stage_academique: { fr: "Stage académique (convention école)", en: "Academic internship (school agreement)", law: "Code du travail, Art. 118 à 120" },
  stage_insertion: { fr: "Stage d'insertion", en: "Placement internship", law: "Code du travail, Art. 118 à 120" },
  apprentissage: { fr: "Contrat d'apprentissage", en: "Apprenticeship contract", law: "Code du travail, Art. 99 à 117 (visa Ministère du Travail et ANFEP)" },
  professionnalisation: { fr: "Contrat de professionnalisation", en: "Professionalisation contract", law: "Code du travail, Art. 126 à 131" },
};

export const AGREEMENT_STATUS: Record<AgreementStatus, { fr: string; en: string }> = {
  draft: { fr: "Brouillon", en: "Draft" },
  pending_signatures: { fr: "En attente de signatures", en: "Awaiting signatures" },
  signed: { fr: "Signée", en: "Signed" },
  cancelled: { fr: "Annulée", en: "Cancelled" },
  completed: { fr: "Terminée", en: "Completed" },
};

export interface Agreement {
  id: string;
  kind: AgreementKind;
  status: AgreementStatus;
  title: string;
  missions: string | null;
  start_date: string;
  end_date: string;
  weekly_hours: number | null;
  location: string | null;
  company_tutor: string | null;
  school_referent: string | null;
  allowance_fcfa: number | null;
  cnss_affiliation: boolean;
  student_id: string;
  company_id: string;
  school_id: string | null;
  job_id: string | null;
  student_signed_at: string | null; student_signer: string | null;
  company_signed_at: string | null; company_signer: string | null;
  school_signed_at: string | null; school_signer: string | null;
  created_at: string;
  updated_at: string;
  // Ajoutés par agreement_details
  my_role: AgreementRole | null;
  student_name: string | null;
  student_email: string | null;
  student_level: string | null;
  student_field: string | null;
  student_pnpe: string | null;
  company_name: string;
  company_city: string | null;
  company_rccm: string | null;
  company_nif: string | null;
  school_name: string | null;
  school_city: string | null;
}

export interface AgreementInput {
  kind: AgreementKind;
  student_id: string;
  company_id: string;
  school_id?: string | null;
  job_id?: string | null;
  title: string;
  missions?: string | null;
  start_date: string;
  end_date: string;
  weekly_hours?: number | null;
  location?: string | null;
  company_tutor?: string | null;
  school_referent?: string | null;
  allowance_fcfa?: number | null;
  cnss_affiliation?: boolean;
}

/** Garde le code Postgres/PostgREST (utile pour isMissingSchema) */
const fail = (error: { message?: string; code?: string } | null) => {
  if (error) throw Object.assign(new Error(error.message || "Erreur"), { code: error.code });
};

export async function listMyAgreements(): Promise<Agreement[]> {
  const { data, error } = await db.rpc("my_agreements");
  fail(error);
  return (data as Agreement[]) ?? [];
}

export async function getAgreement(id: string): Promise<Agreement | null> {
  const { data, error } = await db.rpc("agreement_details", { _agreement_id: id });
  fail(error);
  return (data as Agreement) ?? null;
}

export async function createAgreement(input: AgreementInput): Promise<string> {
  const { data, error } = await db.from("internship_agreements").insert(input).select("id").single();
  fail(error);
  return (data as { id: string }).id;
}

/** Modifie le contenu : les signatures déjà posées sont remises à zéro par la base */
export async function updateAgreement(id: string, patch: Partial<AgreementInput>): Promise<void> {
  const { error } = await db.from("internship_agreements").update(patch).eq("id", id);
  fail(error);
}

export async function signAgreement(id: string): Promise<AgreementStatus> {
  const { data, error } = await db.rpc("sign_agreement", { _agreement_id: id });
  fail(error);
  return data as AgreementStatus;
}

export async function cancelAgreement(id: string): Promise<void> {
  const { error } = await db.rpc("cancel_agreement", { _agreement_id: id });
  fail(error);
}

export async function findStudentByEmail(email: string): Promise<{ student_id: string; name: string | null; school_id: string | null; school_name: string | null; level: string | null } | null> {
  const { data, error } = await db.rpc("find_student_for_agreement", { _email: email });
  fail(error);
  return (Array.isArray(data) ? data[0] : data) ?? null;
}

export interface RegistryRow {
  id: string; kind: AgreementKind; title: string; student_name: string | null; school_name: string | null;
  start_date: string; end_date: string; allowance_fcfa: number | null; cnss_affiliation: boolean; status: AgreementStatus;
}
export interface CompanyRegistry {
  company: { id: string; name: string; headcount: number | null; employee_count: string | null } | null;
  active_today: number;
  active_apprentices: number;
  rows: RegistryRow[];
}

export async function companyRegistry(year?: number): Promise<CompanyRegistry> {
  const { data, error } = await db.rpc("company_registry", { _year: year ?? null });
  fail(error);
  return data as CompanyRegistry;
}

/** Quota légal (Art. 99) : 5 % de l'effectif, pour les entreprises de plus de 20 salariés */
export const apprenticeQuota = (headcount: number | null | undefined) =>
  headcount && headcount > 20 ? Math.ceil(headcount * 0.05) : 0;

export interface InsertionReport {
  school_id: string;
  students: number;
  portecv_published: number;
  students_certified: number;
  profiles_viewed_by_recruiters: number;
  recruiter_views: number;
  applications: number;
  applications_shortlisted: number;
  hired: number;
  agreements_signed: number;
  companies_hosting: number;
  from: string;
  to: string;
}

export async function schoolInsertionReport(from?: string, to?: string): Promise<InsertionReport | null> {
  const { data, error } = await db.rpc("school_insertion_report", { _from: from ?? null, _to: to ?? null });
  fail(error);
  return (data as InsertionReport) ?? null;
}

export interface PublicVerification {
  student_id: string;
  name: string | null;
  level: string | null;
  field_of_study: string | null;
  school: { name: string; city: string | null; verified: boolean; logo_url: string | null } | null;
  portecv_status: "published" | "certified";
  pnpe_registered: boolean;
  certifications: Array<{ title: string; type: string; validated_at: string | null; validated_by: string | null; badge_id: string | null }>;
  checked_at: string;
}

/** Appelable sans connexion (page /verifier/:studentId) */
export async function publicVerification(studentId: string): Promise<PublicVerification | null> {
  const { data, error } = await db.rpc("public_verification", { _student_id: studentId });
  fail(error);
  return (data as PublicVerification) ?? null;
}
