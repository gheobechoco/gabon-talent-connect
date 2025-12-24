-- Create role enum
CREATE TYPE public.app_role AS ENUM ('student', 'recruiter', 'school');

-- Create profiles table for user data
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (user_id, role)
);

-- Create schools table
CREATE TABLE public.schools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'Gabon',
  website TEXT,
  logo_url TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create school_admins (link between school and admin users)
CREATE TABLE public.school_admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  position TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (school_id, user_id)
);

-- Create recruiters/companies table
CREATE TABLE public.companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  sector TEXT,
  address TEXT,
  city TEXT,
  country TEXT DEFAULT 'Gabon',
  website TEXT,
  logo_url TEXT,
  description TEXT,
  employee_count TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create company_recruiters (link between company and recruiter users)
CREATE TABLE public.company_recruiters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  position TEXT,
  linkedin_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE (company_id, user_id)
);

-- Create students table
CREATE TABLE public.students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  school_id UUID REFERENCES public.schools(id) ON DELETE SET NULL,
  matricule TEXT,
  level TEXT, -- L1, L2, L3, M1, M2, etc.
  field_of_study TEXT,
  promotion TEXT,
  date_of_birth DATE,
  nationality TEXT,
  consent_given BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create PorteCV table
CREATE TABLE public.portecv (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  summary TEXT,
  status TEXT DEFAULT 'draft', -- draft, complete, certified
  completion_percentage INTEGER DEFAULT 0,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create education entries for PorteCV
CREATE TABLE public.portecv_education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portecv_id UUID REFERENCES public.portecv(id) ON DELETE CASCADE NOT NULL,
  institution TEXT NOT NULL,
  degree TEXT NOT NULL,
  field TEXT,
  start_date DATE,
  end_date DATE,
  current BOOLEAN DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create experience entries for PorteCV
CREATE TABLE public.portecv_experience (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portecv_id UUID REFERENCES public.portecv(id) ON DELETE CASCADE NOT NULL,
  company TEXT NOT NULL,
  position TEXT NOT NULL,
  location TEXT,
  start_date DATE,
  end_date DATE,
  current BOOLEAN DEFAULT FALSE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create skills for PorteCV
CREATE TABLE public.portecv_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portecv_id UUID REFERENCES public.portecv(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  level TEXT, -- beginner, intermediate, advanced, expert
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create projects for PorteCV
CREATE TABLE public.portecv_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portecv_id UUID REFERENCES public.portecv(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  technologies TEXT[],
  url TEXT,
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create languages for PorteCV
CREATE TABLE public.portecv_languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portecv_id UUID REFERENCES public.portecv(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  level TEXT NOT NULL, -- A1, A2, B1, B2, C1, C2, native
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create certifications table
CREATE TABLE public.certifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  portecv_id UUID REFERENCES public.portecv(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  school_id UUID REFERENCES public.schools(id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL, -- diploma, level, project
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending', -- pending, approved, rejected
  validated_by UUID REFERENCES auth.users(id),
  validated_at TIMESTAMP WITH TIME ZONE,
  signature TEXT,
  badge_id TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create job postings table
CREATE TABLE public.job_postings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID REFERENCES public.companies(id) ON DELETE CASCADE NOT NULL,
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  location TEXT,
  contract_type TEXT, -- CDI, CDD, Stage, Alternance
  salary_min INTEGER,
  salary_max INTEGER,
  experience_required TEXT,
  skills_required TEXT[],
  status TEXT DEFAULT 'active', -- active, closed, draft
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create job applications table
CREATE TABLE public.job_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID REFERENCES public.job_postings(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
  portecv_id UUID REFERENCES public.portecv(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending', -- pending, viewed, shortlisted, rejected
  cover_letter TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create cart items for recruiters
CREATE TABLE public.cart_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  item_type TEXT NOT NULL, -- job_posting, cv_pack
  item_name TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  unit_price INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  total_amount INTEGER NOT NULL,
  currency TEXT DEFAULT 'XAF',
  status TEXT DEFAULT 'pending', -- pending, paid, cancelled
  payment_method TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create order items
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  item_type TEXT NOT NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  unit_price INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.school_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_recruiters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portecv ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portecv_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portecv_experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portecv_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portecv_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portecv_languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_postings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create function to get user's school_id
CREATE OR REPLACE FUNCTION public.get_user_school_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT school_id FROM public.school_admins WHERE user_id = _user_id LIMIT 1
$$;

-- Create function to get student's school_id
CREATE OR REPLACE FUNCTION public.get_student_school_id(_user_id UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT school_id FROM public.students WHERE user_id = _user_id LIMIT 1
$$;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile"
ON public.profiles FOR INSERT
WITH CHECK (auth.uid() = id);

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles FOR SELECT
USING (auth.uid() = user_id);

-- RLS Policies for schools
CREATE POLICY "Anyone can view verified schools"
ON public.schools FOR SELECT
USING (verified = true);

CREATE POLICY "School admins can view their school"
ON public.schools FOR SELECT
USING (EXISTS (SELECT 1 FROM public.school_admins WHERE school_id = id AND user_id = auth.uid()));

CREATE POLICY "School admins can update their school"
ON public.schools FOR UPDATE
USING (EXISTS (SELECT 1 FROM public.school_admins WHERE school_id = id AND user_id = auth.uid()));

-- RLS Policies for students
CREATE POLICY "Students can view their own data"
ON public.students FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Students can update their own data"
ON public.students FOR UPDATE
USING (user_id = auth.uid());

CREATE POLICY "Students can insert their own data"
ON public.students FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY "Schools can view their students with consent"
ON public.students FOR SELECT
USING (
  consent_given = true 
  AND school_id = public.get_user_school_id(auth.uid())
);

-- RLS Policies for PorteCV
CREATE POLICY "Students can manage their own PorteCV"
ON public.portecv FOR ALL
USING (
  EXISTS (SELECT 1 FROM public.students WHERE id = student_id AND user_id = auth.uid())
);

CREATE POLICY "Public PorteCV visible to recruiters"
ON public.portecv FOR SELECT
USING (
  is_public = true 
  AND public.has_role(auth.uid(), 'recruiter')
);

CREATE POLICY "Schools can view student PorteCV with consent"
ON public.portecv FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.students s
    WHERE s.id = student_id 
    AND s.consent_given = true
    AND s.school_id = public.get_user_school_id(auth.uid())
  )
);

-- RLS Policies for PorteCV sub-tables (education, experience, skills, projects, languages)
CREATE POLICY "Users can manage their PorteCV education"
ON public.portecv_education FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_id AND s.user_id = auth.uid()
  )
);

CREATE POLICY "Users can manage their PorteCV experience"
ON public.portecv_experience FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_id AND s.user_id = auth.uid()
  )
);

CREATE POLICY "Users can manage their PorteCV skills"
ON public.portecv_skills FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_id AND s.user_id = auth.uid()
  )
);

CREATE POLICY "Users can manage their PorteCV projects"
ON public.portecv_projects FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_id AND s.user_id = auth.uid()
  )
);

