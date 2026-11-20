import uobLogo from "@/assets/Ecole-img/UOB-Logo.webp";
import bbsLogo from "@/assets/Ecole-img/BBS-Logo.jpg";
import upsLogo from "@/assets/Ecole-img/UPS-Logo.jpg";
import supManagementLogo from "@/assets/Ecole-img/SupManagement.png";
import esComLogo from "@/assets/Ecole-img/ES-COM-Logo.jpg";
import esgiLogo from "@/assets/Ecole-img/ESGI-Logo.png";
import istaLogo from "@/assets/Ecole-img/ISTA-Logo.jpg";
import emGabonLogo from "@/assets/Ecole-img/EM-Gabon-Logo.jpg";
import supDeComLogo from "@/assets/Ecole-img/Sup-Com-Logo.jpg";
import aumLogo from "@/assets/Ecole-img/AUM-Logo.jpg";

// Same logos as the "Écoles Partenaires" page, matched by school name keywords.
const MATCHERS: [RegExp, string][] = [
  [/sup\s*de\s*com/i, supDeComLogo],
  [/omar\s*bongo|\buob\b/i, uobLogo],
  [/bbs|british/i, bbsLogo],
  [/polytechnique|\bups\b/i, upsLogo],
  [/sup\s*management/i, supManagementLogo],
  [/es[\s-]*com\b/i, esComLogo],
  [/\besgi\b/i, esgiLogo],
  [/\bista\b/i, istaLogo],
  [/em\s*gabon/i, emGabonLogo],
  [/adventiste|\buam\b|\baum\b/i, aumLogo],
];

export function getSchoolLogo(name?: string | null, fallbackUrl?: string | null): string | undefined {
  if (name) {
    for (const [re, logo] of MATCHERS) if (re.test(name)) return logo;
  }
  return fallbackUrl || undefined;
}
