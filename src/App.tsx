import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import EspaceRecruteur from "./pages/EspaceRecruteur";
import EspaceEcole from "./pages/EspaceEcole";
import PublierAnnonce from "./pages/PublierAnnonce";
import CreerPorteCV from "./pages/CreerPorteCV";
import Jobs from "./pages/Jobs";
import Checkout from "./pages/Checkout";
import PostJob from "./pages/recruiter/PostJob";
import CVTheque from "./pages/recruiter/CVTheque";
import PorteCVEdit from "./pages/student/PorteCVEdit";
import PortecvCreate from "./pages/student/PortecvCreate";
import PortecvPreview from "./pages/student/PortecvPreview";
import SchoolStudents from "./pages/school/SchoolStudents";
import StudentImport from "./pages/school/StudentImport";
import SchoolCertifications from "./pages/school/SchoolCertifications";
import NotFound from "./pages/NotFound";
import Welcome from "./pages/Welcome";
import RegisterStudent from "./pages/register/RegisterStudent";
import RegisterRecruiter from "./pages/register/RegisterRecruiter";
import RegisterSchool from "./pages/register/RegisterSchool";
import RequireAuth from "./components/auth/RequireAuth";
import RequireRole from "./components/auth/RequireRole";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/welcome" element={<Welcome />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/register/student" element={<RegisterStudent />} />
            <Route path="/register/recruiter" element={<RegisterRecruiter />} />
            <Route path="/register/school" element={<RegisterSchool />} />
            <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
            <Route path="/espace-recruteur" element={<EspaceRecruteur />} />
            <Route path="/espace-ecole" element={<EspaceEcole />} />
            <Route path="/publier-annonce" element={<PublierAnnonce />} />
            <Route path="/creer-portecv" element={<CreerPorteCV />} />
            <Route path="/portecv/edit" element={<PorteCVEdit />} />
            <Route path="/student/portecv/create" element={<PortecvCreate />} />
            <Route path="/student/portecv/preview/:id" element={<RequireAuth><PortecvPreview /></RequireAuth>} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/cvtheque" element={<RequireAuth><RequireRole allowedRoles={["recruiter"]}><CVTheque /></RequireRole></RequireAuth>} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/recruiter/post-job" element={<PostJob />} />
            <Route path="/recruiter/applications" element={<Dashboard />} />
            <Route path="/school/students" element={<SchoolStudents />} />
            <Route path="/school/students/import" element={<StudentImport />} />
            <Route path="/school/certifications" element={<SchoolCertifications />} />
            <Route path="/school/statistics" element={<EspaceEcole />} />
            <Route path="/certifications/request" element={<Dashboard />} />
            <Route path="/settings" element={<Dashboard />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
