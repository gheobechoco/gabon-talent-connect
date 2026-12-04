import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { CheckCircle, FileText, Users, MapPin, Share2, X, GraduationCap, Briefcase, FolderCheck } from "lucide-react";
import TestimonialCard from "./TestimonialCard";

interface Skill {
  name: string;
  description?: string;
  level?: number;
  certification?: boolean;
  evidence?: string[];
}

interface Subdomain {
  name: string;
  skills: Skill[];
}

interface Domain {
  name: string;
  icon?: React.ReactNode;
  subdomains: Subdomain[];
  averageLevel?: number;
}

interface DomaineModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  domain: Domain | null;
  isRecruiterView?: boolean;
}

// Données de témoignages d'exemple
const sampleTestimonials = [
  {
    avatar: "https://images.unsplash.com/photo-1530785602389-07594beb8b73?w=150&h=150&fit=crop&crop=faces&q=80&auto=format",
    name: "Jena Karlis",
    role: "propriétaire du magasin",
    message: "Enim nisi quem export duis labore cillum quae magna enim sint quorum nulla quem veniam duis minim tempor labore quem eram duis noster aute amet eram fore quis sint minim."
  },
  {
    avatar: "https://images.unsplash.com/photo-1605980776566-0486c3ac7617?w=150&h=150&fit=crop&crop=faces&q=80&auto=format",
    name: "Matt Brandon",
    role: "travailleur indépendant",
    message: "Fugiat enim eram quae cillum dolore dolor amet nulla culpa multos export minim fugiat dolor enim duis veniam ipsum anim magna sunt elit fore quem dolore labore illum veniam."
  },
  {
    avatar: "https://images.unsplash.com/photo-1595211877493-41a4e5f236b3?w=150&h=150&fit=crop&crop=faces&q=80&auto=format",
    name: "John Larson",
    role: "Entrepreneur",
    message: "Quis quorum aliqua sint quem legam fore sunt eram irure aliqua veniam tempor noster veniam sunt culpa nulla illum cillum fugiat legam esse veniam culpa fore nisi cillum quid."
  }
];

function getStatusLabel(skill: Skill) {
  const evidence = skill.evidence || [];
  if (skill.certification && evidence.length > 0) return { label: "Opérationnel", color: "bg-orange-100 text-orange-700" };
  if (evidence.some((ev: string) => /projet|projets|stage|travail|pratique|réel/i.test(ev))) return { label: "Initiation", color: "bg-gray-100 text-gray-600" };
  if (evidence.length > 0) return { label: "En cours", color: "bg-yellow-100 text-yellow-700" };
  return { label: "Déclaré", color: "bg-gray-100 text-gray-500" };
}

function calculateLevel(skill: Skill): number {
  return skill.level ?? 50;
}

