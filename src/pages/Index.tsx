import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTheme } from "next-themes";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SearchBar from "@/components/SearchBar";
import TalentCarousel from "@/components/landing/TalentCarousel";
import CompanyCarousel from "@/components/CompanyCarousel";
import ValueCard from "@/components/ValueCard";
import StatCard from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import heroBg from "@/assets/hero-bg.jpg";
import { useGsapScroll } from "@/hooks/useGsapScroll";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  GraduationCap,
  Building2,
  School,
  ArrowRight,
  CheckCircle2,
  Users,
  FileCheck,
  Handshake,
  QrCode,
  Sparkles,
  Star,
  Eye,
  Trophy,
  Briefcase,
} from "lucide-react";

const Index = () => {
  useGsapScroll();
  const { hasRole } = useAuth();
  const { t } = useLanguage();
  const { theme } = useTheme();
  const isRecruiter = hasRole("recruiter");

  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 500], [0, 100]);
  const y2 = useTransform(scrollY, [0, 500], [0, -100]);

  const qrCodeColor = theme === 'dark' ? '#ffffff' : '#1e293b';

  const stats = [
    {
      value: "2,547",
      label: t("stats.portecv"),
      sublabel: t("stats.portecv_sub"),
      preview: {
        thisMonth: "+127",
        lastMonth: "+98",
        trend: "up" as const,
        trendLabel: t("stats.trend.portecv"),
        sparkData: [
          { label: "Sep", value: 68 },
          { label: "Oct", value: 84 },
          { label: "Nov", value: 79 },
          { label: "Déc", value: 91 },
          { label: "Jan", value: 98 },
          { label: "Fév", value: 127 },
        ],
      },
    },
    {
      value: "152",
      label: t("stats.companies"),
      sublabel: t("stats.companies_sub"),
      preview: {
        thisMonth: "+8",
        lastMonth: "+5",
        trend: "up" as const,
        trendLabel: t("stats.trend.companies"),
        sparkData: [
          { label: "Sep", value: 3 },
          { label: "Oct", value: 4 },
          { label: "Nov", value: 6 },
          { label: "Déc", value: 5 },
          { label: "Jan", value: 5 },
          { label: "Fév", value: 8 },
        ],
      },
    },
    {
      value: "45",
      label: t("stats.schools"),
      sublabel: t("stats.schools_sub"),
      preview: {
        thisMonth: "+2",
        lastMonth: "+1",
        trend: "up" as const,
        trendLabel: t("stats.trend.schools"),
        sparkData: [
          { label: "Sep", value: 1 },
          { label: "Oct", value: 0 },
          { label: "Nov", value: 2 },
          { label: "Déc", value: 1 },
          { label: "Jan", value: 1 },
          { label: "Fév", value: 2 },
        ],
      },
    },
    {
      value: "89%",
      label: t("stats.placement"),
      sublabel: t("stats.placement_sub"),
      preview: {
        thisMonth: "91%",
        lastMonth: "87%",
        trend: "up" as const,
        trendLabel: t("stats.trend.placement"),
        sparkData: [
          { label: "Sep", value: 82 },
          { label: "Oct", value: 84 },
          { label: "Nov", value: 85 },
          { label: "Déc", value: 86 },
          { label: "Jan", value: 87 },
          { label: "Fév", value: 91 },
        ],
      },
    },
  ];

  const howItWorksSteps = [
    {
      icon: Users,
      step: "01",
      title: t("howit.step1.title"),
      description: t("howit.step1.desc"),
    },
    {
      icon: FileCheck,
      step: "02",
      title: t("howit.step2.title"),
      description: t("howit.step2.desc"),
    },
    {
      icon: CheckCircle2,
      step: "03",
      title: t("howit.step3.title"),
      description: t("howit.step3.desc"),
    },
    {
      icon: Handshake,
      step: "04",
      title: t("howit.step4.title"),
      description: t("howit.step4.desc"),
    },
  ];

  const qrFeatures = [
    t("qr.f1"),
    t("qr.f2"),
    t("qr.f3"),
    t("qr.f4"),
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      {/* Hero Section */}
      <section className="relative">
        <div className="absolute inset-0 gradient-hero" />
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 mix-blend-overlay"
          style={{ backgroundImage: `url(${heroBg})` }}
        />

        <motion.div
          className="absolute top-20 right-10 w-64 h-64 bg-accent/20 rounded-full blur-3xl"
          style={{ y: y1 }}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-10 left-10 w-48 h-48 bg-primary-foreground/10 rounded-full blur-2xl"
          style={{ y: y2 }}
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        />

        <div className="relative container mx-auto px-4 py-16 lg:py-24">
          <motion.div
            className="max-w-4xl mx-auto text-center mb-10"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 rounded-full px-4 py-2 mb-6"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-sm font-medium text-primary-foreground">
                {t("hero.badge")}
              </span>
            </motion.div>

            <motion.h1
              className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4 md:mb-6 leading-tight px-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              {t("hero.title_start")}{" "}
              <span className="text-accent">{t("hero.title_highlight")}</span>{" "}
              {t("hero.title_end")}
            </motion.h1>

            <motion.p
              className="text-base md:text-lg lg:text-xl text-primary-foreground/90 mb-6 md:mb-8 max-w-2xl mx-auto px-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              {t("hero.subtitle")}
            </motion.p>

            <motion.div
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 mb-8 md:mb-12 px-4 sm:px-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
            >
              <Link to="/student/portecv/select" className="w-full sm:w-auto">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} className="w-full">
                  <Button variant="hero" size="xl" className="gap-2 w-full sm:w-auto">
                    <GraduationCap className="w-5 h-5" />
                    {t("hero.cta_student")}
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                </motion.div>
              </Link>
              <Link to="/espace-recruteur" className="w-full sm:w-auto">
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }} className="w-full">
                  <Button variant="hero-outline" size="xl" className="gap-2 w-full sm:w-auto">
                    <Building2 className="w-5 h-5" />
                    {t("hero.cta_recruiter")}
                  </Button>
                </motion.div>
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            className="max-w-5xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.5 }}
          >
            <SearchBar variant="hero" />
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 lg:py-16 bg-muted gsap-stats-section">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {stats.map((stat, index) => (
              <div key={index} className="gsap-stat-card">
                <StatCard {...stat} index={index} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Talent Carousel */}
      <TalentCarousel />

      {/* Companies Section */}
      <section className="py-16 lg:py-20 bg-muted gsap-company-section">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
              {t("companies.title")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t("companies.subtitle")}
            </p>
          </div>

          <CompanyCarousel />

          <div className="flex justify-center mt-8">
            <Link to="/entreprises">
              <Button
                size="lg"
                className="gap-2 px-8 py-3 rounded-full bg-primary text-white font-semibold shadow-md hover:bg-primary/90 transition-all duration-300"
              >
                {t("companies.cta")}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Value Propositions */}
      <section className="py-16 lg:py-24 gsap-value-section">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-4">
              {t("values.title")}
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {t("values.subtitle")}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            <div className="gsap-value-card">
              <ValueCard
                icon={GraduationCap}
                title={t("values.student.title")}
                subtitle={t("values.student.subtitle")}
                features={[
                  t("values.student.f1"),
                  t("values.student.f2"),
                  t("values.student.f3"),
                  t("values.student.f4"),
                ]}
                ctaLabel={t("values.student.cta")}
                ctaHref="/student/portecv/select"
                variant="student"
                index={0}
              />
            </div>

            <div className="gsap-value-card">
              <ValueCard
                icon={Building2}
                title={t("values.recruiter.title")}
                subtitle={t("values.recruiter.subtitle")}
                features={[
                  t("values.recruiter.f1"),
                  t("values.recruiter.f2"),
                  t("values.recruiter.f3"),
                  t("values.recruiter.f4"),
                ]}
                ctaLabel={t("values.recruiter.cta")}
                ctaHref="/espace-recruteur"
                variant="recruiter"
                index={1}
              />
            </div>

            <div className="gsap-value-card">
              <ValueCard
                icon={School}
                title={t("values.school.title")}
                subtitle={t("values.school.subtitle")}
                features={[
                  t("values.school.f1"),
                  t("values.school.f2"),
                  t("values.school.f3"),
                  t("values.school.f4"),
                ]}
                ctaLabel={t("values.school.cta")}
                ctaHref="/devenir-partenaire"
                variant="school"
                index={2}
              />
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 lg:py-24 bg-secondary text-secondary-foreground">
        <div className="container mx-auto px-4">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display text-3xl lg:text-4xl font-bold mb-4">
              {t("howit.title")}
            </h2>
            <p className="text-secondary-foreground/80 max-w-2xl mx-auto">
              {t("howit.subtitle")}
            </p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6 lg:gap-8">
            {howItWorksSteps.map((item, index) => (
              <motion.div
                key={index}
                className="text-center group cursor-pointer"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
                whileHover={{ scale: 1.05 }}
              >
                <div className="relative inline-block mb-4">
                  <motion.div
                    className="w-16 h-16 rounded-2xl bg-secondary-foreground/10 flex items-center justify-center group-hover:bg-accent transition-colors duration-300"
                    whileHover={{ rotate: 5 }}
                  >
                    <item.icon className="w-8 h-8 text-secondary-foreground group-hover:text-accent-foreground transition-colors" />
                  </motion.div>
                  <motion.span
                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-accent text-accent-foreground text-sm font-bold flex items-center justify-center"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      delay: 0.3 + index * 0.15,
                      type: "spring",
                      stiffness: 500,
                    }}
                  >
                    {item.step}
                  </motion.span>
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-secondary-foreground/70">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* QR Code Feature */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="inline-block bg-accent/10 text-accent-foreground text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                {t("qr.badge")}
              </span>
              <h2 className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-6">
                {t("qr.title")}
              </h2>
              <p className="text-muted-foreground mb-6">
                {t("qr.desc")}
              </p>
              <ul className="space-y-3 mb-8">
                {qrFeatures.map((item, index) => (
                  <li key={index} className="flex items-center gap-3 text-foreground">
                    <CheckCircle2 className="w-5 h-5 text-success flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link to="/student/portecv/select">
                <Button size="lg" className="gap-2">
                  <QrCode className="w-5 h-5" />
                  {t("qr.cta")}
                </Button>
              </Link>
            </div>

            <div className="relative">
              <div className="aspect-square max-w-md mx-auto bg-gradient-to-br from-primary/5 to-accent/5 rounded-3xl p-8 flex items-center justify-center">
                <div className="w-72 bg-card rounded-2xl shadow-lg flex flex-col items-center justify-center p-6 border border-border">
                  <QRCodeSVG
                    value={`${window.location.origin}/portecv/geoff-mouelet`}
                    size={160}
                    bgColor="transparent"
                    fgColor={qrCodeColor}
                    level="H"
                    includeMargin={false}
                    className="mb-4"
                  />
                  <p className="text-sm font-semibold text-foreground">Geoff El-Roy MOUELET</p>
                  <p className="text-xs text-muted-foreground">Master en Informatique</p>
                  <p className="text-[10px] text-primary mt-1 font-mono truncate max-w-full">
                    portecv/geoff-mouelet
                  </p>
                </div>
              </div>
              <div className="absolute top-4 right-4 bg-success text-primary-foreground text-xs font-semibold px-3 py-1.5 rounded-full animate-float">
                {t("qr.certified")}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-24 gradient-hero gsap-cta">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl lg:text-4xl font-bold text-primary-foreground mb-6">
            {isRecruiter ? t("cta.recruiter.title") : t("cta.student.title")}
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            {isRecruiter ? t("cta.recruiter.desc") : t("cta.student.desc")}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isRecruiter ? (
              <Link to="/recruiter/post-job">
                <Button variant="hero" size="xl" className="gap-2">
                  <Briefcase className="w-5 h-5" />
                  {t("cta.recruiter.button")}
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            ) : (
              <Link to="/student/portecv/select">
                <Button variant="hero" size="xl" className="gap-2">
                  {t("cta.student.button")}
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            )}
            <Link to="/about">
              <Button variant="hero-outline" size="xl">{t("cta.learnmore")}</Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;