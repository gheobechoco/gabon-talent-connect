import { Link } from "react-router-dom";
import { Facebook, Linkedin, Twitter, Instagram, Mail, Phone, MapPin } from "lucide-react";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { openCookieSettings } from "@/components/legal/CookieBanner";

const Footer = () => {
  const { t } = useLanguage();
  const tx = useTx();

  const emploiParMetier = [
    { label: t("footer.sector.it"), href: "/jobs?sector=informatique" },
    { label: t("footer.sector.sales"), href: "/jobs?sector=commerce" },
    { label: t("footer.sector.marketing"), href: "/jobs?sector=marketing" },
    { label: t("footer.sector.finance"), href: "/jobs?sector=gestion" },
    { label: t("footer.sector.logistics"), href: "/jobs?sector=logistique" },
    { label: t("footer.sector.hr"), href: "/jobs?sector=rh" },
  ];

  const emploiParNiveau = [
    { label: t("footer.level.internship"), href: "/jobs?type=stage" },
    { label: t("footer.level.licence"), href: "/jobs?level=licence" },
    { label: t("footer.level.master"), href: "/jobs?level=master" },
    { label: t("footer.level.permanent"), href: "/jobs?type=cdi" },
    { label: t("footer.level.top25"), href: "/recruiter/top25" },
    { label: t("footer.level.cvtheque"), href: "/cvtheque" },
  ];

  const ressources = [
    { label: tx("Fonctionnalités", "Features"), href: "/fonctionnalites" },
    { label: tx("Tarifs", "Pricing"), href: "/tarifs" },
    { label: tx("Baromètre de l'emploi", "Job market barometer"), href: "/barometre" },
    { label: tx("Centre d'aide", "Help centre"), href: "/aide" },
    { label: t("footer.res.about"), href: "/about" },
    { label: t("footer.res.faq"), href: "/faq" },
    { label: t("footer.res.contact"), href: "/contact" },
    { label: t("footer.res.schools"), href: "/ecoles-partenaires" },
    { label: t("footer.res.partner"), href: "/devenir-partenaire" },
    { label: t("footer.res.recruiter"), href: "/espace-recruteur" },
  ];

  const legal = [
    { label: t("footer.legal.terms"), href: "/cgu" },
    { label: t("footer.legal.privacy"), href: "/privacy" },
    { label: t("footer.legal.mentions"), href: "/mentions-legales" },
  ];

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand */}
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
              {t("footer.brand_desc")}
            </p>
            <div className="flex gap-2">
              <a href="https://facebook.com/portecv" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors" aria-label="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="https://linkedin.com/company/portecv" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="https://twitter.com/portecv" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="https://instagram.com/portecv" target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-secondary-foreground/10 flex items-center justify-center hover:bg-accent hover:text-accent-foreground transition-colors" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Emploi par métier */}
          <div>
            <h3 className="font-display font-semibold text-base mb-4 text-primary-foreground uppercase tracking-wider">
              {t("footer.jobs_by_sector")}
            </h3>
            <ul className="space-y-2">
              {emploiParMetier.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="text-sm text-secondary-foreground/80 hover:text-accent transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Par niveau */}
          <div>
            <h3 className="font-display font-semibold text-base mb-4 text-primary-foreground uppercase tracking-wider">
              {t("footer.jobs_by_level")}
            </h3>
            <ul className="space-y-2">
              {emploiParNiveau.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="text-sm text-secondary-foreground/80 hover:text-accent transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ressources */}
          <div>
            <h3 className="font-display font-semibold text-base mb-4 text-primary-foreground uppercase tracking-wider">
              {t("footer.resources")}
            </h3>
            <ul className="space-y-2">
              {ressources.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="text-sm text-secondary-foreground/80 hover:text-accent transition-colors">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display font-semibold text-base mb-4 text-primary-foreground uppercase tracking-wider">
              {t("common.contact")}
            </h3>
            <ul className="space-y-3">
              <li className="flex items-start gap-3 text-sm text-secondary-foreground/80">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>Port-Gentil, Gabon</span>
              </li>
              <li className="flex items-center gap-3 text-sm text-secondary-foreground/80">
                <Phone className="w-4 h-4 flex-shrink-0" />
                <a href="tel:+241077657635" className="hover:text-accent transition-colors">+241 077 65 76 35</a>
              </li>
              <li className="flex items-center gap-3 text-sm text-secondary-foreground/80">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <a href="mailto:contact@portecv.ga" className="hover:text-accent transition-colors">contact@portecv.ga</a>
              </li>
            </ul>
            <div className="mt-4 space-y-2">
              {legal.map((link) => (
                <Link key={link.href} to={link.href} className="block text-xs text-secondary-foreground/60 hover:text-accent transition-colors">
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
            <p>{t("footer.copyright").replace("{year}", new Date().getFullYear().toString())}</p>
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
              <Link to="/cgu" className="hover:text-accent transition-colors">{t("footer.terms")}</Link>
              <Link to="/privacy" className="hover:text-accent transition-colors">{t("footer.privacy")}</Link>
              <Link to="/mentions-legales" className="hover:text-accent transition-colors">{t("footer.legal")}</Link>
              <Link to="/statut" className="hover:text-accent transition-colors">{tx("Statut des services", "Service status")}</Link>
              <button type="button" onClick={openCookieSettings} className="hover:text-accent transition-colors">{tx("Gérer les cookies", "Manage cookies")}</button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;