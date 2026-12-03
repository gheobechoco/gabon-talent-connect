import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { SchoolProvider } from "@/contexts/SchoolContext";
import RequireAuth from "@/components/auth/RequireAuth";
import RequireRole from "@/components/auth/RequireRole";

// Pages publiques
import Index from "./pages/Index";
import Presentation from "./pages/Presentation";
import Tarifs from "./pages/Tarifs";
import { Fonctionnalites, Solution } from "./pages/Fonctionnalites";
import { Aide, AideArticle } from "./pages/Aide";
import { ForgotPassword, ResetPassword } from "./pages/PasswordReset";
import Statut from "./pages/Statut";
import Onboarding from "./pages/Onboarding";
import Settings from "./pages/Settings";
import Equipe from "./pages/Equipe";
import Facturation from "./pages/Facturation";
import MfaGate from "./components/auth/MfaGate";
import Auth from "./pages/Auth";
import About from "./pages/About";
import FAQ from "./pages/FAQ";
import Contact from "./pages/Contact";
import CGU from "./pages/CGU";
import DevenirPartenaire from "./pages/DevenirPartenaire";
import EcolesPartenaires from "./pages/EcolesPartenaires";
import EcoleDetail from "./pages/EcoleDetail";
import Entreprises from "./pages/Entreprises";
import Privacy from "./pages/Privacy";
import MentionsLegales from "./pages/MentionsLegales";
import Jobs from "./pages/Jobs";
import PorteCVPublic from "./pages/PorteCVPublic";
import News from "./pages/News";
import NotFound from "./pages/NotFound";
import ApplyJob from "./pages/ApplyJob";
import CompanyDetail from "./pages/CompanyDetail";

// Dashboard unifié
import Dashboard from "./pages/Dashboard";

// Pages recruteur
import EspaceRecruteur from "./pages/EspaceRecruteur";
import PostJob from "./pages/recruiter/PostJob";
import CVTheque from "./pages/recruiter/CVTheque";
import Top25 from "./pages/recruiter/Top25";
import Favorites from "./pages/recruiter/Favorites";
import EditJob from "./pages/recruiter/EditJob";
import JobDetail from "./pages/recruiter/JobDetail";
import Applications from "./pages/dashboard/Applications";
import Calendrier from "./pages/Calendrier";

// Pages étudiant
import PorteCVEntryScreen from "./pages/student/PorteCVEntryScreen";
import PorteCVSelect from "./pages/student/PorteCVSelect";
import PorteCVCreate from "./pages/student/PorteCVCreate";
import PorteCVCreateMedium from "./pages/student/PorteCVCreateMedium";
import PorteCVSuccess from "./pages/student/PorteCVSuccess";
import PorteCVEdit from "./pages/student/PorteCVEdit";
import PortecvPreview from "./pages/student/PortecvPreview";
import CertificationRequest from "./pages/student/CertificationRequest";
import StudentCertifications from "./pages/student/StudentCertifications";
import PublierAnnonce from "./pages/PublierAnnonce";
import ContactCommercial from "./pages/ContactCommercial";

// Pages espace-ecole (privé avec layout)
import SchoolLayout from "./components/layout/SchoolLayout";
import EcoleDashboard from "./pages/espace-ecole/Dashboard";
import EcoleEtudiants from "./pages/espace-ecole/Etudiants";
import EcoleCertifications from "./pages/espace-ecole/Certifications";
import EcoleStatistiques from "./pages/espace-ecole/Statistiques";
import EcoleParametres from "./pages/espace-ecole/Parametres";
import StudentImport from "./pages/school/StudentImport";

// Autres
import Checkout from "./pages/Checkout";

const queryClient = new QueryClient();

