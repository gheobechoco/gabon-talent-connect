/**
 * Petites aides d'affichage pour les conventions, le registre et le rapport d'insertion.
 * Les règles métier restent en base (voir src/lib/agreements.ts).
 */
import { isMissingSchema } from "@/lib/db";
import type { Agreement, AgreementRole } from "@/lib/agreements";

/** Date ISO (AAAA-MM-JJ ou horodatage) au format local, sans décalage de fuseau pour les dates seules */
export const formatDate = (value: string | null | undefined, locale: string) => {
  if (!value) return "";
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
};

export const formatDateTime = (value: string | null | undefined, locale: string) => {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString(locale, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

export const formatFcfa = (n: number | null | undefined, locale: string) =>
  n == null ? "" : `${n.toLocaleString(locale)} FCFA`;

/** Date du jour au format AAAA-MM-JJ (heure locale) */
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const signedAt = (a: Agreement, role: AgreementRole) =>
  role === "student" ? a.student_signed_at : role === "company" ? a.company_signed_at : a.school_signed_at;

export const signerOf = (a: Agreement, role: AgreementRole) =>
  role === "student" ? a.student_signer : role === "company" ? a.company_signer : a.school_signer;

/** Vrai si l'utilisateur courant doit encore signer cette convention */
export const needsMySignature = (a: Agreement) =>
  !!a.my_role && (a.status === "draft" || a.status === "pending_signatures") && !signedAt(a, a.my_role);

/** Message d'erreur : la migration n'est pas encore appliquée */
export const isSchemaError = (e: unknown) =>
  isMissingSchema({ message: e instanceof Error ? e.message : String(e ?? "") });

/** Téléchargement d'un CSV côté navigateur (séparateur « ; » et BOM pour Excel en français) */
export const downloadCsv = (filename: string, header: string[], rows: (string | number)[][]) => {
  const esc = (v: string | number) => {
    const s = String(v ?? "");
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const body = [header, ...rows].map((r) => r.map(esc).join(";")).join("\r\n");
  const blob = new Blob(["﻿" + body], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
