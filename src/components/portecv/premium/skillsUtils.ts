import skillsData from "./skillsData";

export type Skill = {
  name: string;
  description?: string;
  evidence?: string[];
  certification?: boolean;
  experienceMonths?: number;
  autodeclared?: boolean;
};

export type Subdomain = {
  name: string;
  skills: Skill[];
};

export type Domain = {
  name: string;
  icon?: string;
  subdomains: Subdomain[];
};

export type LevelCalculation = {
  weights: {
    formation: number;
    projects: number;
    internship: number;
    certification: number;
  };
  autodeclaredPenalty: number;
};

function hasFormation(evidence?: string[]) {
  if (!evidence) return false;
  return evidence.some((e) => /cours|formation|sup de com/i.test(e));
}

function hasProject(evidence?: string[]) {
  if (!evidence) return false;
  return evidence.some((e) => /projet|projets/i.test(e));
}

function hasInternship(evidence?: string[], experienceMonths?: number) {
  if (experienceMonths && experienceMonths > 0) return Math.min(1, experienceMonths / 12);
  if (!evidence) return 0;
  return evidence.some((e) => /stage/i.test(e)) ? 1 : 0;
}

export function calculateSkillLevel(skill: Skill, levelCalculation: LevelCalculation = skillsData.levelCalculation) {
  const weights = levelCalculation.weights;

  const formationScore = hasFormation(skill.evidence) ? 1 : 0;
  const projectScore = hasProject(skill.evidence) ? 1 : 0;
  const internshipScore = hasInternship(skill.evidence, skill.experienceMonths);
  const certificationScore = skill.certification ? 1 : 0;

  let score =
    formationScore * weights.formation +
    projectScore * weights.projects +
    internshipScore * weights.internship +
    certificationScore * weights.certification;

  if (skill.autodeclared) {
    score = score * levelCalculation.autodeclaredPenalty;
  }

  const percent = Math.round(score * 100);
  return Math.max(0, Math.min(100, percent));
}

export function calculateAllLevels(domains: Domain[] = skillsData.domains, levelCalculation: LevelCalculation = skillsData.levelCalculation) {
  return domains.map((domain) => ({
    ...domain,
    subdomains: domain.subdomains.map((sub) => ({
      ...sub,
      skills: sub.skills.map((s) => ({
        ...s,
        level: calculateSkillLevel(s, levelCalculation),
      })),
    })),
  }));
}

export default {
  calculateSkillLevel,
  calculateAllLevels,
};
