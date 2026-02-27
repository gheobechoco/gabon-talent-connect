import { z } from "zod";

// Job Posting Validation
export const jobPostingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Le titre doit contenir au moins 3 caractères")
    .max(100, "Le titre ne peut pas dépasser 100 caractères"),
  description: z
    .string()
    .trim()
    .min(20, "La description doit contenir au moins 20 caractères")
    .max(5000, "La description ne peut pas dépasser 5000 caractères"),
  location: z
    .string()
    .trim()
    .max(100, "La localisation ne peut pas dépasser 100 caractères")
    .optional()
    .or(z.literal("")),
  contractType: z.enum(["CDI", "CDD", "Stage", "Alternance", "Freelance"], {
    errorMap: () => ({ message: "Veuillez sélectionner un type de contrat valide" }),
  }),
  salaryMin: z
    .string()
    .optional()
    .refine(
      (val) => !val || (!isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100000000),
      "Le salaire minimum doit être un nombre positif"
    ),
  salaryMax: z
    .string()
    .optional()
    .refine(
      (val) => !val || (!isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100000000),
      "Le salaire maximum doit être un nombre positif"
    ),
  experienceRequired: z
    .string()
    .max(50, "L'expérience ne peut pas dépasser 50 caractères")
    .optional()
    .or(z.literal("")),
  skillsRequired: z
    .array(z.string().trim().min(1).max(50))
    .max(20, "Vous ne pouvez pas ajouter plus de 20 compétences"),
}).refine(
  (data) => {
    if (data.salaryMin && data.salaryMax) {
      return Number(data.salaryMin) <= Number(data.salaryMax);
    }
    return true;
  },
  { message: "Le salaire minimum ne peut pas être supérieur au maximum", path: ["salaryMax"] }
);

export type JobPostingFormData = z.infer<typeof jobPostingSchema>;

// PorteCV Validation
export const porteCVSchema = z.object({
  title: z
    .string()
    .trim()
    .max(100, "Le titre ne peut pas dépasser 100 caractères")
    .optional()
    .or(z.literal("")),
  summary: z
    .string()
    .trim()
    .max(2000, "Le résumé ne peut pas dépasser 2000 caractères")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .max(20, "Le numéro de téléphone ne peut pas dépasser 20 caractères")
    .optional()
    .or(z.literal("")),
});

export const educationItemSchema = z.object({
  institution: z
    .string()
    .trim()
    .min(2, "Le nom de l'établissement doit contenir au moins 2 caractères")
    .max(200, "Le nom de l'établissement ne peut pas dépasser 200 caractères"),
  degree: z
    .string()
    .trim()
    .min(2, "Le diplôme doit contenir au moins 2 caractères")
    .max(100, "Le diplôme ne peut pas dépasser 100 caractères"),
  field: z
    .string()
    .trim()
    .max(100, "Le domaine ne peut pas dépasser 100 caractères")
    .optional()
    .or(z.literal("")),
  startDate: z.string().optional().or(z.literal("")),
  endDate: z.string().optional().or(z.literal("")),
  current: z.boolean().default(false),
});

export const experienceItemSchema = z.object({
  company: z
    .string()
    .trim()
    .min(2, "Le nom de l'entreprise doit contenir au moins 2 caractères")
    .max(200, "Le nom de l'entreprise ne peut pas dépasser 200 caractères"),
  position: z
    .string()
    .trim()
    .min(2, "Le poste doit contenir au moins 2 caractères")
    .max(100, "Le poste ne peut pas dépasser 100 caractères"),
  location: z
    .string()
    .trim()
    .max(100, "La localisation ne peut pas dépasser 100 caractères")
    .optional()
    .or(z.literal("")),
  startDate: z.string().optional().or(z.literal("")),
  endDate: z.string().optional().or(z.literal("")),
  current: z.boolean().default(false),
  description: z
    .string()
    .trim()
    .max(2000, "La description ne peut pas dépasser 2000 caractères")
    .optional()
    .or(z.literal("")),
});

export const skillItemSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Le nom de la compétence est requis")
    .max(50, "Le nom de la compétence ne peut pas dépasser 50 caractères"),
  level: z.string().max(30).optional().or(z.literal("")),
});

export const projectItemSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Le titre du projet doit contenir au moins 2 caractères")
    .max(100, "Le titre du projet ne peut pas dépasser 100 caractères"),
  description: z
    .string()
    .trim()
    .max(2000, "La description ne peut pas dépasser 2000 caractères")
    .optional()
    .or(z.literal("")),
  technologies: z
    .array(z.string().trim().max(50))
    .max(15, "Vous ne pouvez pas ajouter plus de 15 technologies"),
  url: z
    .string()
    .trim()
    .max(500, "L'URL ne peut pas dépasser 500 caractères")
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || val.startsWith("http://") || val.startsWith("https://"),
      "L'URL doit commencer par http:// ou https://"
    ),
});

// Cart Validation
export const cartItemSchema = z.object({
  itemType: z
    .string()
    .trim()
    .min(1, "Le type d'article est requis")
    .max(50, "Le type d'article ne peut pas dépasser 50 caractères"),
  itemName: z
    .string()
    .trim()
    .min(1, "Le nom de l'article est requis")
    .max(200, "Le nom de l'article ne peut pas dépasser 200 caractères"),
  unitPrice: z
    .number()
    .int("Le prix doit être un nombre entier")
    .min(0, "Le prix ne peut pas être négatif")
    .max(100000000, "Le prix ne peut pas dépasser 100 000 000"),
  quantity: z
    .number()
    .int("La quantité doit être un nombre entier")
    .min(1, "La quantité minimale est 1")
    .max(100, "La quantité maximale est 100"),
});

export type CartItemInput = z.infer<typeof cartItemSchema>;

// Certification Status Validation
export const certificationStatusSchema = z.object({
  status: z.enum(["pending", "validated", "rejected"], {
    errorMap: () => ({ message: "Statut de certification invalide" }),
  }),
  certificationId: z.string().uuid("ID de certification invalide"),
});

export type CertificationStatusInput = z.infer<typeof certificationStatusSchema>;

// Discriminated union types for validation results
type ValidationSuccess<T> = { success: true; data: T; errors?: never };
type ValidationFailure = { success: false; errors: string[]; data?: never };
type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

// Helper function to safely validate and return errors
export function validateWithSchema<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): ValidationResult<T> {
  const result = schema.safeParse(data);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return {
    success: false,
    errors: result.error.errors.map((e) => e.message),
  };
}
