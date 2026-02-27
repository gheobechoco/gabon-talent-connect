import { motion } from "framer-motion";
import { Linkedin, Mail, MessageCircle, MapPin, Phone } from "lucide-react";

interface FooterProps {
  data: {
    name: string;
    initials?: string;
    description?: string;
    email?: string;
    phone?: string;
    location?: string;
    linkedinUrl?: string;
    whatsappUrl?: string;
    developerCredit?: string;
  };
}

const PorteCVFooter = ({ data }: FooterProps) => {
  const currentYear = new Date().getFullYear();

  const navigationLinks = [
    { label: "Présentation", href: "#hero" },
    { label: "Compétences", href: "#skills" },
    { label: "Documents", href: "#documents" },
    { label: "Rendez-vous", href: "#contact" },
  ];

  const quickLinks = [
    { label: "Présentation vidéo", href: "#video" },
    { label: "Compétences linguistiques", href: "#languages" },
    { label: "Mes compétences", href: "#skills" },
    { label: "Prendre Rendez-vous", href: "#contact" },
  ];

  return (
    <footer className="bg-[hsl(215,25%,13%)] text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <span className="font-bold text-sm">
                  {data.initials || data.name?.split(" ").map(n => n[0]).join("") || "SLP"}
                </span>
              </div>
              <span className="font-bold text-lg">
                {data.name || "Sergent Lazare Prince"}
              </span>
            </div>
            <p className="text-white/70 text-sm mb-6">
              {data.description ||
                "Étudiant passionné transformant mes compétences en opportunités professionnelles."}
            </p>

            {/* Social links */}
            <div className="flex gap-3">
              {data.linkedinUrl && (
                <a
                  href={data.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
              {data.email && (
                <a
                  href={`mailto:${data.email}`}
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <Mail className="w-5 h-5" />
                </a>
              )}
              {data.whatsappUrl && (
                <a
                  href={data.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                </a>
              )}
              {data.location && (
                <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
              )}
            </div>
          </motion.div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="font-bold text-lg mb-4">Navigation</h3>
            <ul className="space-y-3">
              {navigationLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-white/70 hover:text-white transition-colors text-sm"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Quick links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="font-bold text-lg mb-4">Liens Rapides</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-white/70 hover:text-white transition-colors text-sm"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="font-bold text-lg mb-4">Contact</h3>
            <div className="space-y-4">
              {data.email && (
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-1">
                    E-mail
                  </p>
                  <a
                    href={`mailto:${data.email}`}
                    className="text-white/90 hover:text-white text-sm"
                  >
                    {data.email}
                  </a>
                </div>
              )}
              {data.phone && (
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-1">
                    Téléphone
                  </p>
                  <a
                    href={`tel:${data.phone}`}
                    className="text-white/90 hover:text-white text-sm"
                  >
                    {data.phone}
                  </a>
                </div>
              )}
              {data.location && (
                <div>
                  <p className="text-white/50 text-xs uppercase tracking-wider mb-1">
                    Localisation
                  </p>
                  <p className="text-white/90 text-sm">{data.location}</p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/60">
            <p>
              © {currentYear} {data.name || "Sergent Lazare Prince"}. Tous
              droits réservés.
            </p>
            <p>
              Développé par{" "}
              <a href="#" className="text-primary hover:underline">
                {data.developerCredit || "Geoff MOUELET"}
              </a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default PorteCVFooter;
