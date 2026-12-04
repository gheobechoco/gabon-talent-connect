/** Étapes d'une candidature, dans l'ordre affiché au candidat et au recruteur. */
export const APPLICATION_STEPS = ["pending", "viewed", "shortlisted", "interview", "interview_confirmed", "offer", "hired", "rejected", "withdrawn"] as const;

/** Parcours « normal » affiché sous forme de frise chez le candidat */
export const APPLICATION_TIMELINE = ["pending", "viewed", "shortlisted", "interview", "offer", "hired"] as const;

type Tx = <T>(fr: T, en: T) => T;

const LABELS: Record<string, [string, string]> = {
  pending: ["Reçue", "Received"],
  viewed: ["Vue par le recruteur", "Viewed by recruiter"],
  shortlisted: ["Présélectionnée", "Shortlisted"],
  interview: ["Entretien proposé", "Interview offered"],
  interview_confirmed: ["Entretien confirmé", "Interview confirmed"],
  offer: ["Proposition d'embauche", "Job offer"],
  hired: ["Recruté(e)", "Hired"],
  rejected: ["Non retenue", "Not selected"],
  withdrawn: ["Retirée", "Withdrawn"],
  // anciens statuts
  accepted: ["Acceptée", "Accepted"],
};

export const applicationStepLabel = (status: string | null | undefined, tx: Tx) => {
  const l = LABELS[status || "pending"];
  return l ? tx(l[0], l[1]) : status || "";
};

/** Position dans la frise (les entretiens confirmés comptent comme « entretien ») */
export const timelineIndex = (status: string | null | undefined) => {
  const s = status === "interview_confirmed" ? "interview" : status === "accepted" ? "offer" : status || "pending";
  return APPLICATION_TIMELINE.indexOf(s as (typeof APPLICATION_TIMELINE)[number]);
};
