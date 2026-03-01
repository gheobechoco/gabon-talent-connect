import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import About from "./pages/About";
import Contact from "./pages/Contact";
import CGU from "./pages/CGU";
import DevenirPartenaire from "./pages/DevenirPartenaire";
import Dashboard from "./pages/Dashboard";
import EspaceRecruteur from "./pages/EspaceRecruteur";
import EspaceEcole from "./pages/EspaceEcole";
import EcolesPartenaires from "./pages/EcolesPartenaires";
import EcoleDetail from "./pages/EcoleDetail";
import Privacy from "./pages/Privacy";
import PublierAnnonce from "./pages/PublierAnnonce";
import CreerPorteCV from "./pages/CreerPorteCV";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/recruiter/JobDetail";
import Checkout from "./pages/Checkout";
import PostJob from "./pages/recruiter/PostJob";
import CVTheque from "./pages/recruiter/CVTheque";
import News from "./pages/News";
import Top25 from "./pages/recruiter/Top25";
import Favorites from "./pages/recruiter/Favorites";
import MentionsLegales from "./pages/MentionsLegales";

// Nouvelles pages pour les candidatures
import ApplyJob from "./pages/ApplyJob";
import Applications from "./pages/dashboard/Applications";
import EditJob from "./pages/recruiter/EditJob";

import PorteCVEdit from "./pages/student/PorteCVEdit";
import PorteCVCreate from "./pages/student/PorteCVCreate";
import SchoolStudents from "./pages/school/SchoolStudents";
import StudentImport from "./pages/school/StudentImport";
import SchoolCertifications from "./pages/school/SchoolCertifications";
import PorteCVPublic from "./pages/PorteCVPublic";
import NotFound from "./pages/NotFound";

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
            {/* Routes publiques */}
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
            <Route path="/ecoles-partenaires" element={<EcolesPartenaires />} />
            <Route path="/ecole/:id" element={<EcoleDetail />} />
            <Route path="/portecv/:studentId" element={<PorteCVPublic />} />
            <Route path="/cvtheque/25-meilleurs" element={<Top25 />} />

            {/* Dashboard */}
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/dashboard/applications" element={<Applications />} />

            {/* Espaces privés */}
            <Route path="/espace-recruteur" element={<EspaceRecruteur />} />
            <Route path="/espace-ecole" element={<EspaceEcole />} />
            
            {/* Routes recruteur */}
            <Route path="/recruiter/top25" element={<Top25 />} />
            <Route path="/recruiter/actualites" element={<News />} />
            <Route path="/recruiter/post-job" element={<PostJob />} />
            <Route path="/recruiter/favoris" element={<Favorites />} />
            <Route path="/recruiter/applications" element={<Dashboard />} />
            <Route path="/recruiter/cvtheque" element={<CVTheque />} />
            <Route path="/recruiter/edit-job/:jobId" element={<EditJob />} />

            {/* Routes étudiant */}
            <Route path="/publier-annonce" element={<PublierAnnonce />} />
            <Route path="/creer-portecv" element={<CreerPorteCV />} />
            <Route path="/portecv/edit" element={<PorteCVEdit />} />
            <Route path="/student/portecv/create" element={<PorteCVCreate />} />

            {/* Routes école */}
            <Route path="/school/students" element={<SchoolStudents />} />
            <Route path="/school/students/import" element={<StudentImport />} />
            <Route path="/school/certifications" element={<SchoolCertifications />} />
            <Route path="/school/statistics" element={<EspaceEcole />} />

            {/* Routes diverses */}
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/certifications/request" element={<Dashboard />} />
            <Route path="/settings" element={<Dashboard />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/mentions-legales" element={<MentionsLegales />} />

            {/* Route 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;