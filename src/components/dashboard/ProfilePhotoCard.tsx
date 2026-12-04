import { useState, useRef } from "react";
import { Camera, Upload, UserRound, Loader2, Check } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const AVATAR_STYLES = [
  "adventurer",
  "avataaars-neutral",
  "lorelei",
  "big-smile",
  "fun-emoji",
  "notionists",
];

const generateAvatars = () =>
  AVATAR_STYLES.flatMap((style) =>
    [1, 2].map(() => {
      const seed = Math.random().toString(36).substring(7);
      return {
        id: `${style}-${seed}`,
        url: `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`,
      };
    })
  );

interface ProfilePhotoCardProps {
  onUpdated?: (newUrl: string) => void;
}

const ProfilePhotoCard = ({ onUpdated }: ProfilePhotoCardProps) => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatars, setAvatars] = useState(generateAvatars());
  const [selected, setSelected] = useState<string>("");
  const [currentUrl, setCurrentUrl] = useState<string>(profile?.avatar_url || "");

  const initials =
    `${profile?.first_name?.[0] || ""}${profile?.last_name?.[0] || ""}`.toUpperCase() ||
    (profile?.email?.[0] || "?").toUpperCase();

  const persistUrl = async (url: string) => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: url, updated_at: new Date().toISOString() })
        .eq("id", user.id);
      if (error) throw error;
      setCurrentUrl(url);
      onUpdated?.(url);
      toast({ title: "Photo mise à jour", description: "Votre photo de profil a été enregistrée." });
      setOpen(false);
    } catch (e: any) {
      toast({
        title: "Erreur",
        description: e.message || "Impossible de mettre à jour la photo.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleFile = async (file: File) => {
    if (!user) return;
    if (!file.type.startsWith("image/")) {
      toast({ title: "Format invalide", description: "Choisissez une image.", variant: "destructive" });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Fichier trop lourd", description: "Maximum 5 Mo.", variant: "destructive" });
      return;
    }
    setSaving(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/avatar-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, cacheControl: "3600" });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from("avatars").getPublicUrl(path);
      await persistUrl(data.publicUrl);
    } catch (e: any) {
      toast({
        title: "Échec de l'upload",
        description: e.message || "Réessayez.",
        variant: "destructive",
      });
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center gap-3 p-3 rounded-2xl bg-card/80 backdrop-blur-sm border shadow-sm">
      <div className="relative">
        <Avatar className="h-14 w-14 ring-2 ring-primary/20">
          <AvatarImage src={currentUrl} alt="Photo de profil" />
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button
              type="button"
              aria-label="Modifier la photo de profil"
              className="absolute -bottom-1 -right-1 h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow hover:scale-110 transition"
            >
              <Camera className="w-3 h-3" />
            </button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Photo de profil</DialogTitle>
              <DialogDescription>
                Choisissez une photo téléversée ou un avatar 3D.
              </DialogDescription>
            </DialogHeader>

            <Tabs defaultValue="upload" className="w-full">
              <TabsList className="grid grid-cols-2 w-full">
                <TabsTrigger value="upload">
                  <Upload className="w-4 h-4 mr-2" /> Téléverser
                </TabsTrigger>
                <TabsTrigger value="avatar">
                  <UserRound className="w-4 h-4 mr-2" /> Avatar 3D
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="pt-4 space-y-3">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer hover:bg-muted/50 transition"
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">Cliquez pour téléverser</p>
                  <p className="text-xs text-muted-foreground">JPG, PNG, WEBP — max 5 Mo</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
              </TabsContent>

              <TabsContent value="avatar" className="pt-4">
                <div className="flex justify-end mb-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setAvatars(generateAvatars())}
                  >
                    Générer d'autres
                  </Button>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 max-h-72 overflow-y-auto pr-1">
                  {avatars.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => setSelected(a.url)}
                      className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                        selected === a.url ? "border-primary ring-2 ring-primary/30" : "border-border hover:border-primary/50"
                      }`}
                    >
                      <img src={a.url} alt="" className="w-full h-full object-cover" />
                      {selected === a.url && (
                        <span className="absolute top-1 right-1 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                          <Check className="w-3 h-3 text-primary-foreground" />
                        </span>
                      )}
                    </button>
                  ))}
                </div>
                <Button
                  className="w-full mt-4"
                  disabled={!selected || saving}
                  onClick={() => persistUrl(selected)}
                >
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Utiliser cet avatar
                </Button>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold truncate">
          {profile?.first_name} {profile?.last_name}
        </p>
        <p className="text-xs text-muted-foreground truncate">{profile?.email}</p>
        <Button
          variant="link"
          size="sm"
          className="h-auto p-0 text-xs text-primary"
          onClick={() => setOpen(true)}
        >
          Modifier la photo
        </Button>
      </div>
    </div>
  );
};

export default ProfilePhotoCard;
