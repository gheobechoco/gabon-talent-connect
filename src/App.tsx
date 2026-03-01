import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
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
<<<<<<< HEAD
import Privacy from "./pages/Privacy";
import PublierAnnonce from "./pages/PublierAnnonce";
import CreerPorteCV from "./pages/CreerPorteCV";
=======
>>>>>>> 4b75fe353c0b086927364e0f11ad87b9a7e0b758
import Jobs from "./pages/Jobs";
import PorteCVPublic from "./pages/PorteCVPublic";
import News from "./pages/News";
import NotFound from "./pages/NotFound";

// Dashboard unifié (redirige selon rôle)
import Dashboard from "./pages/Dashboard";

// Pages recruteur
import EspaceRecruteur from "./pages/EspaceRecruteur";
import PostJob from "./pages/recruiter/PostJob";
import CVTheque from "./pages/recruiter/CVTheque";
import Top25 from "./pages/recruiter/Top25";
import Favorites from "./pages/recruiter/Favorites";
<<<<<<< HEAD
import MentionsLegales from "./pages/MentionsLegales";

// Nouvelles pages pour les candidatures
import ApplyJob from "./pages/ApplyJob";
import Applications from "./pages/dashboard/Applications";
import EditJob from "./pages/recruiter/EditJob";
=======
import JobDetail from "./pages/recruiter/JobDetail";
>>>>>>> 4b75fe353c0b086927364e0f11ad87b9a7e0b758

// Pages étudiant
import PorteCVCreate from "./pages/student/PorteCVCreate";
import PorteCVEdit from "./pages/student/PorteCVEdit";
import CreerPorteCV from "./pages/CreerPorteCV";
import PublierAnnonce from "./pages/PublierAnnonce";

// Pages école
import EspaceEcole from "./pages/EspaceEcole";
import SchoolStudents from "./pages/school/SchoolStudents";
import StudentImport from "./pages/school/StudentImport";
import SchoolCertifications from "./pages/school/SchoolCertifications";

// Autres
import Checkout from "./pages/Checkout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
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
            <Route path="/devenir-partenaire" element={<DevenirPartenaire />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:jobId" element={<JobDetail />} />
            <Route path="/jobs/:jobId/apply" element={<ApplyJob />} />
            <Route path="/cvtheque" element={<CVTheque />} />
            <Route path="/cvtheque/25-meilleurs" element={<Top25 />} />
            <Route path="/ecoles-partenaires" element={<EcolesPartenaires />} />
            <Route path="/ecole/:id" element={<EcoleDetail />} />
            <Route path="/portecv/:studentId" element={<PorteCVPublic />} />
<<<<<<< HEAD
            <Route path="/cvtheque/25-meilleurs" element={<Top25 />} />

            {/* Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/applications" element={<Applications />} />

            {/* Espaces privés */}
=======
>>>>>>> 4b75fe353c0b086927364e0f11ad87b9a7e0b758
            <Route path="/espace-recruteur" element={<EspaceRecruteur />} />
            <Route path="/espace-ecole" element={<EspaceEcole />} />
            <Route path="/news" element={<News />} />

            {/* ═══════ Dashboard unifié (redirige selon rôle interne) ═══════ */}
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/student/dashboard" element={<RequireAuth><RequireRole allowedRoles={["student"]}><Dashboard /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/dashboard" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Dashboard /></RequireRole></RequireAuth>} />
            <Route path="/school/dashboard" element={<RequireAuth><RequireRole allowedRoles={["school"]}><Dashboard /></RequireRole></RequireAuth>} />

            {/* ═══════ Routes étudiant protégées ═══════ */}
            <Route path="/student/portecv/create" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVCreate /></RequireRole></RequireAuth>} />
            <Route path="/portecv/edit" element={<RequireAuth><RequireRole allowedRoles={["student"]}><PorteCVEdit /></RequireRole></RequireAuth>} />
            <Route path="/creer-portecv" element={<RequireAuth><RequireRole allowedRoles={["student"]}><CreerPorteCV /></RequireRole></RequireAuth>} />

            {/* ═══════ Routes recruteur protégées ═══════ */}
            <Route path="/recruiter/post-job" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><PostJob /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/favoris" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Favorites /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/applications" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Dashboard /></RequireRole></RequireAuth>} />
            <Route path="/recruiter/top25" element={<Top25 />} />
            <Route path="/recruiter/actualites" element={<News />} />
            <Route path="/recruiter/cvtheque" element={<CVTheque />} />
<<<<<<< HEAD
            <Route path="/recruiter/edit-job/:jobId" element={<EditJob />} />
=======
            <Route path="/checkout" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><Checkout /></RequireRole></RequireAuth>} />
>>>>>>> 4b75fe353c0b086927364e0f11ad87b9a7e0b758

            {/* ═══════ Routes école protégées ═══════ */}
            <Route path="/school/students" element={<RequireAuth><RequireRole allowedRoles={["school"]}><SchoolStudents /></RequireRole></RequireAuth>} />
            <Route path="/school/students/import" element={<RequireAuth><RequireRole allowedRoles={["school"]}><StudentImport /></RequireRole></RequireAuth>} />
            <Route path="/school/certifications" element={<RequireAuth><RequireRole allowedRoles={["school"]}><SchoolCertifications /></RequireRole></RequireAuth>} />
            <Route path="/school/statistics" element={<RequireAuth><RequireRole allowedRoles={["school"]}><EspaceEcole /></RequireRole></RequireAuth>} />

            {/* ═══════ Autres routes protégées ═══════ */}
            <Route path="/publier-annonce" element={<RequireAuth><PublierAnnonce /></RequireAuth>} />
            <Route path="/certifications/request" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/settings" element={<RequireAuth><Dashboard /></RequireAuth>} />

<<<<<<< HEAD
            {/* Routes diverses */}
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/certifications/request" element={<Dashboard />} />
            <Route path="/settings" element={<Dashboard />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/mentions-legales" element={<MentionsLegales />} />

            {/* Route 404 */}
=======
            {/* ═══════ 404 ═══════ */}
>>>>>>> 4b75fe353c0b086927364e0f11ad87b9a7e0b758
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
