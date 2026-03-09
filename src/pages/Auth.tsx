import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useConfetti } from "@/hooks/useConfetti";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AvatarPicker3D from "@/components/auth/AvatarPicker3D";
import { User, Building2, GraduationCap, Mail, Lock, UserPlus, LogIn, Camera } from "lucide-react";
import { z } from "zod";

const emailSchema = z.string().email("Email invalide");
const passwordSchema = z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères");

type RoleType = "student" | "recruiter" | "school";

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

  const { signIn, signUp, user, primaryRole, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { fireSuccess } = useConfetti();

  // Redirection basée sur le rôle
  useEffect(() => {
    if (user && !authLoading && primaryRole) {
      const route =
        primaryRole === "recruiter" ? "/recruiter/dashboard"
        : primaryRole === "school" ? "/school/dashboard"
        : "/student/dashboard";
      navigate(route, { replace: true });
    }
  }, [user, primaryRole, authLoading, navigate]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};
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
        title: "Erreur de connexion",
        description: error.message === "Invalid login credentials"
          ? "Email ou mot de passe incorrect"
          : error.message,
        variant: "destructive",
      });
    } else {
      fireSuccess();
      toast({ title: "🎉 Connexion réussie", description: "Bienvenue sur PorteCV !" });
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    if (!avatarUrl && !avatarFile) {
      toast({
        title: "Avatar requis",
        description: "Veuillez choisir un avatar ou importer une photo",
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
        title: "Erreur d'inscription",
        description: error.message === "User already registered"
          ? "Un compte existe déjà avec cet email"
          : error.message,
        variant: "destructive",
      });
    } else {
      fireSuccess();
      toast({ 
        title: "🎉 Inscription réussie !", 
        description: selectedRole === "student" 
          ? "Créez maintenant votre PorteCV Premium !"
          : selectedRole === "recruiter"
          ? "Publiez votre première offre d'emploi !"
          : "Ajoutez vos étudiants et certifiez-les !"
      });
    }
  };

  const roleOptions = [
    { value: "student", label: "Étudiant", description: "Créez votre PorteCV et trouvez un emploi", icon: User },
    { value: "recruiter", label: "Recruteur", description: "Publiez des annonces et trouvez des talents", icon: Building2 },
    { value: "school", label: "École", description: "Gérez et certifiez vos étudiants", icon: GraduationCap },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/20 via-accent/10 to-secondary/20 flex flex-col relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-accent/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-primary/10 to-accent/10 rounded-full blur-3xl" />
      </div>

      <Header />
      
      <main className="flex-1 flex items-center justify-center py-12 px-4 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20, scale: 0.95 }} 
          animate={{ opacity: 1, y: 0, scale: 1 }} 
          transition={{ duration: 0.5, ease: "easeOut" }} 
          className="w-full max-w-md"
        >
          {/* Glassmorphism Card */}
          <Card className="relative backdrop-blur-xl bg-background/70 border border-white/20 shadow-2xl shadow-primary/10 overflow-hidden">
            {/* Inner glow effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />
            
            <CardHeader className="text-center pb-2 relative">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-primary/80 mx-auto mb-4 flex items-center justify-center shadow-lg shadow-primary/30"
              >
                <span className="text-primary-foreground font-display font-bold text-3xl">P</span>
              </motion.div>
              <CardTitle className="text-2xl font-display text-foreground">
                {activeTab === "login" ? "Connexion" : "Créer un compte"}
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                {activeTab === "login" ? "Accédez à votre espace PorteCV" : "Rejoignez la communauté PorteCV"}
              </CardDescription>
            </CardHeader>

            <CardContent className="relative">
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6 bg-muted/50 backdrop-blur-sm">
                  <TabsTrigger value="login" className="gap-2 data-[state=active]:bg-background/80 data-[state=active]:shadow-sm">
                    <LogIn className="w-4 h-4" />Connexion
                  </TabsTrigger>
                  <TabsTrigger value="signup" className="gap-2 data-[state=active]:bg-background/80 data-[state=active]:shadow-sm">
                    <UserPlus className="w-4 h-4" />Inscription
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email" className="text-foreground">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          id="login-email" 
                          type="email" 
                          placeholder="votre@email.com" 
                          value={email} 
                          onChange={(e) => setEmail(e.target.value)} 
                          className="pl-10 bg-background/50 backdrop-blur-sm border-white/20 focus:border-primary/50 focus:bg-background/70 transition-all" 
                        />
                      </div>
                      {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password" className="text-foreground">Mot de passe</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          id="login-password" 
                          type="password" 
                          placeholder="••••••••" 
                          value={password} 
                          onChange={(e) => setPassword(e.target.value)} 
                          className="pl-10 bg-background/50 backdrop-blur-sm border-white/20 focus:border-primary/50 focus:bg-background/70 transition-all" 
                        />
                      </div>
                      {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                    </div>
                    <Button type="submit" className="w-full shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all" disabled={isLoading}>
                      {isLoading ? "Connexion..." : "Se connecter"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={handleSignup} className="space-y-4">
                    {/* Avatar Picker Section - Prominent placement */}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                      className="p-4 rounded-xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/10"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Camera className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-foreground">Photo de profil</h3>
                          <p className="text-xs text-muted-foreground">Visible sur votre dashboard</p>
                        </div>
                      </div>
                      <AvatarPicker3D
                        onAvatarSelect={setAvatarUrl}
                        onFileSelect={setAvatarFile}
                      />
                    </motion.div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-foreground">Prénom</Label>
                        <Input 
                          id="firstName" 
                          placeholder="Jean" 
                          value={firstName} 
                          onChange={(e) => setFirstName(e.target.value)} 
                          className="bg-background/50 backdrop-blur-sm border-white/20 focus:border-primary/50 focus:bg-background/70 transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-foreground">Nom</Label>
                        <Input 
                          id="lastName" 
                          placeholder="Dupont" 
                          value={lastName} 
                          onChange={(e) => setLastName(e.target.value)} 
                          className="bg-background/50 backdrop-blur-sm border-white/20 focus:border-primary/50 focus:bg-background/70 transition-all"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-email" className="text-foreground">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          id="signup-email" 
                          type="email" 
                          placeholder="votre@email.com" 
                          value={email} 
                          onChange={(e) => setEmail(e.target.value)} 
                          className="pl-10 bg-background/50 backdrop-blur-sm border-white/20 focus:border-primary/50 focus:bg-background/70 transition-all" 
                        />
                      </div>
                      {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-password" className="text-foreground">Mot de passe</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input 
                          id="signup-password" 
                          type="password" 
                          placeholder="••••••••" 
                          value={password} 
                          onChange={(e) => setPassword(e.target.value)} 
                          className="pl-10 bg-background/50 backdrop-blur-sm border-white/20 focus:border-primary/50 focus:bg-background/70 transition-all" 
                        />
                      </div>
                      {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
                    </div>
                    
                    <div className="space-y-3">
                      <Label className="text-foreground">Je suis un(e)</Label>
                      <RadioGroup value={selectedRole} onValueChange={(value) => setSelectedRole(value as RoleType)} className="grid grid-cols-1 gap-2">
                        {roleOptions.map((option) => (
                          <label 
                            key={option.value} 
                            className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all backdrop-blur-sm ${
                              selectedRole === option.value 
                                ? "border-primary bg-primary/10 shadow-sm" 
                                : "border-white/20 bg-background/30 hover:border-primary/50 hover:bg-background/50"
                            }`}
                          >
                            <RadioGroupItem value={option.value} className="sr-only" />
                            <div className={`p-2 rounded-lg transition-all ${
                              selectedRole === option.value 
                                ? "bg-primary text-primary-foreground shadow-sm" 
                                : "bg-muted/50"
                            }`}>
                              <option.icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-sm text-foreground">{option.label}</p>
                              <p className="text-xs text-muted-foreground">{option.description}</p>
                            </div>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>
                    <Button type="submit" className="w-full shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all" disabled={isLoading}>
                      {isLoading ? "Création..." : "Créer mon compte"}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      </main>
      <Footer />
    </div>
  );
};

export default Auth;
