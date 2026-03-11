import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import {
  Users,
  Search,
  Upload,
  Download,
  Eye,
  Award,
  Filter,
} from "lucide-react";
import { Link } from "react-router-dom";

interface StudentWithProfile {
  id: string;
  matricule: string | null;
  level: string | null;
  field_of_study: string | null;
  promotion: string | null;
  consent_given: boolean;
  user_id: string;
  profile: {
    first_name: string | null;
    last_name: string | null;
    email: string;
  } | null;
  portecv: {
    id: string;
    completion_percentage: number | null;
    status: string | null;
  } | null;
}

const SchoolStudents = () => {
  const { user, isLoading: authLoading, primaryRole } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [students, setStudents] = useState<StudentWithProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterLevel, setFilterLevel] = useState("");

  useEffect(() => {
    if (!authLoading && (!user || primaryRole !== "school")) {
      navigate("/auth");
    }
  }, [user, authLoading, primaryRole, navigate]);

  useEffect(() => {
    if (user && primaryRole === "school") {
      fetchStudents();
    }
  }, [user, primaryRole]);

  const fetchStudents = async () => {
    try {
      setIsLoading(true);
      
      // Get school admin info
      const { data: adminData } = await supabase
        .from("school_admins")
        .select("school_id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (!adminData?.school_id) {
        toast({ 
          title: "Erreur", 
          description: "Vous n'êtes pas associé à une école", 
          variant: "destructive" 
        });
        return;
      }

      // Fetch students with their profiles and PorteCV
      const { data: studentsData, error } = await supabase
        .from("students")
        .select(`
          id,
          matricule,
          level,
          field_of_study,
          promotion,
          consent_given,
          user_id
        `)
        .eq("school_id", adminData.school_id)
        .eq("consent_given", true);

      if (error) throw error;

      // Fetch profiles and PorteCV for each student
      const enrichedStudents: StudentWithProfile[] = await Promise.all(
        (studentsData || []).map(async (student) => {
          const [profileRes, portecvRes] = await Promise.all([
            supabase.from("profiles").select("first_name, last_name, email").eq("id", student.user_id).maybeSingle(),
            supabase.from("portecv").select("id, completion_percentage, status").eq("student_id", student.id).maybeSingle(),
          ]);

          return {
            ...student,
            profile: profileRes.data,
            portecv: portecvRes.data,
          };
        })
      );

      setStudents(enrichedStudents);
    } catch (error) {
      console.error("Error fetching students:", error);
      toast({ title: "Erreur", description: "Impossible de charger les étudiants", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const [showCertDialog, setShowCertDialog] = useState(false);
  const [certStudent, setCertStudent] = useState<StudentWithProfile | null>(null);
  const [isCertifying, setIsCertifying] = useState(false);

  const handleExportCSV = () => {
    const headers = ["Nom", "Prénom", "Email", "Matricule", "Niveau", "Filière", "Statut PorteCV"];
    const rows = filteredStudents.map(s => [
      s.profile?.last_name || "",
      s.profile?.first_name || "",
      s.profile?.email || "",
      s.matricule || "",
      s.level || "",
      s.field_of_study || "",
      s.portecv ? (s.portecv.status === "certified" ? "Certifié" : `${s.portecv.completion_percentage || 0}%`) : "Non commencé",
    ]);
    const csv = [headers.join(","), ...rows.map(r => r.map(v => `"${v}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "etudiants_export.csv";
    link.click();
    toast({ title: "Export réussi", description: `${filteredStudents.length} étudiant(s) exporté(s)` });
  };

  const handleCertifyClick = (student: StudentWithProfile) => {
    setCertStudent(student);
    setShowCertDialog(true);
  };

  const handleCertifyConfirm = async () => {
    if (!certStudent?.portecv) return;
    setIsCertifying(true);
    try {
      const { data: adminData } = await supabase
        .from("school_admins")
        .select("school_id")
        .eq("user_id", user!.id)
        .maybeSingle();

      if (!adminData?.school_id) throw new Error("Pas d'école associée");

      const { error } = await supabase.from("certifications").insert({
        student_id: certStudent.id,
        school_id: adminData.school_id,
        portecv_id: certStudent.portecv.id,
        title: "Certification académique",
        type: "academic",
        status: "validated",
        validated_by: user!.id,
        validated_at: new Date().toISOString(),
      });

      if (error) throw error;

      await supabase.from("portecv").update({ status: "certified" }).eq("id", certStudent.portecv.id);

      // Notify student
      await supabase.from("notifications").insert({
        user_id: certStudent.user_id,
        type: "certification_approved",
        content: `✅ Votre PorteCV a été certifié par votre école !`,
        link: "/student/certifications",
      });

      toast({ title: "Certifié !", description: `${certStudent.profile?.first_name} ${certStudent.profile?.last_name} a été certifié(e)` });
      setShowCertDialog(false);
      setCertStudent(null);
      fetchStudents();
    } catch (error) {
      console.error(error);
      toast({ title: "Erreur", description: "Impossible de certifier cet étudiant", variant: "destructive" });
    } finally {
      setIsCertifying(false);
    }
  };

  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      !searchQuery ||
      student.profile?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.profile?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.matricule?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLevel = !filterLevel || student.level === filterLevel;

    return matchesSearch && matchesLevel;
  });

  const getStatusBadge = (portecv: StudentWithProfile["portecv"]) => {
    if (!portecv) {
      return <Badge variant="outline">Non commencé</Badge>;
    }
    if (portecv.status === "certified") {
      return <Badge className="bg-green-500">Certifié</Badge>;
    }
    if ((portecv.completion_percentage || 0) >= 80) {
      return <Badge variant="secondary">Complet</Badge>;
    }
    return <Badge variant="outline">{portecv.completion_percentage || 0}%</Badge>;
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-48 bg-muted rounded" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-display font-bold flex items-center gap-3">
                <Users className="w-8 h-8" />
                Gestion des étudiants
              </h1>
              <p className="text-muted-foreground">
                {students.length} étudiant{students.length > 1 ? "s" : ""} inscrit{students.length > 1 ? "s" : ""}
              </p>
            </div>
            <div className="flex gap-3">
              <Link to="/school/students/import">
                <Button className="gap-2">
                  <Upload className="w-4 h-4" />
                  Importer CSV
                </Button>
              </Link>
              <Button variant="outline" className="gap-2" onClick={handleExportCSV}>
                <Download className="w-4 h-4" />
                Exporter CSV
              </Button>
            </div>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Rechercher par nom ou matricule..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={filterLevel}
                    onChange={(e) => setFilterLevel(e.target.value)}
                    className="px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="">Tous les niveaux</option>
                    <option value="L1">Licence 1</option>
                    <option value="L2">Licence 2</option>
                    <option value="L3">Licence 3</option>
                    <option value="M1">Master 1</option>
                    <option value="M2">Master 2</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Students Table */}
          <Card>
            <CardHeader>
              <CardTitle>Liste des étudiants</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredStudents.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun étudiant trouvé</p>
                  <Link to="/school/students/import">
                    <Button variant="link">Importer des étudiants</Button>
                  </Link>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Matricule</TableHead>
                      <TableHead>Niveau</TableHead>
                      <TableHead>Filière</TableHead>
                      <TableHead>PorteCV</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredStudents.map((student) => (
                      <TableRow key={student.id}>
                        <TableCell className="font-medium">
                          {student.profile?.first_name} {student.profile?.last_name}
                        </TableCell>
                        <TableCell>{student.matricule || "-"}</TableCell>
                        <TableCell>{student.level || "-"}</TableCell>
                        <TableCell>{student.field_of_study || "-"}</TableCell>
                        <TableCell>{getStatusBadge(student.portecv)}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" className="gap-1">
                              <Eye className="w-4 h-4" />
                              Voir
                            </Button>
                            {student.portecv && student.portecv.status !== "certified" && (
                              <Button variant="ghost" size="sm" className="gap-1 text-primary" onClick={() => handleCertifyClick(student)}>
                                <Award className="w-4 h-4" />
                                Certifier
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>

      <Footer />

      {/* Certification Dialog */}
      {showCertDialog && certStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5 text-primary" />
                Certifier l'étudiant
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Vous êtes sur le point de certifier le PorteCV de{" "}
                <strong>{certStudent.profile?.first_name} {certStudent.profile?.last_name}</strong>.
                Cette action générera un badge officiel visible par les recruteurs.
              </p>
              <div className="bg-muted p-3 rounded-lg text-sm">
                <p><strong>Niveau :</strong> {certStudent.level || "-"}</p>
                <p><strong>Filière :</strong> {certStudent.field_of_study || "-"}</p>
                <p><strong>PorteCV :</strong> {certStudent.portecv?.completion_percentage || 0}% complété</p>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setShowCertDialog(false); setCertStudent(null); }}>
                  Annuler
                </Button>
                <Button onClick={handleCertifyConfirm} disabled={isCertifying} className="gap-2">
                  <Award className="w-4 h-4" />
                  {isCertifying ? "Certification..." : "Certifier"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SchoolStudents;
