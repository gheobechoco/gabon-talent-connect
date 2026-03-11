import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import RequireAuth from "@/components/auth/RequireAuth";
import RequireRole from "@/components/auth/RequireRole";

// Pages publiques
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import About from "./pages/About";
import Contact from "./pages/Contact";
import CGU from "./pages/CGU";
import DevenirPartenaire from "./pages/DevenirPartenaire";
import EcolesPartenaires from "./pages/EcolesPartenaires";
import EcoleDetail from "./pages/EcoleDetail";
import Privacy from "./pages/Privacy";
import MentionsLegales from "./pages/MentionsLegales";
import Jobs from "./pages/Jobs";
import PorteCVPublic from "./pages/PorteCVPublic";
import News from "./pages/News";
import NotFound from "./pages/NotFound";
import ApplyJob from "./pages/ApplyJob";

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

// Pages étudiant
import PorteCVEntryScreen from "./pages/student/PorteCVEntryScreen";
import PorteCVCreate from "./pages/student/PorteCVCreate";
import PorteCVSuccess from "./pages/student/PorteCVSuccess";
import PorteCVEdit from "./pages/student/PorteCVEdit";
import PortecvPreview from "./pages/student/PortecvPreview";
import CertificationRequest from "./pages/student/CertificationRequest";
import StudentCertifications from "./pages/student/StudentCertifications";
import StudentSettings from "./pages/student/StudentSettings";
import PublierAnnonce from "./pages/PublierAnnonce";

// Pages école
import EspaceEcole from "./pages/EspaceEcole";
import SchoolDashboard from "./pages/school/SchoolDashboard";
import SchoolStudents from "./pages/school/SchoolStudents";
import StudentImport from "./pages/school/StudentImport";
import SchoolStatistics from "./pages/school/SchoolStatistics";
import SchoolCertifications from "./pages/school/SchoolCertifications";
// Autres
import Checkout from "./pages/Checkout";

const queryClient = new QueryClient();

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
          <Routes>
            {/* ═══════ Routes publiques ═══════ */}
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/cgu" element={<CGU />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/mentions-legales" element={<MentionsLegales />} />
            <Route path="/devenir-partenaire" element={<DevenirPartenaire />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:jobId" element={<JobDetail />} />
            <Route path="/jobs/:jobId/apply" element={<ApplyJob />} />
            <Route path="/cvtheque" element={<CVTheque />} />
            <Route path="/cvtheque/25-meilleurs" element={<Top25 />} />
            <Route path="/ecoles-partenaires" element={<EcolesPartenaires />} />
            <Route path="/ecole/:id" element={<EcoleDetail />} />
            <Route path="/portecv/:studentId" element={<PorteCVPublic />} />
            <Route path="/espace-recruteur" element={<EspaceRecruteur />} />
            <Route path="/espace-ecole" element={<EspaceEcole />} />
            <Route path="/news" element={<News />} />

            {/* ═══════ Dashboard unifié (redirige selon rôle) ═══════ */}
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/student/dashboard" element={<RequireAuth><RequireRole allowedRoles={["student"]}><Dashboard /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/dashboard" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Dashboard /></RequireRole></RequireAuth>} />
            <Route path="/school/dashboard" element={<RequireAuth><RequireRole allowedRoles={["school"]}><SchoolDashboard /></RequireRole></RequireAuth>} />

            {/* ═══════ Routes étudiant protégées ═══════ */}
            {/* Écran d'entrée pour le PorteCV */}
            <Route path="/student/portecv" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVEntryScreen /></RequireRole></RequireAuth>} />
            
            {/* Création et modification du PorteCV */}
            <Route path="/student/portecv/create" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVCreate /></RequireRole></RequireAuth>} />
            <Route path="/student/portecv/success/:id" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVSuccess /></RequireRole></RequireAuth>} />
            <Route path="/portecv/edit" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVEdit /></RequireRole></RequireAuth>} />
            <Route path="/portecv/edit/:id" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVEdit /></RequireRole></RequireAuth>} />
            
            {/* Prévisualisation du PorteCV */}
            <Route path="/portecv/preview/:id" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PortecvPreview /></RequireRole></RequireAuth>} />
            
            {/* Autres routes étudiant */}
            <Route path="/dashboard/applications" element={<RequireAuth><Applications /></RequireAuth>} />
            <Route path="/student/certifications" element={<RequireAuth><RequireRole allowedRoles={["student"]}><StudentCertifications /></RequireRole></RequireAuth>} />
            <Route path="/certifications/request" element={<RequireAuth><RequireRole allowedRoles={["student"]}><CertificationRequest /></RequireRole></RequireAuth>} />
            <Route path="/settings" element={<RequireAuth><StudentSettings /></RequireAuth>} />

            {/* ═══════ Routes recruteur protégées ═══════ */}
            <Route path="/recruiter/post-job" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><PostJob /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/favoris" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Favorites /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/applications" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Dashboard /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/edit-job/:jobId" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><EditJob /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/top25" element={<Top25 />} />
            <Route path="/recruiter/actualites" element={<News />} />
            <Route path="/recruiter/cvtheque" element={<CVTheque />} />
            <Route path="/checkout" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Checkout /></RequireRole></RequireAuth>} />

            {/* ═══════ Routes école protégées ═══════ */}
            <Route path="/school/students" element={<RequireAuth><RequireRole allowedRoles={["school"]}><SchoolStudents /></RequireRole></RequireAuth>} />
            <Route path="/school/students/import" element={<RequireAuth><RequireRole allowedRoles={["school"]}><StudentImport /></RequireRole></RequireAuth>} />
            <Route path="/school/certifications" element={<RequireAuth><RequireRole allowedRoles={["school"]}><SchoolCertifications /></RequireRole></RequireAuth>} />
            <Route path="/school/statistics" element={<RequireAuth><RequireRole allowedRoles={["school"]}><SchoolStatistics /></RequireRole></RequireAuth>} />

            {/* ═══════ Autres routes protégées ═══════ */}
            <Route path="/publier-annonce" element={<RequireAuth><PublierAnnonce /></RequireAuth>} />

            {/* ═══════ 404 ═══════ */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        </TooltipProvider>
      </LanguageProvider>
    </AuthProvider>
  </ThemeProvider>
  </QueryClientProvider>
);

export default App;