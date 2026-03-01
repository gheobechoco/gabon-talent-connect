// src/pages/Auth.tsx - Version corrigée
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
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { User, Building2, GraduationCap, Mail, Lock, UserPlus, LogIn } from "lucide-react";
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
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const { signIn, signUp, user, primaryRole, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Redirection intelligente basée sur le rôle
  useEffect(() => {
<<<<<<< HEAD
    console.log("Auth State:", { user, primaryRole, authLoading });
    
    if (user && !authLoading) {
      // Si le rôle est disponible, rediriger directement
      if (primaryRole === "student") {
        console.log("Redirection vers student dashboard");
        navigate("/student/dashboard", { replace: true });
      } else if (primaryRole === "recruiter") {
        console.log("Redirection vers recruiter dashboard");
        navigate("/recruiter/dashboard", { replace: true });
      } else if (primaryRole === "school") {
        console.log("Redirection vers school dashboard");
        navigate("/school/dashboard", { replace: true });
      } else {
        // Si le rôle n'est pas encore disponible, attendre un peu et réessayer
        console.log("Rôle non disponible, attente...");
        const timer = setTimeout(() => {
          // Re-vérifier après 1 seconde
          if (primaryRole === "student") {
            navigate("/student/dashboard", { replace: true });
          } else if (primaryRole === "recruiter") {
            navigate("/recruiter/dashboard", { replace: true });
          } else if (primaryRole === "school") {
            navigate("/school/dashboard", { replace: true });
          } else {
            // Si toujours pas de rôle, aller vers dashboard générique
            navigate("/dashboard", { replace: true });
          }
        }, 1000);
        
        return () => clearTimeout(timer);
      }
=======
    if (user && !authLoading) {
      const dashboardRoute = primaryRole === "recruiter" 
        ? "/recruiter/dashboard" 
        : primaryRole === "school" 
          ? "/school/dashboard" 
          : "/student/dashboard";
      navigate(dashboardRoute);
>>>>>>> 4b75fe353c0b086927364e0f11ad87b9a7e0b758
    }
  }, [user, primaryRole, authLoading, navigate]);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    try {
      emailSchema.parse(email);
    } catch (e) {
      if (e instanceof z.ZodError) {
        newErrors.email = e.errors[0].message;
      }
    }

    try {
      passwordSchema.parse(password);
    } catch (e) {
      if (e instanceof z.ZodError) {
        newErrors.password = e.errors[0].message;
      }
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
      toast({
        title: "Connexion réussie",
        description: "Bienvenue sur PorteCV !",
      });
<<<<<<< HEAD
      // La redirection se fera via le useEffect
=======
      // Redirect will happen via useEffect when primaryRole is set
>>>>>>> 4b75fe353c0b086927364e0f11ad87b9a7e0b758
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    const { error } = await signUp(email, password, {
      first_name: firstName,
      last_name: lastName,
      role: selectedRole,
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
      toast({
        title: "Inscription réussie",
        description: "Votre compte a été créé avec succès !",
      });
<<<<<<< HEAD
      // La redirection se fera via le useEffect
=======
      // Redirect will happen via useEffect when primaryRole is set
>>>>>>> 4b75fe353c0b086927364e0f11ad87b9a7e0b758
    }
  };

  const roleOptions = [
    {
      value: "student",
      label: "Étudiant",
      description: "Créez votre PorteCV et trouvez un emploi",
      icon: User,
    },
    {
      value: "recruiter",
      label: "Recruteur",
      description: "Publiez des annonces et trouvez des talents",
      icon: Building2,
    },
    {
      value: "school",
      label: "École",
      description: "Gérez et certifiez vos étudiants",
      icon: GraduationCap,
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1 flex items-center justify-center py-12 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Card className="shadow-lg border-border/50">
            <CardHeader className="text-center pb-2">
              <div className="w-12 h-12 rounded-lg bg-primary mx-auto mb-4 flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-2xl">P</span>
              </div>
              <CardTitle className="text-2xl font-display">
                {activeTab === "login" ? "Connexion" : "Créer un compte"}
              </CardTitle>
              <CardDescription>
                {activeTab === "login" 
                  ? "Accédez à votre espace PorteCV" 
                  : "Rejoignez la communauté PorteCV"}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login" className="gap-2">
                    <LogIn className="w-4 h-4" />
                    Connexion
                  </TabsTrigger>
                  <TabsTrigger value="signup" className="gap-2">
                    <UserPlus className="w-4 h-4" />
                    Inscription
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="login-email"
                          type="email"
                          placeholder="votre@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      {errors.email && (
                        <p className="text-sm text-destructive">{errors.email}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="login-password">Mot de passe</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="login-password"
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      {errors.password && (
                        <p className="text-sm text-destructive">{errors.password}</p>
                      )}
                    </div>

                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? "Connexion..." : "Se connecter"}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={handleSignup} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">Prénom</Label>
                        <Input
                          id="firstName"
                          placeholder="Jean"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Nom</Label>
                        <Input
                          id="lastName"
                          placeholder="Dupont"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="votre@email.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      {errors.email && (
                        <p className="text-sm text-destructive">{errors.email}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-password">Mot de passe</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="signup-password"
                          type="password"
                          placeholder="••••••••"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                      {errors.password && (
                        <p className="text-sm text-destructive">{errors.password}</p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label>Je suis un(e)</Label>
                      <RadioGroup
                        value={selectedRole}
                        onValueChange={(value) => setSelectedRole(value as RoleType)}
                        className="grid grid-cols-1 gap-3"
                      >
                        {roleOptions.map((option) => (
                          <label
                            key={option.value}
                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                              selectedRole === option.value
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50"
                            }`}
                          >
                            <RadioGroupItem value={option.value} className="sr-only" />
                            <div className={`p-2 rounded-lg ${
                              selectedRole === option.value ? "bg-primary text-primary-foreground" : "bg-muted"
                            }`}>
                              <option.icon className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-sm">{option.label}</p>
                              <p className="text-xs text-muted-foreground">{option.description}</p>
                            </div>
                          </label>
                        ))}
                      </RadioGroup>
                    </div>

                    <Button type="submit" className="w-full" disabled={isLoading}>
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