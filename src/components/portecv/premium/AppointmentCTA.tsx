import { Calendar, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

// Icône WhatsApp personnalisée (lucide-react n'a pas d'icône WhatsApp)
const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export default function AppointmentCTA({ email, whatsapp, calendlyUrl }: { email?: string; whatsapp?: string; calendlyUrl?: string }) {
  const wa = (whatsapp || "").replace(/\D/g, "");
  const book = () => {
    if (calendlyUrl) window.open(calendlyUrl, "_blank");
    else if (email) window.location.href = `mailto:${email}?subject=Demande%20d%27entretien`;
  };

  return (
    <section id="appointment" className="py-20 bg-gradient-to-br from-primary via-primary-light to-accent relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(255,255,255,0.05),transparent_50%)]"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6 animate-fade-in">
              <Calendar className="w-4 h-4 text-white" />
              <span className="text-white text-sm font-medium">Disponible pour entretiens</span>
            </div>

            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6 animate-slide-up">
              Prêt à Me Rencontrer ?
            </h2>
            
            <p className="text-xl text-gray-200 mb-8 max-w-2xl mx-auto animate-slide-up">
              Planifiez un entretien directement depuis mon portfolio
            </p>
          </div>

          {/* CTA Card matching reference design */}
          <div className="bg-white/10 backdrop-blur-sm border-2 border-white/30 rounded-3xl p-12 text-center animate-scale-in">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              {/* Bouton Réserver un Appel */}
              <Button
                onClick={book}
                size="lg"
                className="bg-white text-accent hover:bg-white/90 text-lg px-8 py-6 h-auto rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <Calendar className="w-5 h-5 mr-3" />
                Réserver un Appel
              </Button>

              {/* Bouton Message WhatsApp - Style Crystal */}
              <a
                href={wa ? `https://wa.me/${wa}` : "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-medium text-white bg-gradient-to-r from-accent/20 to-accent/5 backdrop-blur-sm border border-white/20 rounded-xl hover:from-accent/30 hover:to-accent/10 transition-all duration-300 hover:scale-105 hover:shadow-lg group"
              >
                <WhatsAppIcon className="w-5 h-5 text-green-400 group-hover:text-green-300 transition-colors" />
                <span>Message WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Info text */}
          <div className="mt-8 text-center">
            <p className="text-white/80 text-sm flex items-center justify-center gap-2">
              <Mail className="w-4 h-4" />
              Notifications envoyées à <strong className="text-white">{email || "—"}</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