CREATE POLICY "Users can manage their PorteCV languages"
ON public.portecv_languages FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.portecv p
    JOIN public.students s ON p.student_id = s.id
    WHERE p.id = portecv_id AND s.user_id = auth.uid()
  )
);

-- RLS Policies for certifications
CREATE POLICY "Students can view their certifications"
ON public.certifications FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.students WHERE id = student_id AND user_id = auth.uid())
);

CREATE POLICY "Students can request certifications"
ON public.certifications FOR INSERT
WITH CHECK (
  EXISTS (SELECT 1 FROM public.students WHERE id = student_id AND user_id = auth.uid())
);

CREATE POLICY "Schools can manage certifications for their students"
ON public.certifications FOR ALL
USING (
  school_id = public.get_user_school_id(auth.uid())
);

-- RLS Policies for job_postings
CREATE POLICY "Anyone can view active job postings"
ON public.job_postings FOR SELECT
USING (status = 'active');

CREATE POLICY "Recruiters can manage their company job postings"
ON public.job_postings FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.company_recruiters 
    WHERE company_id = job_postings.company_id AND user_id = auth.uid()
  )
);

-- RLS Policies for job_applications
CREATE POLICY "Students can manage their applications"
ON public.job_applications FOR ALL
USING (
  EXISTS (SELECT 1 FROM public.students WHERE id = student_id AND user_id = auth.uid())
);

CREATE POLICY "Recruiters can view applications for their jobs"
ON public.job_applications FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.job_postings jp
    JOIN public.company_recruiters cr ON jp.company_id = cr.company_id
    WHERE jp.id = job_id AND cr.user_id = auth.uid()
  )
);

-- RLS Policies for cart_items
CREATE POLICY "Users can manage their own cart"
ON public.cart_items FOR ALL
USING (user_id = auth.uid());

-- RLS Policies for orders
CREATE POLICY "Users can view their own orders"
ON public.orders FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Users can create their own orders"
ON public.orders FOR INSERT
WITH CHECK (user_id = auth.uid());

-- RLS Policies for order_items
CREATE POLICY "Users can view their order items"
ON public.order_items FOR SELECT
USING (
  EXISTS (SELECT 1 FROM public.orders WHERE id = order_id AND user_id = auth.uid())
);

-- RLS for companies
CREATE POLICY "Anyone can view companies"
ON public.companies FOR SELECT
USING (true);

CREATE POLICY "Recruiters can manage their company"
ON public.companies FOR UPDATE
USING (
  EXISTS (SELECT 1 FROM public.company_recruiters WHERE company_id = id AND user_id = auth.uid())
);

-- RLS for company_recruiters
CREATE POLICY "Recruiters can view their company membership"
ON public.company_recruiters FOR SELECT
USING (user_id = auth.uid());

-- RLS for school_admins
CREATE POLICY "School admins can view their membership"
ON public.school_admins FOR SELECT
USING (user_id = auth.uid());

-- Create trigger function for profile creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, first_name, last_name)
  VALUES (
    NEW.id, 
    NEW.email,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name'
  );
  RETURN NEW;
END;
$$;

-- Create trigger for auto profile creation
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add update triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_schools_updated_at BEFORE UPDATE ON public.schools FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_companies_updated_at BEFORE UPDATE ON public.companies FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_students_updated_at BEFORE UPDATE ON public.students FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_portecv_updated_at BEFORE UPDATE ON public.portecv FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_certifications_updated_at BEFORE UPDATE ON public.certifications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_job_postings_updated_at BEFORE UPDATE ON public.job_postings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();