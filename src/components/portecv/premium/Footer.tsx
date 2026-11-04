import { Linkedin, Mail, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Footer({ name, initials, description, email, phone, location, linkedinUrl }: { name: string; initials?: string; description?: string; email?: string; phone?: string; location?: string; linkedinUrl?: string }) {
  const ini = initials || name.split(" ").map((n) => n[0]).join("").slice(0, 3).toUpperCase();
  const wa = (phone || "").replace(/\D/g, "");
  return (
    <footer className="bg-primary text-white pt-16 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          {/* About */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center font-bold text-sm">
                {ini}
              </div>
              <span className="text-xl font-bold">{name}</span>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">
              {description || "Étudiant passionné transformant mes compétences en opportunités professionnelles."}
            </p>
            <div className="flex gap-3">
              <Button 
                size="icon" 
                variant="ghost" 
                className="hover:bg-white/10 hover:text-accent"
                asChild
              >
                <a href={linkedinUrl || "#"} target="_blank" rel="noopener noreferrer">
                  <Linkedin className="h-5 w-5" />
                </a>
              </Button>
              <Button 
                size="icon" 
                variant="ghost" 
                className="hover:bg-white/10 hover:text-accent"
                asChild
              >
                <a href={`mailto:${email || ""}`}>
                  <Mail className="h-5 w-5" />
                </a>
              </Button>
              <Button 
                size="icon" 
                variant="ghost" 
                className="hover:bg-white/10 hover:text-[#25D366]"
                asChild
              >
                <a href={wa ? `https://wa.me/${wa}` : "#"} target="_blank" rel="noopener noreferrer">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </a>
              </Button>
              <Button 
                size="icon" 
                variant="ghost" 
                className="hover:bg-white/10 hover:text-accent"
                asChild
              >
                <a 
                  href={`https://www.google.com/maps/search/${encodeURIComponent(location || "Libreville Gabon")}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  title={location}
                >
                  <MapPin className="h-5 w-5" />
                </a>
              </Button>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="font-bold mb-4">Navigation</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#video" className="hover:text-accent transition-colors">Présentation</a></li>
              <li><a href="#skills" className="hover:text-accent transition-colors">Compétences</a></li>
              <li><a href="#documents" className="hover:text-accent transition-colors">Documents</a></li>
              <li><a href="#appointment" className="hover:text-accent transition-colors">Rendez-vous</a></li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold mb-4">Liens Rapides</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li>
                <a href="#video" className="hover:text-accent transition-colors">
                  Présentation Vidéo
                </a>
              </li>
              <li>
                <a href="#languages" className="hover:text-accent transition-colors">
                  Compétences Linguistiques
                </a>
              </li>
              <li>
                <a href="#skills" className="hover:text-accent transition-colors">
                  Mes Compétences
                </a>
              </li>
              <li>
                <a href="#appointment" className="hover:text-accent transition-colors">
                  Prendre Rendez-vous
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-gray-300">
              <li>
                <div className="font-medium text-white">Email</div>
                <a href={`mailto:${email || ""}`} className="hover:text-accent transition-colors">
                  {email || "—"}
                </a>
              </li>
              <li>
                <div className="font-medium text-white">Téléphone</div>
                <a href={`tel:${phone || ""}`} className="hover:text-accent transition-colors">
                  {phone || "—"}
                </a>
              </li>
              <li>
                <div className="font-medium text-white">Localisation</div>
                <span>{location || "Gabon"}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-8 text-center text-sm text-gray-400">
          <p>© {new Date().getFullYear()} {name}. Tous droits réservés.</p>
          <p className="mt-2">
            Développé par{" "}
            <a href="https://lovable.dev" target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
              PorteCV
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
