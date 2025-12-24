import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  Upload,
  FileSpreadsheet,
  Check,
  X,
  AlertCircle,
  Download,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";

interface ParsedStudent {
  email: string;
  firstName: string;
  lastName: string;
  matricule: string;
  level: string;
  fieldOfStudy: string;
  promotion: string;
  isValid: boolean;
  errors: string[];
}

const StudentImport = () => {
  const { user, isLoading: authLoading, primaryRole } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedStudent[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const templateCSV = `email,prenom,nom,matricule,niveau,filiere,promotion
etudiant1@email.com,Jean,Dupont,2024001,L3,Informatique,2024
etudiant2@email.com,Marie,Martin,2024002,M1,Commerce,2024`;

  const downloadTemplate = () => {
    const blob = new Blob([templateCSV], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "template_etudiants.csv";
    link.click();
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const parseCSV = (text: string): ParsedStudent[] => {
    const lines = text.split("\n").filter((line) => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const emailIndex = headers.findIndex((h) => h.includes("email"));
    const firstNameIndex = headers.findIndex((h) => h.includes("prenom") || h.includes("first"));
    const lastNameIndex = headers.findIndex((h) => h.includes("nom") || h.includes("last"));
    const matriculeIndex = headers.findIndex((h) => h.includes("matricule"));
    const levelIndex = headers.findIndex((h) => h.includes("niveau") || h.includes("level"));
    const fieldIndex = headers.findIndex((h) => h.includes("filiere") || h.includes("field"));
    const promotionIndex = headers.findIndex((h) => h.includes("promotion") || h.includes("year"));

    return lines.slice(1).map((line) => {
      const values = line.split(",").map((v) => v.trim());
      const errors: string[] = [];

      const email = emailIndex >= 0 ? values[emailIndex] : "";
      const firstName = firstNameIndex >= 0 ? values[firstNameIndex] : "";
      const lastName = lastNameIndex >= 0 ? values[lastNameIndex] : "";
      const matricule = matriculeIndex >= 0 ? values[matriculeIndex] : "";
      const level = levelIndex >= 0 ? values[levelIndex] : "";
      const fieldOfStudy = fieldIndex >= 0 ? values[fieldIndex] : "";
      const promotion = promotionIndex >= 0 ? values[promotionIndex] : "";

      if (!email) errors.push("Email requis");
      else if (!validateEmail(email)) errors.push("Email invalide");
      if (!firstName) errors.push("Prénom requis");
      if (!lastName) errors.push("Nom requis");

      return {
        email,
        firstName,
        lastName,
        matricule,
        level,
        fieldOfStudy,
        promotion,
        isValid: errors.length === 0,
        errors,
      };
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.name.endsWith(".csv")) {
      toast({
        title: "Format invalide",
        description: "Veuillez sélectionner un fichier CSV",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
    setIsProcessing(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const parsed = parseCSV(text);
      setParsedData(parsed);
      setIsProcessing(false);
    };
    reader.readAsText(selectedFile);
  };

  const handleImport = async () => {
    const validStudents = parsedData.filter((s) => s.isValid);
    if (validStudents.length === 0) {
      toast({
        title: "Aucun étudiant valide",
        description: "Corrigez les erreurs avant d'importer",
        variant: "destructive",
      });
      return;
    }

    setIsImporting(true);
    
    // Simulate import - in real app, would call API
    await new Promise((resolve) => setTimeout(resolve, 2000));

    toast({
      title: "Import réussi",
      description: `${validStudents.length} étudiant(s) importé(s) avec succès. Des invitations ont été envoyées par email.`,
    });

    navigate("/school/students");
  };

  const validCount = parsedData.filter((s) => s.isValid).length;
  const invalidCount = parsedData.filter((s) => !s.isValid).length;

  if (authLoading) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Back button */}
          <Link to="/school/students" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" />
            Retour aux étudiants
          </Link>

          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <Upload className="w-8 h-8" />
              Importer des étudiants
            </h1>
            <p className="text-muted-foreground">
              Importez une liste d'étudiants depuis un fichier CSV
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Upload section */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>1. Télécharger le modèle</CardTitle>
                  <CardDescription>
                    Utilisez notre modèle CSV pour formater vos données
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" onClick={downloadTemplate} className="w-full gap-2">
                    <Download className="w-4 h-4" />
                    Télécharger le modèle
                  </Button>
                </CardContent>
              </Card>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>2. Importer le fichier</CardTitle>
                  <CardDescription>
                    Sélectionnez votre fichier CSV complété
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <input
                    type="file"
                    accept=".csv"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
                  >
                    <FileSpreadsheet className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="font-medium">
                      {file ? file.name : "Cliquez pour sélectionner"}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Format CSV uniquement
                    </p>
                  </div>
                </CardContent>
              </Card>

              {parsedData.length > 0 && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle>3. Confirmer l'import</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between text-sm">
                      <span className="flex items-center gap-2 text-green-600">
                        <Check className="w-4 h-4" />
                        {validCount} valide(s)
                      </span>
                      {invalidCount > 0 && (
                        <span className="flex items-center gap-2 text-destructive">
                          <X className="w-4 h-4" />
                          {invalidCount} erreur(s)
                        </span>
                      )}
                    </div>
                    <Button
                      onClick={handleImport}
                      disabled={validCount === 0 || isImporting}
                      className="w-full"
                    >
                      {isImporting ? "Import en cours..." : `Importer ${validCount} étudiant(s)`}
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Preview section */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Prévisualisation</CardTitle>
                  <CardDescription>
                    {parsedData.length === 0
                      ? "Importez un fichier pour voir l'aperçu"
                      : `${parsedData.length} ligne(s) détectée(s)`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {isProcessing ? (
                    <div className="text-center py-12">
                      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                      <p>Analyse du fichier...</p>
                    </div>
                  ) : parsedData.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      <FileSpreadsheet className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Aucune donnée à afficher</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Statut</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Prénom</TableHead>
                            <TableHead>Nom</TableHead>
                            <TableHead>Matricule</TableHead>
                            <TableHead>Niveau</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {parsedData.map((student, index) => (
                            <TableRow
                              key={index}
                              className={!student.isValid ? "bg-destructive/5" : ""}
                            >
                              <TableCell>
                                {student.isValid ? (
                                  <Badge className="bg-green-500">
                                    <Check className="w-3 h-3" />
                                  </Badge>
                                ) : (
                                  <Badge variant="destructive" className="gap-1">
                                    <AlertCircle className="w-3 h-3" />
                                    {student.errors.join(", ")}
                                  </Badge>
                                )}
                              </TableCell>
                              <TableCell>{student.email || "-"}</TableCell>
                              <TableCell>{student.firstName || "-"}</TableCell>
                              <TableCell>{student.lastName || "-"}</TableCell>
                              <TableCell>{student.matricule || "-"}</TableCell>
                              <TableCell>{student.level || "-"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default StudentImport;
