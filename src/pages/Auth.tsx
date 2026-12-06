import { useState, useEffect } from "react";
import { LogoMark, Wordmark } from "@/components/brand/LogoMark";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage, useTx } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { useConfetti } from "@/hooks/useConfetti";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import ScrollVelocity from "@/components/ui/ScrollVelocity";
import AvatarPicker3D from "@/components/auth/AvatarPicker3D";
import { supabase } from "@/integrations/supabase/client";
import { User, Building2, GraduationCap, Mail, Lock, UserPlus, LogIn, Camera, ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { z } from "zod";


type RoleType = "student" | "recruiter" | "school";

const OrDivider = () => {
  const tx = useTx();
  return (
  <div className="flex items-center gap-3 text-xs text-primary-foreground/50">
    <span className="h-px flex-1 bg-white/15" />{tx("ou", "or")}<span className="h-px flex-1 bg-white/15" />
  </div>
  );
};

const GoogleButton = ({ onClick, label }: { onClick: () => void; label?: string }) => {
  const tx = useTx();
  return (
  <button
    type="button"
    onClick={onClick}
    className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-white text-sm font-semibold text-slate-800 shadow transition hover:bg-slate-100"
  >
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
    {label ?? tx("Continuer avec Google", "Continue with Google")}
  </button>
  );
};

interface SchoolOption {
  id: string;
  name: string;
  city: string | null;
  logo_url: string | null;
}

const Auth = () => {
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("mode") === "signup" ? "signup" : "login";
  const defaultRole = (searchParams.get("role") as RoleType) || "student";

  const [activeTab, setActiveTab] = useState(defaultTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedRole, setSelectedRole] = useState<RoleType>(defaultRole);
  const [avatarUrl, setAvatarUrl] = useState<string>("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  
  // AJOUT: États pour afficher/masquer les mots de passe
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // School selection step
  const [showSchoolSelection, setShowSchoolSelection] = useState(false);
  const [schools, setSchools] = useState<SchoolOption[]>([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState<string>("");
  const [schoolSearchQuery, setSchoolSearchQuery] = useState("");
  const [isLoadingSchools, setIsLoadingSchools] = useState(false);
  const [isLinkingSchool, setIsLinkingSchool] = useState(false);

  const { signIn, signUp, user, primaryRole, isLoading: authLoading } = useAuth();
  const { t } = useLanguage();
  const tx = useTx();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { fireSuccess } = useConfetti();

  useEffect(() => {
    if (user && !authLoading && primaryRole) {
      // If school role and we need to show school selection, don't redirect
      if (showSchoolSelection) return;

      // 1) retour vers la page demandée (?redirect=/tarifs…) ; 2) nouveau compte → onboarding ; 3) tableau de bord
      const redirect = searchParams.get("redirect");
      const afterSignup = sessionStorage.getItem("portecv_after_auth");
      sessionStorage.removeItem("portecv_after_auth");
      const route =
        redirect && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect
        : afterSignup ? afterSignup
        : primaryRole === "recruiter" ? "/recruiter/dashboard"
        : primaryRole === "school" ? "/espace-ecole"
        : "/student/dashboard";
      navigate(route, { replace: true });
    }
  }, [user, primaryRole, authLoading, navigate, showSchoolSelection, searchParams]);

  const handleGoogle = async () => {
    const redirect = searchParams.get("redirect");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ""}` },
    });
    if (error) {
      toast({
        title: tx("Connexion Google indisponible", "Google sign-in unavailable"),
        description: tx("Utilisez votre e-mail et votre mot de passe, ou réessayez plus tard.", "Use your email and password, or try again later."),
        variant: "destructive",
      });
    }
  };

  const fetchSchools = async () => {
    setIsLoadingSchools(true);
    try {
      const { data } = await supabase
        .from("schools")
        .select("id, name, city, logo_url")
        .order("name");
      setSchools(data || []);
    } catch (error) {
      console.error("Error fetching schools:", error);
    } finally {
      setIsLoadingSchools(false);
    }
  };

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
    const emailSchema = z.string().email(tx("Email invalide", "Invalid email"));
    const passwordSchema = z.string().min(6, tx("Le mot de passe doit contenir au moins 6 caractères", "Password must be at least 6 characters long"));
    try { emailSchema.parse(email); } catch (e) {
      if (e instanceof z.ZodError) newErrors.email = e.errors[0].message;
    }
    try { passwordSchema.parse(password); } catch (e) {
      if (e instanceof z.ZodError) newErrors.password = e.errors[0].message;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    const { error } = await signIn(email, password);
    setIsLoading(false);
    if (error) {
      toast({
        title: tx("Erreur de connexion", "Sign-in error"),
        description: error.message === "Invalid login credentials"
          ? tx("Email ou mot de passe incorrect", "Incorrect email or password")
          : error.message,
        variant: "destructive",
      });
    } else {
      fireSuccess();
      toast({ title: tx("🎉 Connexion réussie", "🎉 Signed in successfully"), description: tx("Bienvenue sur PorteCV !", "Welcome to PorteCV!") });
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!avatarUrl && !avatarFile) {
      toast({
        title: t("auth.avatar.required"),
        description: t("auth.avatar.required.desc"),
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    const { error } = await signUp(email, password, {
      first_name: firstName,
      last_name: lastName,
      role: selectedRole,
      avatar_url: avatarUrl,
      avatar_file: avatarFile,
    });
    setIsLoading(false);
    if (error) {
      toast({
        title: tx("Erreur d'inscription", "Sign-up error"),
        description: error.message === "User already registered"
          ? tx("Un compte existe déjà avec cet email", "An account already exists with this email")
          : error.message,
        variant: "destructive",
      });
    } else {
      fireSuccess();
      sessionStorage.setItem("portecv_after_auth", "/bienvenue");

      if (selectedRole === "school") {
        // Show school selection step
        toast({ title: tx("🎉 Compte créé !", "🎉 Account created!"), description: tx("Sélectionnez maintenant votre établissement.", "Now select your institution.") });
        fetchSchools();
        setShowSchoolSelection(true);
      } else {
        toast({
          title: tx("🎉 Inscription réussie !", "🎉 Sign-up successful!"),
          description: selectedRole === "student"
            ? tx("Créez maintenant votre PorteCV Premium !", "Now create your PorteCV Premium!")
            : tx("Publiez votre première offre d'emploi !", "Post your first job offer!"),
        });
      }
    }
  };

  const handleLinkSchool = async () => {
    if (!selectedSchoolId || !user) return;
    setIsLinkingSchool(true);
    try {
      const { error } = await supabase.from("school_admins").insert({
        user_id: user.id,
        school_id: selectedSchoolId,
        position: "Administrateur",
      });

      if (error) throw error;

      fireSuccess();
      toast({ title: tx("✅ École associée", "✅ School linked"), description: tx("Vous êtes maintenant administrateur de cet établissement.", "You are now an administrator of this institution.") });
      setShowSchoolSelection(false);
      sessionStorage.removeItem("portecv_after_auth");
      navigate("/bienvenue", { replace: true });
    } catch (error) {
      console.error("Error linking school:", error);
      toast({ title: tx("Erreur", "Error"), description: tx("Impossible d'associer l'école", "Unable to link the school"), variant: "destructive" });
    } finally {
      setIsLinkingSchool(false);
    }
  };

  const filteredSchools = schools.filter(s =>
    s.name.toLowerCase().includes(schoolSearchQuery.toLowerCase()) ||
    (s.city || "").toLowerCase().includes(schoolSearchQuery.toLowerCase())
  );

  const roleOptions = [
    { value: "student", label: t("auth.role.student"), description: t("auth.role.student.desc"), icon: User },
    { value: "recruiter", label: t("auth.role.recruiter"), description: t("auth.role.recruiter.desc"), icon: Building2 },
    { value: "school", label: t("auth.role.school"), description: t("auth.role.school.desc"), icon: GraduationCap },
  ];

  // ── School Selection Step ──
  if (showSchoolSelection) {
    return (
      <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-br from-[hsl(220,60%,30%)] via-[hsl(220,50%,40%)] to-[hsl(200,60%,25%)]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[hsl(var(--info)/0.3)] rounded-full blur-[120px] animate-pulse" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-primary/40 rounded-full blur-[100px]" />
        </div>

        <header className="relative z-20 flex items-center justify-between px-4 md:px-8 py-4">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20">
              <GraduationCap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-xl text-primary-foreground">PorteCV</span>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center py-6 px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-lg"
          >
            <Card className="relative backdrop-blur-2xl bg-white/10 dark:bg-white/5 border border-white/20 shadow-2xl rounded-3xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-white/5 to-transparent pointer-events-none rounded-3xl" />

              <CardHeader className="text-center relative">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring" }}
                  className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md mx-auto mb-4 flex items-center justify-center shadow-lg border border-white/30"
                >
                  <GraduationCap className="w-8 h-8 text-primary-foreground" />
                </motion.div>
                <CardTitle className="text-2xl font-display text-primary-foreground">
                  {tx("Sélectionnez votre école", "Select your school")}
                </CardTitle>
                <CardDescription className="text-primary-foreground/60">
                  {tx("Associez votre compte à l'établissement que vous administrez", "Link your account to the institution you manage")}
'établissement que vous administrez
                </CardDescription>
              </CardHeader>

              <CardContent className="relative space-y-4">
                {/* Search */}
                <div className="relative">
                  <Input
                    placeholder={tx("Rechercher une école...", "Search for a school...")}
                    value={schoolSearchQuery}
                    onChange={(e) => setSchoolSearchQuery(e.target.value)}
                    className="bg-white/10 border-white/20 text-primary-foreground placeholder:text-primary-foreground/30 rounded-xl"
                  />
                </div>

                {/* School list */}
                <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                  {isLoadingSchools ? (
                    <div className="text-center py-8 text-primary-foreground/50">{tx("Chargement des écoles...", "Loading schools...")}</div>
                  ) : filteredSchools.length === 0 ? (
                    <div className="text-center py-8 text-primary-foreground/50">{tx("Aucune école trouvée", "No school found")}</div>
                  ) : (
                    filteredSchools.map((school) => (
                      <motion.button
                        key={school.id}
                        type="button"
                        onClick={() => setSelectedSchoolId(school.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                          selectedSchoolId === school.id
                            ? "border-white/40 bg-white/15 shadow-sm"
                            : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                        }`}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {school.logo_url ? (
                            <img src={school.logo_url} alt={school.name} className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <GraduationCap className="w-5 h-5 text-primary-foreground/60" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm text-primary-foreground truncate">{school.name}</p>
                          {school.city && <p className="text-xs text-primary-foreground/50">{school.city}</p>}
                        </div>
                        {selectedSchoolId === school.id && (
                          <div className="w-6 h-6 rounded-full bg-white/25 flex items-center justify-center">
                            <Check className="w-4 h-4 text-primary-foreground" />
                          </div>
                        )}
                      </motion.button>
                    ))
                  )}
                </div>

                <Button
                  onClick={handleLinkSchool}
                  disabled={!selectedSchoolId || isLinkingSchool}
                  className="w-full bg-white/20 hover:bg-white/30 text-primary-foreground border border-white/20 backdrop-blur-sm"
                >
                  {isLinkingSchool ? tx("Association en cours...", "Linking...") : tx("Accéder à l'espace école", "Go to school space")}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </main>
      </div>
    );
  }

  // ── Main Auth Form ──
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-gradient-to-br from-[hsl(220,60%,30%)] via-[hsl(220,50%,40%)] to-[hsl(200,60%,25%)]">
      {/* Animated gradient blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-[hsl(var(--info)/0.3)] rounded-full blur-[120px] animate-pulse" />
        <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-primary/40 rounded-full blur-[100px]" />
        <div className="absolute top-1/3 right-1/4 w-[300px] h-[300px] bg-[hsl(var(--accent)/0.15)] rounded-full blur-[80px]" />
      </div>

      {/* ScrollVelocity background text */}
      <div className="absolute inset-0 flex flex-col justify-center gap-6 pointer-events-none opacity-[0.06] overflow-hidden">
        <ScrollVelocity texts={["PorteCV", "•"]} velocity={60} className="text-7xl md:text-9xl font-display font-bold text-primary-foreground" />
        <ScrollVelocity texts={["PorteCV", "•"]} velocity={-40} className="text-5xl md:text-7xl font-display font-bold text-primary-foreground" />
        <ScrollVelocity texts={["PorteCV", "•"]} velocity={50} className="text-6xl md:text-8xl font-display font-bold text-primary-foreground" />
      </div>

      {/* Top bar */}
      <header className="relative z-20 flex items-center justify-between px-4 md:px-8 py-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/20 group-hover:bg-white/25 transition-all">
            <ArrowLeft className="w-5 h-5 text-primary-foreground" />
          </div>
          <div className="hidden sm:flex items-center">
            <span className="font-display font-bold text-xl text-primary-foreground">Porte</span>
            <span className="font-display font-bold text-xl text-[hsl(var(--accent))]">CV</span>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <LanguageToggle />
        </div>
      </header>

      {/* Main form area */}
      <main className="flex-1 flex items-center justify-center py-6 px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <Card className="relative backdrop-blur-2xl bg-white/10 dark:bg-white/5 border border-white/20 shadow-2xl shadow-black/20 overflow-hidden rounded-3xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-white/5 to-transparent pointer-events-none rounded-3xl" />

            <CardHeader className="text-center pb-2 relative">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md mx-auto mb-4 flex items-center justify-center shadow-lg border border-white/30"
              >
                <LogoMark tone="onBlue" className="h-10" />
              </motion.div>
              <CardTitle className="text-2xl font-display text-primary-foreground">
                {activeTab === "login" ? t("auth.login.title") : t("auth.signup.title")}
              </CardTitle>
              <CardDescription className="text-primary-foreground/60">
                {activeTab === "login" ? t("auth.login.subtitle") : t("auth.signup.subtitle")}
              </CardDescription>
            </CardHeader>

            <CardContent className="relative">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6 bg-white/10 backdrop-blur-sm border border-white/10 rounded-xl">
                  <TabsTrigger value="login" className="gap-2 text-primary-foreground/70 data-[state=active]:bg-white/20 data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm rounded-lg">
                    <LogIn className="w-4 h-4" />{t("auth.login")}
                  </TabsTrigger>
                  <TabsTrigger value="signup" className="gap-2 text-primary-foreground/70 data-[state=active]:bg-white/20 data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm rounded-lg">
                    <UserPlus className="w-4 h-4" />{t("auth.signup.tab")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email" className="text-primary-foreground/80">{t("auth.email")}</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-foreground/40" />
                        <Input 
                          id="login-email" 
                          type="email" 
                          placeholder={t("auth.email.placeholder")} 
                          value={email} 
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 bg-white/10 backdrop-blur-sm border-white/20 text-primary-foreground placeholder:text-primary-foreground/30 focus:border-white/40 focus:bg-white/15 transition-all rounded-xl" 
                        />
                      </div>
                      {errors.email && <p className="text-sm text-red-300">{errors.email}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password" className="text-primary-foreground/80">{t("auth.password")}</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-foreground/40" />
                        <Input 
                          id="login-password" 
                          type={showLoginPassword ? "text" : "password"} // AJOUT: type dynamique
                          placeholder={t("auth.password.placeholder")} 
                          value={password} 
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10 pr-10 bg-white/10 backdrop-blur-sm border-white/20 text-primary-foreground placeholder:text-primary-foreground/30 focus:border-white/40 focus:bg-white/15 transition-all rounded-xl" 
                        />
                        {/* AJOUT: Bouton pour afficher/masquer le mot de passe */}
                        <button
                          type="button"
                          aria-label={showLoginPassword ? tx("Masquer le mot de passe", "Hide password") : tx("Afficher le mot de passe", "Show password")}
                          onClick={() => setShowLoginPassword(!showLoginPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-foreground/40 hover:text-primary-foreground/60 transition-colors"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      {errors.password && <p className="text-sm text-red-300">{errors.password}</p>}
                      <div className="text-right">
                        <Link to="/mot-de-passe-oublie" className="text-xs text-primary-foreground/70 underline-offset-4 hover:text-primary-foreground hover:underline">
                          {tx("Mot de passe oublié ?", "Forgot password?")}
                        </Link>
                      </div>
                    </div>
                    <Button type="submit" className="w-full bg-white/20 hover:bg-white/30 text-primary-foreground border border-white/20 backdrop-blur-sm" disabled={isLoading}>
                      {isLoading ? t("auth.login.loading") : t("auth.login.button")}
                    </Button>
                    <OrDivider />
                    <GoogleButton onClick={handleGoogle} />
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={handleSignup} className="space-y-4">
                    {/* Avatar Picker */}
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                      className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="p-2 rounded-lg bg-white/15"><Camera className="w-4 h-4 text-primary-foreground" /></div>
                        <div>
                          <h3 className="text-sm font-semibold text-primary-foreground">{t("auth.avatar.title")}</h3>
                          <p className="text-xs text-primary-foreground/50">{t("auth.avatar.subtitle")}</p>
                        </div>
                      </div>
                      <AvatarPicker3D onAvatarSelect={setAvatarUrl} onFileSelect={setAvatarFile} />
                    </motion.div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-primary-foreground/80">{t("auth.firstname")}</Label>
                        <Input 
                          id="firstName" 
                          placeholder={tx("Jean", "John")} 
                          value={firstName} 
                          onChange={(e) => setFirstName(e.target.value)}
                          className="bg-white/10 backdrop-blur-sm border-white/20 text-primary-foreground placeholder:text-primary-foreground/30 focus:border-white/40 focus:bg-white/15 transition-all rounded-xl" 
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-primary-foreground/80">{t("auth.lastname")}</Label>
                        <Input 
                          id="lastName" 
                          placeholder={tx("Dupont", "Smith")} 
                          value={lastName} 
                          onChange={(e) => setLastName(e.target.value)}
                          className="bg-white/10 backdrop-blur-sm border-white/20 text-primary-foreground placeholder:text-primary-foreground/30 focus:border-white/40 focus:bg-white/15 transition-all rounded-xl" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email" className="text-primary-foreground/80">{tx("Email", "Email")}</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-foreground/40" />
                        <Input 
                          id="signup-email" 
                          type="email" 
                          placeholder={tx("votre@email.com", "your@email.com")} 
                          value={email} 
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10 bg-white/10 backdrop-blur-sm border-white/20 text-primary-foreground placeholder:text-primary-foreground/30 focus:border-white/40 focus:bg-white/15 transition-all rounded-xl" 
                        />
                      </div>
                      {errors.email && <p className="text-sm text-red-300">{errors.email}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password" className="text-primary-foreground/80">{tx("Mot de passe", "Password")}</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-foreground/40" />
                        <Input 
                          id="signup-password" 
                          type={showSignupPassword ? "text" : "password"} // AJOUT: type dynamique
                          placeholder="••••••••" 
                          value={password} 
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10 pr-10 bg-white/10 backdrop-blur-sm border-white/20 text-primary-foreground placeholder:text-primary-foreground/30 focus:border-white/40 focus:bg-white/15 transition-all rounded-xl" 
                        />
                        {/* AJOUT: Bouton pour afficher/masquer le mot de passe */}
                        <button
                          type="button"
                          aria-label={showSignupPassword ? tx("Masquer le mot de passe", "Hide password") : tx("Afficher le mot de passe", "Show password")}
                          onClick={() => setShowSignupPassword(!showSignupPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-foreground/40 hover:text-primary-foreground/60 transition-colors"
                        >
                          {showSignupPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      {errors.password && <p className="text-sm text-red-300">{errors.password}</p>}
                    </div>

                    <div className="space-y-3">
                      <Label className="text-primary-foreground/80">{t("auth.role.label")}</Label>
                      <RadioGroup value={selectedRole} onValueChange={(value) => setSelectedRole(value as RoleType)} className="grid grid-cols-1 gap-2">
                        {roleOptions.map((option) => (
                          <label key={option.value}
                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all backdrop-blur-sm ${
                              selectedRole === option.value
                                ? "border-white/40 bg-white/15 shadow-sm"
                                : "border-white/10 bg-white/5 hover:border-white/25 hover:bg-white/10"
                            }`}>
                            <RadioGroupItem value={option.value} className="sr-only" />
                            <div className={`p-2 rounded-lg transition-all ${
                              selectedRole === option.value
                                ? "bg-white/25 text-primary-foreground shadow-sm"
                                : "bg-white/10 text-primary-foreground/60"
                            }`}>
                              <option.icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-sm text-primary-foreground">{option.label}</p>
                              <p className="text-xs text-primary-foreground/50">{option.description}</p>
                            </div>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                    <Button type="submit" className="w-full bg-white/20 hover:bg-white/30 text-primary-foreground border border-white/20 backdrop-blur-sm" disabled={isLoading}>
                      {isLoading ? t("auth.signup.loading") : t("auth.signup.button")}
                    </Button>
                    {selectedRole === "student" && (
                      <>
                        <OrDivider />
                        <GoogleButton onClick={() => { sessionStorage.setItem("portecv_after_auth", "/bienvenue"); sessionStorage.setItem("portecv_oauth_role", selectedRole); handleGoogle(); }} label={tx("S'inscrire avec Google", "Sign up with Google")} />
                      </>
                    )}
                    <p className="text-center text-xs text-primary-foreground/60">
                      {tx("En créant un compte, vous acceptez les", "By creating an account, you agree to the")} <Link to="/cgu" className="underline">{tx("CGU", "Terms of Use")}</Link> {tx("et la", "and the")} <Link to="/privacy" className="underline">{tx("politique de confidentialité", "Privacy Policy")}</Link>.
                    </p>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      </main>

      <footer className="relative z-10 text-center py-4">
        <p className="text-primary-foreground/30 text-xs">{t("auth.footer")}</p>
      </footer>
    </div>
  );
};

export default Auth;