import { useParams, useNavigate } from "react-router-dom";
import { useConfetti } from "@/hooks/useConfetti";
import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Eye,
  Briefcase,
  Copy,
  Linkedin,
  Twitter,
  ArrowLeft,
  Download
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTx } from "@/contexts/LanguageContext";
import { SITE_URL } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";

const PorteCVSuccess = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { fireConfetti, fireSideConfetti, fireStars } = useConfetti();
  const { toast } = useToast();
  const tx = useTx();
  const [copied, setCopied] = useState(false);
  // La page publique est indexée par l'ID étudiant ; la route de succès reçoit l'ID du PorteCV.
  const [publicId, setPublicId] = useState<string | undefined>(id);
  // Le QR code n'est affiché qu'une fois l'ID étudiant connu (sinon il pointerait vers un ID de PorteCV)
  const [studentResolved, setStudentResolved] = useState(false);
  const qrRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!id) return;
    supabase
      .from("portecv")
      .select("student_id")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.student_id) { setPublicId(data.student_id); setStudentResolved(true); }
      });
  }, [id]);

  const portfolioPath = `/portecv/${publicId}`;
  const portfolioUrl = `${SITE_URL}${portfolioPath}`;
  // Le QR code ouvre la page de vérification (ce que l'école a certifié), qui renvoie vers le PorteCV complet
  const verifyUrl = `${SITE_URL}/verifier/${publicId}`;

  const downloadQr = () => {
    const canvas = qrRef.current;
    if (!canvas) return;
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = "portecv-qr-code.png";
    a.click();
  };

  useEffect(() => {
    // Célébration courte, sauf si l'utilisateur a demandé moins d'animations
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    fireConfetti();
    const t1 = setTimeout(() => fireSideConfetti(), 400);
    const t2 = setTimeout(() => fireStars(), 800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(portfolioUrl);
      setCopied(true);
      toast({ title: tx("Lien copié", "Link copied"), description: tx("Partagez-le avec les recruteurs", "Share it with recruiters") });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible de copier", "Could not copy"), variant: "destructive" });
    }
  };

  const shareOnLinkedIn = () => {
    const text = encodeURIComponent(tx(
      "Découvrez mon PorteCV. Je suis à la recherche de nouvelles opportunités.",
      "Check out my PorteCV. I'm looking for new opportunities."
    ));
    const url = encodeURIComponent(portfolioUrl);
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}&title=${text}`, "_blank");
  };

  const shareOnTwitter = () => {
    const text = encodeURIComponent(tx(
      "Mon PorteCV est en ligne. À la recherche de nouvelles opportunités. #emploi #recrutement",
      "My PorteCV is online. Looking for new opportunities. #jobs #hiring"
    ));
    const url = encodeURIComponent(portfolioUrl);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, "_blank");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 container mx-auto px-4 py-10 md:py-14">
        <div className="mx-auto w-full max-w-xl">
          {/* Confirmation */}
          <div className="mb-8 flex items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
              <CheckCircle2 className="h-5 w-5 text-primary" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-sans text-2xl font-semibold text-foreground md:text-3xl">
                {tx("Votre PorteCV est en ligne", "Your PorteCV is online")}
              </h1>
              <p className="mt-1 text-muted-foreground">
                {tx(
                  "Les recruteurs peuvent maintenant voir votre profil et vous contacter.",
                  "Recruiters can now see your profile and contact you."
                )}
              </p>
            </div>
          </div>

          {/* Lien public */}
          <section className="mb-6 rounded-lg border bg-card p-4 md:p-5">
            <p className="mb-2 text-sm font-medium text-foreground">{tx("Votre lien public", "Your public link")}</p>
            <div className="flex items-center gap-2 rounded-md border bg-muted/50 p-2">
              <input
                type="text"
                readOnly
                value={portfolioUrl}
                aria-label={tx("Lien public du PorteCV", "PorteCV public link")}
                className="min-w-0 flex-1 truncate bg-transparent px-1 text-sm text-foreground outline-none"
              />
              <Button
                size="sm"
                variant={copied ? "default" : "outline"}
                onClick={copyToClipboard}
                className="shrink-0 gap-2"
              >
                {copied ? <CheckCircle2 className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? tx("Copié", "Copied") : tx("Copier", "Copy")}
              </Button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="outline" size="sm" onClick={shareOnLinkedIn} className="gap-2">
                <Linkedin className="h-4 w-4" />
                {tx("Partager sur LinkedIn", "Share on LinkedIn")}
              </Button>
              <Button variant="outline" size="sm" onClick={shareOnTwitter} className="gap-2">
                <Twitter className="h-4 w-4" />
                {tx("Partager sur X", "Share on X")}
              </Button>
            </div>
          </section>

          {/* QR code -> page de vérification */}
          {studentResolved && (
            <section className="mb-6 flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row sm:items-center md:p-5">
              <div className="shrink-0 self-center rounded-md border bg-white p-2">
                <QRCodeCanvas
                  ref={qrRef}
                  value={verifyUrl}
                  size={256}
                  level="M"
                  marginSize={2}
                  style={{ width: 128, height: 128 }}
                  aria-label={tx("QR code de vérification du PorteCV", "PorteCV verification QR code")}
                  role="img"
                />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground">{tx("Scannez pour vérifier ce profil", "Scan to verify this profile")}</p>
                <p className="text-sm text-muted-foreground">
                  {tx(
                    "Ajoutez ce QR code à votre CV papier. Il ouvre une page légère qui montre ce que votre école a certifié, puis votre PorteCV complet.",
                    "Add this QR code to your paper CV. It opens a light page showing what your school certified, then your full PorteCV."
                  )}
                </p>
                <Button variant="outline" size="sm" onClick={downloadQr} className="gap-2">
                  <Download className="h-4 w-4" />
                  {tx("Télécharger le QR code", "Download QR code")}
                </Button>
              </div>
            </section>
          )}

          {/* Suite */}
          <div className="mb-8 grid gap-3 sm:grid-cols-2">
            <Button size="lg" onClick={() => navigate(portfolioPath)} className="w-full gap-2">
              <Eye className="h-4 w-4" />
              {tx("Voir mon PorteCV", "View my PorteCV")}
            </Button>
            <Button variant="outline" size="lg" onClick={() => navigate("/jobs")} className="w-full gap-2">
              <Briefcase className="h-4 w-4" />
              {tx("Voir les offres", "Browse jobs")}
            </Button>
          </div>

          {/* Conseils */}
          <section className="rounded-lg border p-4">
            <h2 className="mb-2 text-sm font-semibold text-foreground">
              {tx("Pour être vu par plus de recruteurs", "To reach more recruiters")}
            </h2>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              <li>{tx("Partagez votre lien sur LinkedIn avec un message personnel", "Share your link on LinkedIn with a personal message")}</li>
              <li>{tx("Ajoutez-le à votre signature e-mail", "Add it to your email signature")}</li>
              <li>{tx("Postulez aux offres avec votre PorteCV", "Apply to jobs with your PorteCV")}</li>
              <li>{tx("Demandez à votre école de certifier votre profil", "Ask your school to certify your profile")}</li>
            </ul>
          </section>

          <div className="mt-6">
            <Button variant="ghost" size="sm" onClick={() => navigate("/student/dashboard")} className="gap-2 text-muted-foreground">
              <ArrowLeft className="h-4 w-4" />
              {tx("Tableau de bord", "Dashboard")}
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PorteCVSuccess;
