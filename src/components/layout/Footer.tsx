import { Link } from "react-router-dom";
import { Facebook, Linkedin, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  const emploiParMetier = [
    "Informatique, nouvelles technologies",
    "Commercial, vente",
    "Gestion, comptabilité, finance",
    "Management, direction générale",
    "Marketing, communication",
    "Métiers de la santé",
  ];

  const emploiParRegion = [
    "Libreville",
    "Port-Gentil",
    "Franceville",
    "Oyem",
    "Moanda",
    "Lambaréné",
  ];

  const liens = [
    { label: "Qui sommes-nous ?", href: "/about" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
    { label: "Conditions d'utilisation", href: "/cgu" },
    { label: "Politique de confidentialité", href: "/privacy" },
  ];

  return (
    <footer className="bg-secondary text-secondary-foreground">
      {/* Main footer */}
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-primary-foreground flex items-center justify-center">
                <span className="text-primary font-display font-bold text-xl">P</span>
              </div>
              <div>
                <span className="font-display font-bold text-xl text-primary-foreground">Porte</span>
                <span className="font-display font-bold text-xl text-accent">CV</span>
              </div>
            </Link>
            <p className="text-sm text-secondary-foreground/80 leading-relaxed">
              Le CV académique certifié qui connecte les talents gabonais à leur premier emploi.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Emploi par métier */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4 text-primary-foreground">
              Emploi par métier
            </h3>
            <ul className="space-y-2">
              {emploiParMetier.map((item) => (
                <li key={item}>
                  <Link
                    to="#"
                    className="text-sm text-secondary-foreground/80 hover:text-accent transition-colors"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Emploi par région */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4 text-primary-foreground">
              Emploi par région
            </h3>
            <ul className="space-y-2">
              {emploiParRegion.map((item) => (
                <li key={item}>
                  <Link
                    to="#"
                    className="text-sm text-secondary-foreground/80 hover:text-accent transition-colors"
                  >
                    {item} Gabon
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display font-semibold text-lg mb-4 text-primary-foreground">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-secondary-foreground/80">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>Libreville, Gabon</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-secondary-foreground/80">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <span>+241 XX XX XX XX</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-secondary-foreground/80">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <span>contact@portecv.ga</span>
              </li>
            </ul>
            <div className="mt-6 space-y-2">
              {liens.slice(0, 3).map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="block text-sm text-secondary-foreground/80 hover:text-accent transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-secondary-foreground/10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-secondary-foreground/60">
            <p>© 2025 PorteCV-Portail. Tous droits réservés.</p>
            <div className="flex gap-4">
              <Link to="/cgu" className="hover:text-accent transition-colors">
                CGU
              </Link>
              <Link to="/privacy" className="hover:text-accent transition-colors">
                Confidentialité
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
