import { Users, FileCheck, TrendingUp, Building2 } from "lucide-react";
import { motion } from "framer-motion";

const RecruiterStats = () => {
  const stats = [
    {
      icon: Users,
      value: "2,500+",
      label: "PorteCV certifiés",
      description: "Profils vérifiés par leurs écoles",
      gradient: "from-blue-500 to-blue-600",
      bgGradient: "from-blue-500/10 to-blue-600/5",
      iconColor: "text-blue-500",
    },
    {
      icon: TrendingUp,
      value: "89%",
      label: "Taux de placement",
      description: "En moins de 6 mois",
      gradient: "from-emerald-500 to-emerald-600",
      bgGradient: "from-emerald-500/10 to-emerald-600/5",
      iconColor: "text-emerald-500",
    },
    {
      icon: FileCheck,
      value: "150+",
      label: "Entreprises partenaires",
      description: "Qui recrutent activement",
      gradient: "from-purple-500 to-purple-600",
      bgGradient: "from-purple-500/10 to-purple-600/5",
      iconColor: "text-purple-500",
    },
    {
      icon: Building2,
      value: "45",
      label: "Écoles affiliées",
      description: "Dans tout le Gabon",
      gradient: "from-orange-500 to-orange-600",
      bgGradient: "from-orange-500/10 to-orange-600/5",
      iconColor: "text-orange-500",
    },
  ];

  return (
    <section className="py-16 bg-gradient-to-b from-white/5 to-white/0 backdrop-blur-xl border-y border-white/20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ scale: 1.05, translateY: -5 }}
                className={`relative p-6 rounded-2xl text-center overflow-hidden backdrop-blur-xl border border-white/20 group cursor-default bg-gradient-to-br ${stat.bgGradient} shadow-2xl`}
              >
                {/* Animated gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5 rounded-2xl" />
                
                {/* Content */}
                <div className="relative z-10 space-y-3">
                  {/* Icon with glassmorphic background */}
                  <motion.div 
                    className="inline-flex items-center justify-center w-14 h-14 rounded-xl backdrop-blur-md bg-gradient-to-br from-white/20 to-white/10 border border-white/30 shadow-lg mb-2"
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  >
                    <Icon className={`w-7 h-7 ${stat.iconColor}`} />
                  </motion.div>

                  {/* Value with gradient text */}
                  <div className={`text-4xl lg:text-5xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                    {stat.value}
                  </div>

                  {/* Label */}
                  <div className="font-semibold text-foreground text-base lg:text-lg tracking-wide">
                    {stat.label}
                  </div>

                  {/* Description */}
                  <div className="text-xs text-muted-foreground font-medium">
                    {stat.description}
                  </div>
                </div>

                {/* Hover effect border */}
                <div className="absolute inset-0 rounded-2xl border border-white/0 group-hover:border-white/30 transition-all duration-300" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default RecruiterStats;