export default function DomaineModal({ open, onOpenChange, domain, isRecruiterView = true }: DomaineModalProps) {
  if (!domain) return null;

  const totalSkills = domain.subdomains.reduce((acc, sub) => acc + sub.skills.length, 0);
  const avgLevel = domain.averageLevel ?? Math.round(
    domain.subdomains.reduce((acc, sub) => 
      acc + sub.skills.reduce((a, s) => a + calculateLevel(s), 0), 0
    ) / Math.max(totalSkills, 1)
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col p-0">
        {/* Header avec fond sombre */}
        <DialogHeader className="bg-gradient-to-r from-primary to-primary/90 text-white p-6 rounded-t-lg">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
              <Briefcase className="h-8 w-8 text-white" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-bold text-white">{domain.name}</DialogTitle>
              <p className="text-white/80 text-sm mt-1">
                {totalSkills} compétences • Score moyen: {avgLevel}%
              </p>
            </div>
          </div>
        </DialogHeader>

        {/* Tabs */}
        <Tabs defaultValue="competences" className="flex-1 overflow-hidden flex flex-col">
          <TabsList className="w-full justify-start border-b rounded-none bg-transparent px-6 py-2 h-auto">
            <TabsTrigger value="competences" className="flex items-center gap-2 data-[state=active]:border-b-2 data-[state=active]:border-accent rounded-none">
              <CheckCircle className="h-4 w-4" />
              Compétences
            </TabsTrigger>
            <TabsTrigger value="preuves" className="flex items-center gap-2 data-[state=active]:border-b-2 data-[state=active]:border-accent rounded-none">
              <FileText className="h-4 w-4" />
              Preuves
            </TabsTrigger>
            <TabsTrigger value="temoignages" className="flex items-center gap-2 data-[state=active]:border-b-2 data-[state=active]:border-accent rounded-none">
              <Users className="h-4 w-4" />
              Témoignages
            </TabsTrigger>
          </TabsList>

          {/* Contenu des tabs */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Tab Compétences */}
            <TabsContent value="competences" className="m-0 space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                {domain.subdomains.map((sub, subIndex) => (
                  sub.skills.map((skill, skillIndex) => {
                    const status = getStatusLabel(skill);
                    const level = calculateLevel(skill);
                    const evidenceCount = skill.evidence?.length || 0;
                    
                    return (
                      <div key={`${subIndex}-${skillIndex}`} className="bg-card border border-border rounded-xl p-4 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-semibold text-foreground">{skill.name}</h4>
                            <p className="text-sm text-muted-foreground">{skill.description || sub.name}</p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${status.color}`}>
                            {status.label}
                          </span>
                        </div>
                        
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Score calculé</span>
                            <span className="font-semibold text-accent">{level}%</span>
                          </div>
                          <div className="h-2 bg-secondary rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-accent to-primary rounded-full transition-all duration-500"
                              style={{ width: `${level}%` }}
                            />
                          </div>
                        </div>

                        {/* Tags de preuve */}
                        <div className="flex flex-wrap gap-2">
                          {skill.certification && (
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-accent/10 text-accent">
                              <GraduationCap className="h-3 w-3" /> Formation
                            </span>
                          )}
                          {skill.evidence && skill.evidence.some(e => /stage/i.test(e)) && (
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                              <Briefcase className="h-3 w-3" /> Stage
                            </span>
                          )}
                          {skill.evidence && skill.evidence.some(e => /projet/i.test(e)) && (
                            <span className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground">
                              <FolderCheck className="h-3 w-3" /> {skill.evidence.filter(e => /projet/i.test(e)).length} projets
                            </span>
                          )}
                        </div>

                        {/* Lieu d'expérience */}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2 border-t border-border">
                          <MapPin className="h-4 w-4" />
                          <span>CECA Gabon Distribution</span>
                          <span className="text-xs">• Assistant Logistique</span>
                        </div>

                        {/* Bouton voir preuves */}
                        <div className="flex items-center justify-between pt-2">
                          <button className="text-sm text-accent hover:underline flex items-center gap-1">
                            <FileText className="h-4 w-4" />
                            Voir preuves
                          </button>
                          <span className="text-xs text-muted-foreground">{evidenceCount}</span>
                          {!isRecruiterView && (
                            <button className="p-1 hover:bg-muted rounded">
                              <span className="text-lg">+</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                ))}
              </div>
            </TabsContent>

            {/* Tab Preuves */}
            <TabsContent value="preuves" className="m-0">
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Les preuves seront affichées ici</p>
                {!isRecruiterView && (
                  <Button variant="outline" className="mt-4">
                    Ajouter une preuve
                  </Button>
                )}
              </div>
            </TabsContent>

            {/* Tab Témoignages - Design selon l'image de référence */}
            <TabsContent value="temoignages" className="m-0">
              <div className="grid md:grid-cols-3 gap-6">
                {sampleTestimonials.map((testimonial, index) => (
                  <TestimonialCard
                    key={index}
                    avatar={testimonial.avatar}
                    name={testimonial.name}
                    role={testimonial.role}
                    message={testimonial.message}
                  />
                ))}
              </div>
              
              {!isRecruiterView && (
                <div className="text-center mt-8">
                  <Button variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    Demander un témoignage
                  </Button>
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>

        {/* Footer */}
        <div className="border-t border-border p-4 flex justify-between items-center bg-muted/30">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
          <Button className="bg-accent hover:bg-accent/90 text-white">
            <Share2 className="h-4 w-4 mr-2" />
            Partager ce domaine
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
