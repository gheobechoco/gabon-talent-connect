import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, ChevronDown, Eye, Award, MoreHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  dateInscription: string;
}

const mockStudents: Student[] = [
  {
    id: "1",
    nom: "MOUSSAVOU",
    prenom: "Jean-Pierre",
    matricule: "SDC-2024-001",
    niveau: "L3",
    filiere: "Marketing Digital",
    promotion: "2024",
    completion: 95,
    status: "certifie",
    dateInscription: "2024-01-15",
  },
  {
    id: "2",
    nom: "NDONG",
    prenom: "Marie-Claire",
    matricule: "SDC-2024-002",
    niveau: "M1",
    filiere: "Communication",
    promotion: "2024",
    completion: 80,
    status: "complet",
    dateInscription: "2024-02-10",
  },
  {
    id: "3",
    nom: "OBAME",
    prenom: "Patrick",
    matricule: "SDC-2024-003",
    niveau: "L2",
    filiere: "Gestion",
    promotion: "2025",
    completion: 45,
    status: "incomplet",
    dateInscription: "2024-03-05",
  },
  {
    id: "4",
    nom: "MBA",
    prenom: "Sylvie",
    matricule: "SDC-2024-004",
    niveau: "M2",
    filiere: "Marketing Digital",
    promotion: "2024",
    completion: 100,
    status: "certifie",
    dateInscription: "2024-01-20",
  },
  {
    id: "5",
    nom: "NGUEMA",
    prenom: "Eric",
    matricule: "SDC-2024-005",
    niveau: "L1",
    filiere: "Communication",
    promotion: "2026",
    completion: 30,
    status: "incomplet",
    dateInscription: "2024-04-01",
  },
];

const statusConfig = {
  incomplet: { label: "Incomplet", variant: "outline" as const, color: "text-muted-foreground" },
  complet: { label: "Complet", variant: "secondary" as const, color: "text-secondary" },
  certifie: { label: "Certifié", variant: "default" as const, color: "text-primary" },
};

interface StudentListProps {
  onViewStudent: (student: Student) => void;
  onCertifyStudent: (student: Student) => void;
}

const StudentList = ({ onViewStudent, onCertifyStudent }: StudentListProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [filiereFilter, setFiliereFilter] = useState("all");

  const filteredStudents = mockStudents.filter((student) => {
    const matchesSearch =
      student.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.prenom.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.matricule.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = levelFilter === "all" || student.niveau === levelFilter;
    const matchesStatus = statusFilter === "all" || student.status === statusFilter;
    const matchesFiliere = filiereFilter === "all" || student.filiere === filiereFilter;
    return matchesSearch && matchesLevel && matchesStatus && matchesFiliere;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Filter className="w-5 h-5" />
          Étudiants rattachés à l'établissement
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom ou matricule..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={levelFilter} onValueChange={setLevelFilter}>
            <SelectTrigger className="w-full md:w-32">
              <SelectValue placeholder="Niveau" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="L1">L1</SelectItem>
              <SelectItem value="L2">L2</SelectItem>
              <SelectItem value="L3">L3</SelectItem>
              <SelectItem value="M1">M1</SelectItem>
              <SelectItem value="M2">M2</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filiereFilter} onValueChange={setFiliereFilter}>
            <SelectTrigger className="w-full md:w-44">
              <SelectValue placeholder="Filière" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              <SelectItem value="Marketing Digital">Marketing Digital</SelectItem>
              <SelectItem value="Communication">Communication</SelectItem>
              <SelectItem value="Gestion">Gestion</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-36">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="incomplet">Incomplet</SelectItem>
              <SelectItem value="complet">Complet</SelectItem>
              <SelectItem value="certifie">Certifié</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Table */}
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Étudiant</TableHead>
                <TableHead>Matricule</TableHead>
                <TableHead>Niveau</TableHead>
                <TableHead>Filière</TableHead>
                <TableHead>Complétion</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStudents.map((student, index) => (
                <motion.tr
                  key={student.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="font-medium">
                    {student.nom} {student.prenom}
                  </TableCell>
                  <TableCell className="text-muted-foreground font-mono text-sm">
                    {student.matricule}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-semibold">
                      {student.niveau}
                    </Badge>
                  </TableCell>
                  <TableCell>{student.filiere}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-muted rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            student.completion >= 80 ? "bg-success" : student.completion >= 50 ? "bg-accent" : "bg-destructive"
                          }`}
                          style={{ width: `${student.completion}%` }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground">{student.completion}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusConfig[student.status].variant}>
                      {statusConfig[student.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => onViewStudent(student)}>
                          <Eye className="w-4 h-4 mr-2" />
                          Voir PorteCV
                        </DropdownMenuItem>
                        {student.status !== "certifie" && student.completion >= 80 && (
                          <DropdownMenuItem onClick={() => onCertifyStudent(student)}>
                            <Award className="w-4 h-4 mr-2" />
                            Certifier
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </motion.tr>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination info */}
        <div className="flex items-center justify-between mt-4 text-sm text-muted-foreground">
          <span>{filteredStudents.length} étudiant(s) trouvé(s)</span>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled>
              Précédent
            </Button>
            <Button variant="outline" size="sm" disabled>
              Suivant
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StudentList;
