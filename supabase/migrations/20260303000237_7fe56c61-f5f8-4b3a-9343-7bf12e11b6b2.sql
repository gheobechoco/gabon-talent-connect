
-- Server-side validation: Add CHECK constraints for critical fields

-- job_postings constraints
ALTER TABLE public.job_postings
ADD CONSTRAINT job_postings_title_length CHECK (length(title) BETWEEN 3 AND 100);

ALTER TABLE public.job_postings
ADD CONSTRAINT job_postings_description_length CHECK (description IS NULL OR length(description) <= 5000);

ALTER TABLE public.job_postings
ADD CONSTRAINT job_postings_location_length CHECK (location IS NULL OR length(location) <= 100);

ALTER TABLE public.job_postings
ADD CONSTRAINT job_postings_salary_range CHECK (
  (salary_min IS NULL OR salary_min >= 0) AND
  (salary_max IS NULL OR salary_max >= 0) AND
  (salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max)
);

ALTER TABLE public.job_postings
ADD CONSTRAINT job_postings_contract_type_valid CHECK (
  contract_type IS NULL OR contract_type IN ('CDI', 'CDD', 'Stage', 'Alternance', 'Freelance')
);

ALTER TABLE public.job_postings
ADD CONSTRAINT job_postings_status_valid CHECK (
  status IS NULL OR status IN ('active', 'closed', 'draft', 'expired')
);

-- portecv constraints
ALTER TABLE public.portecv
ADD CONSTRAINT portecv_title_length CHECK (title IS NULL OR length(title) <= 100);

ALTER TABLE public.portecv
ADD CONSTRAINT portecv_summary_length CHECK (summary IS NULL OR length(summary) <= 2000);

ALTER TABLE public.portecv
ADD CONSTRAINT portecv_status_valid CHECK (
  status IS NULL OR status IN ('draft', 'published', 'archived')
);

ALTER TABLE public.portecv
ADD CONSTRAINT portecv_completion_range CHECK (
  completion_percentage IS NULL OR (completion_percentage >= 0 AND completion_percentage <= 100)
);

-- certifications constraints
ALTER TABLE public.certifications
ADD CONSTRAINT certifications_status_valid CHECK (
  status IS NULL OR status IN ('pending', 'validated', 'rejected')
);

ALTER TABLE public.certifications
ADD CONSTRAINT certifications_title_length CHECK (length(title) BETWEEN 1 AND 200);

-- portecv sub-tables constraints
ALTER TABLE public.portecv_education
ADD CONSTRAINT portecv_education_institution_length CHECK (length(institution) BETWEEN 2 AND 200);

ALTER TABLE public.portecv_education
ADD CONSTRAINT portecv_education_degree_length CHECK (length(degree) BETWEEN 2 AND 100);

ALTER TABLE public.portecv_experience
ADD CONSTRAINT portecv_experience_company_length CHECK (length(company) BETWEEN 2 AND 200);

ALTER TABLE public.portecv_experience
ADD CONSTRAINT portecv_experience_position_length CHECK (length(position) BETWEEN 2 AND 100);

ALTER TABLE public.portecv_skills
ADD CONSTRAINT portecv_skills_name_length CHECK (length(name) BETWEEN 1 AND 50);

ALTER TABLE public.portecv_projects
ADD CONSTRAINT portecv_projects_title_length CHECK (length(title) BETWEEN 2 AND 100);

ALTER TABLE public.portecv_projects
ADD CONSTRAINT portecv_projects_url_valid CHECK (
  url IS NULL OR url = '' OR url LIKE 'http://%' OR url LIKE 'https://%'
);

-- cart_items constraints
ALTER TABLE public.cart_items
ADD CONSTRAINT cart_items_quantity_range CHECK (quantity IS NULL OR (quantity >= 1 AND quantity <= 100));

ALTER TABLE public.cart_items
ADD CONSTRAINT cart_items_price_range CHECK (unit_price >= 0 AND unit_price <= 100000000);

ALTER TABLE public.cart_items
ADD CONSTRAINT cart_items_name_length CHECK (length(item_name) BETWEEN 1 AND 200);

-- orders constraints
ALTER TABLE public.orders
ADD CONSTRAINT orders_amount_range CHECK (total_amount >= 0);

ALTER TABLE public.orders
ADD CONSTRAINT orders_status_valid CHECK (
  status IS NULL OR status IN ('pending', 'paid', 'cancelled', 'refunded')
);

-- profiles constraints
ALTER TABLE public.profiles
ADD CONSTRAINT profiles_phone_length CHECK (phone IS NULL OR length(phone) <= 20);
