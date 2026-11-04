import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface TestimonialCardProps {
  avatar: string;
  name: string;
  role: string;
  message: string;
  company?: string;
}

export default function TestimonialCard({ avatar, name, role, message, company }: TestimonialCardProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="bg-card rounded-xl p-6 flex flex-col items-center text-center hover:shadow-lg transition-shadow duration-300 border border-border">
      {/* Guillemet ouvrant - style bleu clair comme dans l'image */}
      <div className="text-5xl font-serif text-accent/60 leading-none mb-4 select-none">
        "
      </div>

      {/* Message du témoignage */}
      <p className="text-foreground italic text-base leading-relaxed flex-1 mb-4">
        {message}
      </p>

      {/* Guillemet fermant */}
      <div className="text-3xl font-serif text-accent/40 leading-none mb-6 select-none">
        "
      </div>

      {/* Avatar et infos - en bas de la carte */}
      <div className="flex flex-col items-center">
        <Avatar className="w-16 h-16 border-4 border-accent/20 shadow-md">
          <AvatarImage src={avatar} alt={name} className="object-cover" />
          <AvatarFallback className="bg-accent/10 text-accent font-semibold text-lg">
            {getInitials(name)}
          </AvatarFallback>
        </Avatar>
        <h4 className="font-bold text-primary mt-3 text-lg">{name}</h4>
        <p className="text-sm text-muted-foreground">
          {role}{company && ` • ${company}`}
        </p>
      </div>
    </div>
  );
}
