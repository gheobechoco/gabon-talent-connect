
-- 1. Certification documents
CREATE TABLE public.certification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certification_id UUID NOT NULL REFERENCES public.certifications(id) ON DELETE CASCADE,
  document_url TEXT NOT NULL,
  proof_type TEXT NOT NULL DEFAULT 'document',
  document_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.certification_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students manage own certification documents"
ON public.certification_documents FOR ALL
USING (EXISTS (
  SELECT 1 FROM public.certifications c
  JOIN public.students s ON s.id = c.student_id
  WHERE c.id = certification_documents.certification_id AND s.user_id = auth.uid()
));

CREATE POLICY "Schools view certification documents"
ON public.certification_documents FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.certifications c
  WHERE c.id = certification_documents.certification_id
    AND c.school_id = public.get_user_school_id(auth.uid())
));

-- 2. Skill proofs
CREATE TABLE public.skill_proofs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  proof_url TEXT,
  proof_type TEXT NOT NULL CHECK (proof_type IN ('diploma','internship','project','certificate')),
  validated BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.skill_proofs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Students manage own skill proofs"
ON public.skill_proofs FOR ALL
USING (EXISTS (SELECT 1 FROM public.students s WHERE s.id = skill_proofs.student_id AND s.user_id = auth.uid()));

CREATE POLICY "Schools view their students skill proofs"
ON public.skill_proofs FOR SELECT
USING (EXISTS (
  SELECT 1 FROM public.students s
  WHERE s.id = skill_proofs.student_id
    AND s.school_id = public.get_user_school_id(auth.uid())
    AND s.consent_given = true
));

CREATE POLICY "Recruiters view validated skill proofs"
ON public.skill_proofs FOR SELECT
USING (validated = true AND public.has_role(auth.uid(), 'recruiter'::app_role));

-- 3. QR codes
CREATE TABLE public.qr_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portecv_id UUID NOT NULL REFERENCES public.portecv(id) ON DELETE CASCADE,
  qr_code_url TEXT NOT NULL,
  target_url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(portecv_id)
);
ALTER TABLE public.qr_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view QR codes for public PorteCV"
ON public.qr_codes FOR SELECT
USING (EXISTS (SELECT 1 FROM public.portecv p WHERE p.id = qr_codes.portecv_id AND p.is_public = true));

CREATE POLICY "Students manage own QR codes"
ON public.qr_codes FOR ALL
USING (EXISTS (
  SELECT 1 FROM public.portecv p
  JOIN public.students s ON s.id = p.student_id
  WHERE p.id = qr_codes.portecv_id AND s.user_id = auth.uid()
));

-- 4. QR codes storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('qrcodes', 'qrcodes', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "QR codes publicly readable"
ON storage.objects FOR SELECT
USING (bucket_id = 'qrcodes');

CREATE POLICY "Authenticated users can upload QR codes"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'qrcodes');

CREATE POLICY "Users can update their QR codes"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'qrcodes');
