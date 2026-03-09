import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useConfetti } from "@/hooks/useConfetti";
import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle2, 
  PartyPopper, 
  Eye, 
  Share2, 
  Briefcase, 
  Sparkles,
  Copy,
  ExternalLink,
  Linkedin,
  Twitter
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const PorteCVSuccess = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fireConfetti, fireSideConfetti, fireStars } = useConfetti();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const portfolioUrl = `${window.location.origin}/portecv/${id}`;

  useEffect(() => {
    // Fire celebration animations
    fireConfetti();
    setTimeout(() => fireSideConfetti(), 400);
    setTimeout(() => fireStars(), 800);
  }, []);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(portfolioUrl);
      setCopied(true);
      toast({ title: "Lien copié !", description: "Partagez-le avec les recruteurs" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Erreur", description: "Impossible de copier", variant: "destructive" });
    }
  };

  const shareOnLinkedIn = () => {
    const text = encodeURIComponent("Découvrez mon PorteCV Premium ! Je suis à la recherche de nouvelles opportunités.");
    const url = encodeURIComponent(portfolioUrl);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${text}`, "_blank");
  };

  const shareOnTwitter = () => {
    const text = encodeURIComponent("🚀 Mon PorteCV Premium est en ligne ! À la recherche de nouvelles opportunités. #emploi #recrutement");
    const url = encodeURIComponent(portfolioUrl);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-accent/5 to-secondary/5 flex flex-col">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-12 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: "spring", duration: 0.7 }}
          className="text-center max-w-2xl w-full"
        >
          {/* Success Icon */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="w-32 h-32 mx-auto mb-8 relative"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-accent via-accent/80 to-primary rounded-full animate-pulse" />
            <div className="absolute inset-1 bg-gradient-to-br from-accent to-accent/90 rounded-full flex items-center justify-center shadow-2xl">
              <CheckCircle2 className="w-16 h-16 text-accent-foreground" />
            </div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 }}
              className="absolute -top-2 -right-2"
            >
              <Sparkles className="w-8 h-8 text-accent" />
            </motion.div>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.7 }}
              className="absolute -bottom-1 -left-3"
            >
              <Sparkles className="w-6 h-6 text-primary" />
            </motion.div>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl md:text-4xl font-bold text-foreground mb-4 flex items-center justify-center gap-3"
          >
            <PartyPopper className="w-10 h-10 text-accent" />
            Félicitations !
            <PartyPopper className="w-10 h-10 text-accent transform scale-x-[-1]" />
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-primary font-semibold mb-2"
          >
            Votre PorteCV Premium est maintenant en ligne !
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-muted-foreground mb-8"
          >
            Les recruteurs peuvent désormais découvrir votre profil et vous contacter directement.
          </motion.p>

          {/* Share URL Box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-card rounded-2xl border shadow-lg p-6 mb-8"
          >
            <p className="text-sm font-medium text-muted-foreground mb-3">🔗 Votre lien public</p>
            <div className="flex items-center gap-2 bg-muted rounded-xl p-3">
              <input
                type="text"
                readOnly
                value={portfolioUrl}
                className="flex-1 bg-transparent text-sm text-foreground outline-none truncate"
              />
              <Button
                size="sm"
                variant={copied ? "default" : "outline"}
                onClick={copyToClipboard}
                className="shrink-0 gap-2"
              >
                {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copié !" : "Copier"}
              </Button>
            </div>

            {/* Social Share Buttons */}
            <div className="flex items-center justify-center gap-3 mt-4">
              <Button variant="outline" size="sm" onClick={shareOnLinkedIn} className="gap-2">
                <Linkedin className="w-4 h-4 text-[#0077B5]" />
                LinkedIn
              </Button>
              <Button variant="outline" size="sm" onClick={shareOnTwitter} className="gap-2">
                <Twitter className="w-4 h-4 text-[#1DA1F2]" />
                Twitter
              </Button>
            </div>
          </motion.div>

          {/* Next Steps CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-card/50 backdrop-blur rounded-2xl border p-6 mb-8"
          >
            <p className="text-sm font-bold text-foreground mb-4 flex items-center justify-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              🚀 Et maintenant ? Continuez sur votre lancée !
            </p>
            
            <div className="grid sm:grid-cols-2 gap-3">
              <Button
                size="lg"
                onClick={() => navigate(`/portecv/${id}`)}
                className="gap-2 w-full"
              >
                <Eye className="w-5 h-5" />
                Voir mon PorteCV
                <ExternalLink className="w-4 h-4" />
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                onClick={() => navigate("/jobs")}
                className="gap-2 w-full"
              >
                <Briefcase className="w-5 h-5" />
                Explorer les offres
              </Button>
            </div>
          </motion.div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-left bg-accent/10 rounded-xl p-4 border border-accent/20"
          >
            <p className="font-semibold text-sm mb-2 flex items-center gap-2">
              <span className="text-lg">💡</span> Conseils pour maximiser votre visibilité
            </p>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Partagez votre lien sur LinkedIn avec un message personnalisé</li>
              <li>• Ajoutez-le à votre signature email professionnelle</li>
              <li>• Postulez aux offres avec votre PorteCV attaché</li>
              <li>• Demandez une certification à votre école pour plus de crédibilité</li>
            </ul>
          </motion.div>

          {/* Dashboard Link */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-8"
          >
            <Button
              variant="ghost"
              onClick={() => navigate("/student/dashboard")}
              className="text-muted-foreground"
            >
              ← Retour au tableau de bord
            </Button>
          </motion.div>
        </motion.div>
      </main>

      <Footer />
    </div>
  );
};

export default PorteCVSuccess;
