import { useState } from "react";
import { Upload, UserRound, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";

interface AvatarPicker3DProps {
  onAvatarSelect: (avatarUrl: string) => void;
  onFileSelect: (file: File) => void;
}

const AvatarPicker3D = ({ onAvatarSelect, onFileSelect }: AvatarPicker3DProps) => {
  const [selectedAvatar, setSelectedAvatar] = useState<string>("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string>("");

  // DiceBear API styles for 3D-like avatars
  const avatarStyles = [
    "adventurer",
    "avataaars-neutral",
    "lorelei",
    "big-smile",
    "fun-emoji",
    "notionists",
  ];

  // Generate random seed for variation
  const generateSeed = () => Math.random().toString(36).substring(7);

  // Generate 12 avatar options (2 per style)
  const avatarOptions = avatarStyles.flatMap((style) =>
    [1, 2].map((index) => ({
      id: `${style}-${index}`,
      url: `https://api.dicebear.com/7.x/${style}/svg?seed=${generateSeed()}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`,
      style,
    }))
  );

  const [currentAvatars, setCurrentAvatars] = useState(avatarOptions);

  const handleAvatarClick = (avatarUrl: string) => {
    setSelectedAvatar(avatarUrl);
    setUploadedFile(null);
    setUploadPreview("");
    onAvatarSelect(avatarUrl);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Format non supporté. Utilisez JPG, PNG, WEBP ou GIF");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("L'image ne doit pas dépasser 5 MB");
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setUploadPreview(reader.result as string);
      setUploadedFile(file);
      setSelectedAvatar("");
      onFileSelect(file);
    };
    reader.readAsDataURL(file);
  };

  const regenerateAvatars = () => {
    const newAvatars = avatarStyles.flatMap((style) =>
      [1, 2].map((index) => ({
        id: `${style}-${index}-${Date.now()}`,
        url: `https://api.dicebear.com/7.x/${style}/svg?seed=${generateSeed()}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`,
        style,
      }))
    );
    setCurrentAvatars(newAvatars);
    toast.success("Nouveaux avatars générés !");
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2 text-foreground">
          <UserRound className="w-4 h-4 text-primary" />
          Choisissez votre avatar
        </Label>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={regenerateAvatars}
          className="gap-2 text-xs hover:bg-primary/10"
        >
          <RefreshCw className="w-3 h-3" />
          Régénérer
        </Button>
      </div>

      {/* 3D Avatars Grid */}
      <div className="grid grid-cols-6 gap-2">
        {currentAvatars.map((avatar) => (
          <button
            key={avatar.id}
            type="button"
            onClick={() => handleAvatarClick(avatar.url)}
            className={`relative rounded-xl border-2 transition-all duration-200 hover:scale-110 aspect-square overflow-hidden ${
              selectedAvatar === avatar.url
                ? "border-primary ring-2 ring-primary/30 shadow-lg shadow-primary/20"
                : "border-white/20 hover:border-primary/50 bg-background/30"
            }`}
          >
            <Avatar className="w-full h-full rounded-none">
              <AvatarImage src={avatar.url} alt="Avatar 3D" className="object-cover" />
              <AvatarFallback className="rounded-none">?</AvatarFallback>
            </Avatar>
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-white/20" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-transparent backdrop-blur-sm px-3 text-muted-foreground">ou</span>
        </div>
      </div>

      {/* Upload Custom Photo */}
      <div>
        <Label htmlFor="avatar-upload" className="cursor-pointer block">
          <div
            className={`p-3 rounded-xl border-2 border-dashed transition-all hover:border-primary hover:bg-primary/5 ${
              uploadPreview ? "border-primary bg-primary/5" : "border-white/20 bg-background/20"
            }`}
          >
            <div className="flex items-center gap-3">
              {uploadPreview ? (
                <Avatar className="w-12 h-12 border-2 border-primary shadow-lg shadow-primary/20">
                  <AvatarImage src={uploadPreview} alt="Aperçu" />
                  <AvatarFallback>UP</AvatarFallback>
                </Avatar>
              ) : (
                <div className="w-12 h-12 rounded-full bg-muted/50 backdrop-blur-sm flex items-center justify-center border border-white/20">
                  <Upload className="w-5 h-5 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-foreground">
                  {uploadedFile ? uploadedFile.name : "Importer une photo"}
                </p>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, WEBP ou GIF (max. 5MB)
                </p>
              </div>
            </div>
          </div>
          <input
            id="avatar-upload"
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
            className="sr-only"
          />
        </Label>
      </div>

      {/* Preview Selected - Compact */}
      {(selectedAvatar || uploadPreview) && (
        <div className="flex items-center gap-3 p-2 bg-gradient-to-r from-primary/10 to-accent/10 rounded-lg border border-primary/20">
          <Avatar className="w-10 h-10 border-2 border-primary shadow-md">
            <AvatarImage src={selectedAvatar || uploadPreview} alt="Avatar sélectionné" />
            <AvatarFallback>✓</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="text-xs font-medium text-foreground">Avatar sélectionné ✓</p>
            <p className="text-[10px] text-muted-foreground">
              {uploadedFile ? "Photo personnalisée" : "Avatar 3D généré"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default AvatarPicker3D;
