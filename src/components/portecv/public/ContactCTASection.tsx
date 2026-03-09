import { motion } from "framer-motion";
import { Calendar, MessageCircle, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ContactCTASectionProps {
  data: {
    title?: string;
    subtitle?: string;
    notificationEmail?: string;
    calendlyUrl?: string;
    whatsappNumber?: string;
    whatsappMessage?: string;
  };
}

const ContactCTASection = ({ data }: ContactCTASectionProps) => {
  const handleCalendly = () => {
    if (data.calendlyUrl) {
      window.open(data.calendlyUrl, "_blank");
    }
  };

  const handleWhatsApp = () => {
    const phone = data.whatsappNumber?.replace(/\D/g, "") || "";
    const message = encodeURIComponent(
      data.whatsappMessage ||
        "Bonjour, je vous contacte depuis votre PorteCV..."
    );
    window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
  };

  return (
    <section className="relative py-20 overflow-hidden">
      {/* Gradient background - matching reference exactly */}
      <div className="absolute inset-0 bg-gradient-to-r from-[hsl(215,25%,20%)] via-[hsl(345,70%,45%)] to-[hsl(345,80%,40%)]" />
      
      {/* Subtle overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/10" />

      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center text-white"
        >
          {/* Badge - matching reference */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="flex justify-center mb-6"
          >
            <Badge className="bg-white/20 backdrop-blur-sm text-white border-white/30 px-4 py-2 text-sm font-medium rounded-full">
              <Calendar className="w-4 h-4 mr-2" />
              Disponible pour entretiens
            </Badge>
          </motion.div>

          {/* Title - Large and bold */}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            {data.title || "Prêt à Me Rencontrer ?"}
          </h2>
          <p className="text-lg md:text-xl text-white/80 mb-10 max-w-2xl mx-auto">
            {data.subtitle ||
              "Planifiez un entretien directement depuis mon portfolio"}
          </p>

          {/* CTA Buttons - Glassmorphism card */}
          <Card className="inline-block p-6 md:p-8 bg-white/10 backdrop-blur-md border-white/20 rounded-2xl shadow-xl">
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                variant="outline"
                className="bg-white/95 text-foreground hover:bg-white border-0 px-6 md:px-8 h-12 rounded-lg font-medium shadow-sm"
                onClick={handleCalendly}
              >
                <Calendar className="w-5 h-5 mr-2 text-primary" />
                <span className="text-primary">Réserver un Appel</span>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-white/15 text-white hover:bg-white/25 border-white/30 px-6 md:px-8 h-12 rounded-lg font-medium"
                onClick={handleWhatsApp}
              >
                <MessageCircle className="w-5 h-5 mr-2 text-green-400" />
                <span className="text-green-400">Message WhatsApp</span>
              </Button>
            </div>
          </Card>

          {/* Notification note */}
          {data.notificationEmail && (
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="mt-8 text-sm text-white/70 flex items-center justify-center gap-2"
            >
              <Mail className="w-4 h-4" />
              Notifications envoyées à{" "}
              <span className="font-semibold text-white">
                {data.notificationEmail}
              </span>
            </motion.p>
          )}
        </motion.div>
      </div>
    </section>
  );
};

export default ContactCTASection;
