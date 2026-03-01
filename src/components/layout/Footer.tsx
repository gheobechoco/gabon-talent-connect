import { Link } from "react-router-dom";
import { Facebook, Linkedin, Twitter, Instagram, Mail, Phone, MapPin } from "lucide-react";

const Footer = () => {
  const emploiParMetier = [
    { label: "Informatique & Numérique", href: "/jobs?sector=informatique" },
    { label: "Commerce & Vente", href: "/jobs?sector=commerce" },
    { label: "Marketing & Communication", href: "/jobs?sector=marketing" },
    { label: "Gestion & Finance", href: "/jobs?sector=gestion" },
    { label: "Logistique & Transport", href: "/jobs?sector=logistique" },
    { label: "Ressources Humaines", href: "/jobs?sector=rh" },
  ];

  const emploiParNiveau = [
    { label: "Stage & Alternance", href: "/jobs?type=stage" },
    { label: "Licence (Bac+3)", href: "/jobs?level=licence" },
    { label: "Master (Bac+5)", href: "/jobs?level=master" },
    { label: "CDI & CDD", href: "/jobs?type=cdi" },
    { label: "Top 25 PorteCV", href: "/recruiter/top25" },
    { label: "CVthèque", href: "/cvtheque" },
  ];

  const ressources = [
    { label: "Qui sommes-nous ?", href: "/about" },
    { label: "FAQ", href: "/faq" },
    { label: "Contact", href: "/contact" },
    { label: "Écoles partenaires", href: "/ecoles-partenaires" },
    { label: "Devenir partenaire", href: "/devenir-partenaire" },
    { label: "Espace Recruteur", href: "/espace-recruteur" },
  ];

  const legal = [
    { label: "Conditions d'utilisation", href: "/cgu" },
    { label: "Politique de confidentialité", href: "/privacy" },
    { label: "Mentions légales", href: "/mentions-legales" },
  ];

  return (
    <footer className="bg-secondary text-secondary-foreground">
      {/* Main footer */}
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand - plus large */}
          <div className="lg:col-span-1 space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-primary-foreground flex items-center justify-center">
                <span className="text-primary font-display font-bold text-xl">P</span>
              </div>
              <div>
                <span className="font-display font-bold text-xl text-primary-foreground">Porte</span>
                <span className="font-display font-bold text-xl text-accent">CV</span>
              </div>
            </Link>
            <p className="text-sm text-secondary-foreground/80 leading-relaxed max-w-xs">
              La première plateforme gabonaise de CV académiques certifiés. Connectez talents, écoles et recruteurs.
            </p>
            <div className="flex gap-2">
              <a
                href="https://facebook.com/portecv"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com/company/portecv"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com/portecv"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com/portecv"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Emploi par métier */}
          <div>
            <h3 className="font-display font-semibold text-base mb-4 text-primary-foreground uppercase tracking-wider">
              Offres par métier
            </h3>
            <ul className="space-y-2">
              {emploiParMetier.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-secondary-foreground/80 hover:text-accent transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Par niveau */}
          <div>
            <h3 className="font-display font-semibold text-base mb-4 text-primary-foreground uppercase tracking-wider">
              Par niveau
            </h3>
            <ul className="space-y-2">
              {emploiParNiveau.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-secondary-foreground/80 hover:text-accent transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ressources */}
          <div>
            <h3 className="font-display font-semibold text-base mb-4 text-primary-foreground uppercase tracking-wider">
              Ressources
            </h3>
            <ul className="space-y-2">
              {ressources.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.href}
                    className="text-sm text-secondary-foreground/80 hover:text-accent transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display font-semibold text-base mb-4 text-primary-foreground uppercase tracking-wider">
              Contact
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-secondary-foreground/80">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>Port-Gentil, Gabon</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-secondary-foreground/80">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <a href="tel:+241077657635" className="hover:text-accent transition-colors">
                  +241 077 65 76 35
                </a>
              </li>
              <li className="flex items-center gap-3 text-sm text-secondary-foreground/80">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <a href="mailto:contact@portecv.ga" className="hover:text-accent transition-colors">
                  contact@portecv.ga
                </a>
              </li>
            </ul>
            <div className="mt-4 space-y-2">
              {legal.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="block text-xs text-secondary-foreground/60 hover:text-accent transition-colors"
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
            <p>© {new Date().getFullYear()} PorteCV. Tous droits réservés. Made à Port-Gentil, Gabon.</p>
            <div className="flex gap-4">
              <Link to="/cgu" className="hover:text-accent transition-colors">
                CGU
              </Link>
              <Link to="/privacy" className="hover:text-accent transition-colors">
                Confidentialité
              </Link>
              <Link to="/mentions-legales" className="hover:text-accent transition-colors">
                Mentions légales
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;