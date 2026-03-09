import { useEffect, useState } from "react";
import { Briefcase } from "lucide-react";
import { motion } from "framer-motion";

interface LoadingScreenProps {
  onLoadingComplete: () => void;
}

const LoadingScreen = ({ onLoadingComplete }: LoadingScreenProps) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => onLoadingComplete(), 400);
          return 100;
        }
        return prev + 3;
      });
    }, 30);
    return () => clearInterval(timer);
  }, [onLoadingComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[hsl(215,28%,17%)] via-[hsl(215,25%,22%)] to-accent/30 flex items-center justify-center">
      {/* Animated background circles */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/15 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative z-10 text-center space-y-8">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <div className="absolute inset-0 bg-accent/20 rounded-full blur-2xl animate-pulse" />
          <div className="relative bg-white rounded-3xl p-8 shadow-2xl">
            <Briefcase className="w-16 h-16 text-accent mx-auto mb-3 animate-bounce" />
            <h1 className="text-3xl font-bold bg-gradient-to-r from-[hsl(215,28%,17%)] via-accent to-[hsl(215,25%,27%)] bg-clip-text text-transparent">
              PorteCV<span className="text-accent">+</span>
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5">Premium Edition</p>
          </div>
        </motion.div>

        {/* Progress Bar */}
        <div className="w-72 mx-auto space-y-3">
          <div className="h-2 bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
            <motion.div
              className="h-full bg-gradient-to-r from-accent to-accent/70 rounded-full relative"
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.2 }}
            >
              <div className="absolute inset-0 bg-white/30 animate-pulse" />
            </motion.div>
          </div>
          <p className="text-white text-sm font-medium">
            Chargement... {progress}%
          </p>
        </div>

        {/* Loading dots */}
        <div className="flex items-center justify-center gap-2">
          {[0, 0.2, 0.4].map((delay, i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 bg-white rounded-full animate-bounce"
              style={{ animationDelay: `${delay}s` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
