import { useState } from "react";
import { motion } from "framer-motion";
import { GraduationCap, LayoutDashboard, Users, Award, BarChart3, LogOut } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SchoolOverview from "@/components/ecole/SchoolOverview";
import StudentList from "@/components/ecole/StudentList";
import StudentPorteCVView from "@/components/ecole/StudentPorteCVView";
import CertificationPanel from "@/components/ecole/CertificationPanel";
import SchoolStats from "@/components/ecole/SchoolStats";

interface Student {
  id: string;
  nom: string;
  prenom: string;
  matricule: string;
  niveau: string;
  filiere: string;
  promotion: string;
  completion: number;
  status: "incomplet" | "complet" | "certifie";
}

const EspaceEcole = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showPorteCV, setShowPorteCV] = useState(false);
  const [showCertification, setShowCertification] = useState(false);

  // Mock school data
  const school = {
    nom: "SUP DE COM",
    ville: "Port-Gentil",
    logo: "S",
  };

  const handleViewStudent = (student: Student) => {
    setSelectedStudent(student);
    setShowPorteCV(true);
  };

  const handleCertifyStudent = (student: Student) => {
    setSelectedStudent(student);
    setShowCertification(true);
  };

  const handleCertified = () => {
    setShowCertification(false);
    setSelectedStudent(null);
    // In real app, would refresh student list
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* School Dashboard Header */}
      <section className="bg-gradient-to-r from-secondary to-secondary/80 text-secondary-foreground py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-primary-foreground flex items-center justify-center text-secondary">
                <span className="font-display font-bold text-3xl">{school.logo}</span>
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold">{school.nom}</h1>
                <p className="text-secondary-foreground/80 flex items-center gap-2 mt-1">
                  <GraduationCap className="w-4 h-4" />
                  {school.ville} • Espace institutionnel
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="hero-outline" size="sm" className="gap-2">
                <LogOut className="w-4 h-4" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 gap-2 h-auto p-1 bg-muted">
            <TabsTrigger value="overview" className="gap-2 py-3">
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden sm:inline">Tableau de bord</span>
              <span className="sm:hidden">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="students" className="gap-2 py-3">
              <Users className="w-4 h-4" />
              <span className="hidden sm:inline">Étudiants</span>
              <span className="sm:hidden">Étudiants</span>
            </TabsTrigger>
            <TabsTrigger value="certifications" className="gap-2 py-3">
              <Award className="w-4 h-4" />
              <span className="hidden sm:inline">Certifications</span>
              <span className="sm:hidden">Certif.</span>
            </TabsTrigger>
            <TabsTrigger value="stats" className="gap-2 py-3">
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Statistiques</span>
              <span className="sm:hidden">Stats</span>
            </TabsTrigger>
          </TabsList>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <TabsContent value="overview" className="mt-0">
              <SchoolOverview />
            </TabsContent>

            <TabsContent value="students" className="mt-0">
              <StudentList
                onViewStudent={handleViewStudent}
                onCertifyStudent={handleCertifyStudent}
              />
            </TabsContent>

            <TabsContent value="certifications" className="mt-0">
              <div className="space-y-6">
                <div className="bg-accent/10 border border-accent/20 rounded-lg p-6">
                  <div className="flex items-start gap-4">
                    <Award className="w-8 h-8 text-accent flex-shrink-0" />
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Certification académique</h3>
                      <p className="text-muted-foreground mb-4">
                        La certification permet de valider officiellement le parcours académique de vos étudiants.
                        Les badges de certification apparaissent automatiquement sur le PorteCV public,
                        renforçant la crédibilité auprès des recruteurs.
                      </p>
                      <ul className="space-y-2 text-sm">
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                          Validation du diplôme et du niveau académique
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                          Validation des projets encadrés
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                          Signature numérique avec traçabilité
                        </li>
                        <li className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 bg-primary rounded-full" />
                          Consentement étudiant requis
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
                <StudentList
                  onViewStudent={handleViewStudent}
                  onCertifyStudent={handleCertifyStudent}
                />
              </div>
            </TabsContent>

            <TabsContent value="stats" className="mt-0">
              <SchoolStats />
            </TabsContent>
          </motion.div>
        </Tabs>
      </main>

      <Footer />

      {/* Modals */}
      {showPorteCV && selectedStudent && (
        <StudentPorteCVView
          student={selectedStudent}
          onClose={() => {
            setShowPorteCV(false);
            setSelectedStudent(null);
          }}
          onCertify={() => {
            setShowPorteCV(false);
            setShowCertification(true);
          }}
        />
      )}

      {showCertification && selectedStudent && (
        <CertificationPanel
          student={selectedStudent}
          onClose={() => {
            setShowCertification(false);
            setSelectedStudent(null);
          }}
          onCertified={handleCertified}
        />
      )}
    </div>
  );
};

export default EspaceEcole;
