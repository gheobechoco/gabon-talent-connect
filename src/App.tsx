import { lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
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
const Index = lazy(() => import("./pages/Index"));
import Presentation from "./pages/Presentation";
const Tarifs = lazy(() => import("./pages/Tarifs"));
const Fonctionnalites = lazy(() => import("./pages/Fonctionnalites").then((m) => ({ default: m.Fonctionnalites })));
const Solution = lazy(() => import("./pages/Fonctionnalites").then((m) => ({ default: m.Solution })));
const Aide = lazy(() => import("./pages/Aide").then((m) => ({ default: m.Aide })));
const AideArticle = lazy(() => import("./pages/Aide").then((m) => ({ default: m.AideArticle })));
const ForgotPassword = lazy(() => import("./pages/PasswordReset").then((m) => ({ default: m.ForgotPassword })));
const ResetPassword = lazy(() => import("./pages/PasswordReset").then((m) => ({ default: m.ResetPassword })));
const Statut = lazy(() => import("./pages/Statut"));
const Onboarding = lazy(() => import("./pages/Onboarding"));
const Settings = lazy(() => import("./pages/Settings"));
const Notifications = lazy(() => import("./pages/Notifications"));
const Equipe = lazy(() => import("./pages/Equipe"));
const Facturation = lazy(() => import("./pages/Facturation"));
import MfaGate from "./components/auth/MfaGate";
import CookieBanner from "./components/legal/CookieBanner";
import OAuthRoleSync from "./components/auth/OAuthRoleSync";
const Auth = lazy(() => import("./pages/Auth"));
const About = lazy(() => import("./pages/About"));
const FAQ = lazy(() => import("./pages/FAQ"));
const Contact = lazy(() => import("./pages/Contact"));
const CGU = lazy(() => import("./pages/CGU"));
const DevenirPartenaire = lazy(() => import("./pages/DevenirPartenaire"));
const EcolesPartenaires = lazy(() => import("./pages/EcolesPartenaires"));
const EcoleDetail = lazy(() => import("./pages/EcoleDetail"));
const Entreprises = lazy(() => import("./pages/Entreprises"));
const Privacy = lazy(() => import("./pages/Privacy"));
const MentionsLegales = lazy(() => import("./pages/MentionsLegales"));
const Jobs = lazy(() => import("./pages/Jobs"));
const PorteCVPublic = lazy(() => import("./pages/PorteCVPublic"));
const News = lazy(() => import("./pages/News"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ApplyJob = lazy(() => import("./pages/ApplyJob"));
const CompanyDetail = lazy(() => import("./pages/CompanyDetail"));

// Dashboard unifié
const Dashboard = lazy(() => import("./pages/Dashboard"));

// Pages recruteur
const EspaceRecruteur = lazy(() => import("./pages/EspaceRecruteur"));
const PostJob = lazy(() => import("./pages/recruiter/PostJob"));
const CVTheque = lazy(() => import("./pages/recruiter/CVTheque"));
const Top25 = lazy(() => import("./pages/recruiter/Top25"));
const Favorites = lazy(() => import("./pages/recruiter/Favorites"));
const EditJob = lazy(() => import("./pages/recruiter/EditJob"));
const JobDetail = lazy(() => import("./pages/recruiter/JobDetail"));
const Candidatures = lazy(() => import("./pages/recruiter/Candidatures"));
const Entreprise = lazy(() => import("./pages/recruiter/Entreprise"));
const AdminVerifications = lazy(() => import("./pages/admin/Verifications"));
const AdminPayments = lazy(() => import("./pages/admin/Payments"));
const CGV = lazy(() => import("./pages/CGV"));
const Payment = lazy(() => import("./pages/Payment"));
const PaymentReturn = lazy(() => import("./pages/PaymentReturn"));
const Verify = lazy(() => import("./pages/Verify"));
const AgreementsList = lazy(() => import("./pages/conventions/AgreementsList"));
const AgreementNew = lazy(() => import("./pages/conventions/AgreementNew"));
const AgreementDetail = lazy(() => import("./pages/conventions/AgreementDetail"));
const Registry = lazy(() => import("./pages/recruiter/Registry"));
const EcoleInsertion = lazy(() => import("./pages/espace-ecole/Insertion"));
const Barometre = lazy(() => import("./pages/Barometre"));
const CVGame = lazy(() => import("./pages/student/CVGame"));
const Applications = lazy(() => import("./pages/dashboard/Applications"));
const Calendrier = lazy(() => import("./pages/Calendrier"));

// Pages étudiant
const PorteCVEntryScreen = lazy(() => import("./pages/student/PorteCVEntryScreen"));
const PorteCVSelect = lazy(() => import("./pages/student/PorteCVSelect"));
const PorteCVCreate = lazy(() => import("./pages/student/PorteCVCreate"));
const PorteCVCreateMedium = lazy(() => import("./pages/student/PorteCVCreateMedium"));
const PorteCVSuccess = lazy(() => import("./pages/student/PorteCVSuccess"));
const PorteCVEdit = lazy(() => import("./pages/student/PorteCVEdit"));
const PortecvPreview = lazy(() => import("./pages/student/PortecvPreview"));
const CertificationRequest = lazy(() => import("./pages/student/CertificationRequest"));
const StudentCertifications = lazy(() => import("./pages/student/StudentCertifications"));
const PublierAnnonce = lazy(() => import("./pages/PublierAnnonce"));
const ContactCommercial = lazy(() => import("./pages/ContactCommercial"));

// Pages espace-ecole (privé avec layout)
import SchoolLayout from "./components/layout/SchoolLayout";
const EcoleDashboard = lazy(() => import("./pages/espace-ecole/Dashboard"));
const EcoleEtudiants = lazy(() => import("./pages/espace-ecole/Etudiants"));
const EcoleCertifications = lazy(() => import("./pages/espace-ecole/Certifications"));
const EcoleStatistiques = lazy(() => import("./pages/espace-ecole/Statistiques"));
const EcoleParametres = lazy(() => import("./pages/espace-ecole/Parametres"));
const StudentImport = lazy(() => import("./pages/school/StudentImport"));

// Autres
const Checkout = lazy(() => import("./pages/Checkout"));

/** Affiché pendant le téléchargement d'une page (découpage du code par route) */
const PageLoader = () => (
  <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Chargement">
    <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
  </div>
);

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
  <MotionConfig reducedMotion="user">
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
          <Suspense fallback={<PageLoader />}>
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
            <Route path="/barometre" element={<Barometre />} />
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
            <Route path="/student/jeu" element={<RequireAuth><RequireRole allowedRoles={["student"]}><CVGame /></RequireRole></RequireAuth>} />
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
            <Route path="/notifications" element={<RequireAuth><Notifications /></RequireAuth>} />
            <Route path="/parametres" element={<Navigate to="/settings" replace />} />
            <Route path="/bienvenue" element={<RequireAuth><Onboarding /></RequireAuth>} />
            <Route path="/equipe" element={<RequireAuth><Equipe /></RequireAuth>} />
            <Route path="/facturation" element={<RequireAuth><Facturation /></RequireAuth>} />

            {/* ═══════ Routes recruteur protégées ═══════ */}
            <Route path="/recruiter/post-job" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><PostJob /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/favoris" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Favorites /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/applications" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Candidatures /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/entreprise" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Entreprise /></RequireRole></RequireAuth>} />
            <Route path="/admin/verifications" element={<RequireAuth><AdminVerifications /></RequireAuth>} />
            <Route path="/admin/paiements" element={<RequireAuth><AdminPayments /></RequireAuth>} />
            <Route path="/cgv" element={<CGV />} />
            <Route path="/paiement/retour" element={<RequireAuth><PaymentReturn /></RequireAuth>} />
            <Route path="/paiement/echec" element={<RequireAuth><PaymentReturn failed /></RequireAuth>} />
            <Route path="/paiement/:orderId" element={<RequireAuth><Payment /></RequireAuth>} />
            <Route path="/paiement" element={<Navigate to="/checkout" replace />} />
            <Route path="/verifier/:studentId" element={<Verify />} />
            <Route path="/conventions" element={<RequireAuth><AgreementsList /></RequireAuth>} />
            <Route path="/conventions/nouvelle" element={<RequireAuth><AgreementNew /></RequireAuth>} />
            <Route path="/conventions/:id" element={<RequireAuth><AgreementDetail /></RequireAuth>} />
            <Route path="/recruiter/registre" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Registry /></RequireRole></RequireAuth>} />
            <Route path="/espace-ecole/insertion" element={<SchoolPage><EcoleInsertion /></SchoolPage>} />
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
          </Suspense>
          </MfaGate>
          <CookieBanner />
          <OAuthRoleSync />
        </BrowserRouter>
        </TooltipProvider>
      </LanguageProvider>
    </AuthProvider>
  </ThemeProvider>
  </QueryClientProvider>
  </MotionConfig>
);

export default App;