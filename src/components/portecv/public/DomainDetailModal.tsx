import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  CheckCircle, FileText, Users, Share2,
  Monitor, ShoppingCart, Truck, MessageSquare, Briefcase,
  GraduationCap, Wrench,
} from "lucide-react";

export interface DomainSkill {
  name: string;
  description: string;
  level: string; // "Opérationnel", "Avancé", "Débutant"
  score: number;
  tags: string[];
}

export interface DomainProof {
  title: string;
  type: string;
  date: string;
  description: string;
}

export interface DomainTestimonial {
  author: string;
  role: string;
  avatar: string;
  content: string;
}

export interface DomainDetail {
  id: string;
  name: string;
  percentage: number;
  count: number;
  color: string;
  skills: DomainSkill[];
  proofs: DomainProof[];
  testimonials: DomainTestimonial[];
}

interface DomainDetailModalProps {
  domain: DomainDetail | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const iconMap: Record<string, typeof Monitor> = {
  "Commerce": ShoppingCart,
  "Logistique": Truck,
  "Marketing": MessageSquare,
  "Informatique": Monitor,
  "Droit": Briefcase,
};

const getIcon = (name: string) => {
  const key = Object.keys(iconMap).find(k => name.includes(k));
  const Icon = key ? iconMap[key] : Briefcase;
  return <Icon className="w-6 h-6 text-white" />;
};

const getLevelColor = (level: string) => {
  if (level === "Avancé" || level === "Expert") return "bg-green-100 text-green-700 border-green-200";
  if (level === "Opérationnel") return "bg-orange-100 text-orange-700 border-orange-200";
  return "bg-muted text-muted-foreground";
};

const getScoreBarColor = (score: number) => {
  if (score >= 80) return "bg-green-500";
  if (score >= 50) return "bg-accent";
  return "bg-orange-400";
};

const DomainDetailModal = ({ domain, open, onOpenChange }: DomainDetailModalProps) => {
  const [activeTab, setActiveTab] = useState("skills");

  if (!domain) return null;

  const avgScore = domain.skills.length > 0
    ? Math.round(domain.skills.reduce((a, s) => a + s.score, 0) / domain.skills.length)
    : domain.percentage;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden max-h-[85vh]">
        {/* Dark header */}
        <div className="bg-primary text-primary-foreground p-6 pb-5">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${domain.color} flex items-center justify-center shadow-lg`}>
              {getIcon(domain.name)}
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-primary-foreground">
                {domain.name}
              </DialogTitle>
              <p className="text-primary-foreground/70 text-sm mt-0.5">
                {domain.count} compétences • Score moyen: {avgScore}%
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col">
          <TabsList className="w-full justify-start rounded-none border-b bg-transparent px-6 h-auto py-0">
            <TabsTrigger value="skills" className="gap-1.5 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:shadow-none px-4 py-3 text-sm">
              <CheckCircle className="w-4 h-4" /> Compétences
            </TabsTrigger>
            <TabsTrigger value="proofs" className="gap-1.5 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:shadow-none px-4 py-3 text-sm">
              <FileText className="w-4 h-4" /> Preuves
            </TabsTrigger>
            <TabsTrigger value="testimonials" className="gap-1.5 rounded-none border-b-2 border-transparent data-[state=active]:border-accent data-[state=active]:text-accent data-[state=active]:shadow-none px-4 py-3 text-sm">
              <Users className="w-4 h-4" /> Témoignages
            </TabsTrigger>
          </TabsList>

          {/* Skills tab */}
          <TabsContent value="skills" className="p-6 pt-4 overflow-y-auto max-h-[45vh]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {domain.skills.map((skill, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Card className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-1">
                      <h4 className="font-semibold text-foreground">{skill.name}</h4>
                      <Badge variant="outline" className={`text-[11px] ${getLevelColor(skill.level)}`}>
                        {skill.level}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{skill.description}</p>

                    {/* Score bar */}
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-xs text-muted-foreground whitespace-nowrap">Score calculé</span>
                      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full flex">
                          <div
                            className="h-full bg-accent"
                            style={{ width: `${Math.min(skill.score, 50)}%` }}
                          />
                          <div
                            className={`h-full ${getScoreBarColor(skill.score)}`}
                            style={{ width: `${Math.max(0, skill.score - 50)}%` }}
                          />
                        </div>
                      </div>
                      <span className={`text-sm font-bold ${skill.score >= 80 ? "text-green-600" : "text-accent"}`}>
                        {skill.score}%
                      </span>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5">
                      {skill.tags.map((tag, j) => (
                        <Badge key={j} variant="outline" className="text-[10px] gap-1 px-2 py-0.5">
                          {tag.includes("Formation") && <GraduationCap className="w-3 h-3 text-accent" />}
                          {tag.includes("Stage") && <Briefcase className="w-3 h-3" />}
                          {tag.includes("projet") && <Wrench className="w-3 h-3" />}
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          {/* Proofs tab */}
          <TabsContent value="proofs" className="p-6 pt-4 overflow-y-auto max-h-[45vh]">
            {domain.proofs.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Aucune preuve ajoutée pour ce domaine</p>
              </div>
            ) : (
              <div className="space-y-3">
                {domain.proofs.map((proof, i) => (
                  <Card key={i} className="p-4 border hover:shadow-sm transition-shadow">
                    <h4 className="font-semibold text-foreground mb-1">{proof.title}</h4>
                    <p className="text-sm text-muted-foreground flex items-center gap-1.5 mb-2">
                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                      {proof.type} — {proof.description || proof.date}
                    </p>
                    <button className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1.5 transition-colors">
                      <FileText className="w-3.5 h-3.5" />
                      Voir les preuves
                    </button>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Testimonials tab */}
          <TabsContent value="testimonials" className="p-6 pt-4 overflow-y-auto max-h-[45vh]">
            {domain.testimonials.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Aucun témoignage pour ce domaine</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {domain.testimonials.map((t, i) => (
                  <Card key={i} className="p-4 text-center">
                    <p className="text-sm text-muted-foreground italic mb-4 line-clamp-4">
                      "{t.content}"
                    </p>
                    <div className="text-accent text-xl mb-3">"</div>
                    <img
                      src={t.avatar}
                      alt={t.author}
                      className="w-14 h-14 rounded-full mx-auto mb-2 object-cover border-2 border-accent/30"
                    />
                    <p className="font-semibold text-sm">{t.author}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t bg-muted/20">
          <Button variant="ghost" size="sm" onClick={() => onOpenChange(false)}>
            Fermer
          </Button>
          <Button size="sm" className="gap-2 bg-accent hover:bg-accent/90 text-accent-foreground">
            <Share2 className="w-4 h-4" /> Partager ce domaine
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DomainDetailModal;