// Wrapper for school layout with providers
const SchoolPage = ({ children }: { children: React.ReactNode }) => (
  <RequireAuth>
    <RequireRole allowedRoles={["school"]}>
      <SchoolProvider>
        <SchoolLayout>{children}</SchoolLayout>
      </SchoolProvider>
    </RequireRole>
  </RequireAuth>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        <LanguageProvider>
          <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
          <MfaGate>
          <Routes>
            {/* ═══════ Routes publiques ═══════ */}
            <Route path="/" element={<Presentation />} />
            <Route path="/accueil" element={<Index />} />
            <Route path="/presentation" element={<Presentation />} />
            <Route path="/tarifs" element={<Tarifs />} />
            <Route path="/fonctionnalites" element={<Fonctionnalites />} />
            <Route path="/solutions/:segment" element={<Solution />} />
            <Route path="/aide" element={<Aide />} />
            <Route path="/aide/:slug" element={<AideArticle />} />
            <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />
            <Route path="/reinitialiser-mot-de-passe" element={<ResetPassword />} />
            <Route path="/statut" element={<Statut />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/about" element={<About />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/cgu" element={<CGU />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/mentions-legales" element={<MentionsLegales />} />
            <Route path="/devenir-partenaire" element={<DevenirPartenaire />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:jobId" element={<JobDetail />} />
            <Route path="/jobs/:jobId/apply" element={<ApplyJob />} />
            <Route path="/entreprise/:companyId" element={<CompanyDetail />} />
            <Route path="/entreprises" element={<Entreprises />} />  {/* AJOUT */}
            <Route path="/cvtheque" element={<CVTheque />} />
            <Route path="/cvtheque/25-meilleurs" element={<Top25 />} />
            <Route path="/ecoles-partenaires" element={<EcolesPartenaires />} />
            <Route path="/ecole/:id" element={<EcoleDetail />} />
            
            <Route path="/portecv/:studentId" element={<PorteCVPublic />} />
            <Route path="/espace-recruteur" element={<EspaceRecruteur />} />
            <Route path="/contact-commercial" element={<ContactCommercial />} />
            <Route path="/news" element={<News />} />
            <Route path="/calendrier" element={<RequireAuth><Calendrier /></RequireAuth>} />

            {/* ═══════ Dashboard unifié (redirige selon rôle) ═══════ */}
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/student/dashboard" element={<RequireAuth><RequireRole allowedRoles={["student"]}><Dashboard /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/dashboard" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Dashboard /></RequireRole></RequireAuth>} />

            {/* ═══════ Espace École (privé, layout avec sidebar) ═══════ */}
            <Route path="/espace-ecole" element={<SchoolPage><EcoleDashboard /></SchoolPage>} />
            <Route path="/espace-ecole/etudiants" element={<SchoolPage><EcoleEtudiants /></SchoolPage>} />
            <Route path="/espace-ecole/etudiants/import" element={<SchoolPage><StudentImport /></SchoolPage>} />
            <Route path="/espace-ecole/certifications" element={<SchoolPage><EcoleCertifications /></SchoolPage>} />
            <Route path="/espace-ecole/statistiques" element={<SchoolPage><EcoleStatistiques /></SchoolPage>} />
            <Route path="/espace-ecole/parametres" element={<SchoolPage><EcoleParametres /></SchoolPage>} />

            {/* Redirections anciennes routes /school/* → /espace-ecole/* */}
            <Route path="/school/dashboard" element={<Navigate to="/espace-ecole" replace />} />
            <Route path="/school/students" element={<Navigate to="/espace-ecole/etudiants" replace />} />
            <Route path="/school/students/import" element={<Navigate to="/espace-ecole/etudiants/import" replace />} />
            <Route path="/school/certifications" element={<Navigate to="/espace-ecole/certifications" replace />} />
            <Route path="/school/statistics" element={<Navigate to="/espace-ecole/statistiques" replace />} />

            {/* ═══════ Routes étudiant protégées ═══════ */}
            <Route path="/student/portecv" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVEntryScreen /></RequireRole></RequireAuth>} />
            <Route path="/student/portecv/select" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVSelect /></RequireRole></RequireAuth>} />
            <Route path="/student/portecv/create" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVCreate /></RequireRole></RequireAuth>} />
            <Route path="/student/portecv/create-medium" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVCreateMedium /></RequireRole></RequireAuth>} />
            <Route path="/student/portecv/success/:id" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVSuccess /></RequireRole></RequireAuth>} />
            <Route path="/portecv/edit" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVEdit /></RequireRole></RequireAuth>} />
            <Route path="/portecv/edit/:id" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVEdit /></RequireRole></RequireAuth>} />
            <Route path="/portecv/preview/:id" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PortecvPreview /></RequireRole></RequireAuth>} />
            <Route path="/dashboard/applications" element={<RequireAuth><Applications /></RequireAuth>} />
            <Route path="/student/certifications" element={<RequireAuth><RequireRole allowedRoles={["student"]}><StudentCertifications /></RequireRole></RequireAuth>} />
            <Route path="/certifications/request" element={<RequireAuth><RequireRole allowedRoles={["student"]}><CertificationRequest /></RequireRole></RequireAuth>} />
            <Route path="/settings" element={<RequireAuth><Settings /></RequireAuth>} />
            <Route path="/parametres" element={<Navigate to="/settings" replace />} />
            <Route path="/bienvenue" element={<RequireAuth><Onboarding /></RequireAuth>} />
            <Route path="/equipe" element={<RequireAuth><Equipe /></RequireAuth>} />
            <Route path="/facturation" element={<RequireAuth><Facturation /></RequireAuth>} />

            {/* ═══════ Routes recruteur protégées ═══════ */}
            <Route path="/recruiter/post-job" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><PostJob /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/favoris" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Favorites /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/applications" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Dashboard /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/edit-job/:jobId" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><EditJob /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/top25" element={<Top25 />} />
            <Route path="/recruiter/actualites" element={<News />} />
            <Route path="/recruiter/cvtheque" element={<CVTheque />} />
            <Route path="/checkout" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Checkout /></RequireRole></RequireAuth>} />

            {/* ═══════ Autres routes protégées ═══════ */}
            <Route path="/publier-annonce" element={<RequireAuth><PublierAnnonce /></RequireAuth>} />

            {/* ═══════ 404 ═══════ */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          </MfaGate>
        </BrowserRouter>
        </TooltipProvider>
      </LanguageProvider>
    </AuthProvider>
  </ThemeProvider>
  </QueryClientProvider>
);

export default App;