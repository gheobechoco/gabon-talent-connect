import { motion } from "framer-motion";
import { Users, GraduationCap, Award, TrendingUp, FileCheck } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";


const stats = [
  {
    icon: Users,
    value: 1247,
    label: "Étudiants rattachés",
    color: "bg-secondary",
  },
  {
    icon: FileCheck,
    value: 892,
    label: "PorteCV complets",
    color: "bg-primary",
  },
  {
    icon: Award,
    value: 654,
    label: "PorteCV certifiés",
    color: "bg-accent",
  },
  {
    icon: TrendingUp,
    value: 72,
    suffix: "%",
    label: "Taux de complétion moyen",
    color: "bg-success",
  },
  {
    icon: GraduationCap,
    value: 45,
    suffix: "%",
    label: "Taux d'insertion estimé",
    color: "bg-info",
  },
];

const levelDistribution = [
  { level: "L1", count: 312, percentage: 25 },
  { level: "L2", count: 287, percentage: 23 },
  { level: "L3", count: 274, percentage: 22 },
  { level: "M1", count: 212, percentage: 17 },
  { level: "M2", count: 162, percentage: 13 },
];

const SchoolOverview = () => {
  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                  <stat.icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <div className="text-2xl font-bold text-foreground">
                  {stat.value.toLocaleString()}{stat.suffix || ""}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Level Distribution */}
      <Card>
        <CardContent className="p-6">
          <h3 className="font-semibold text-lg mb-4">Répartition par niveau académique</h3>
          <div className="space-y-4">
            {levelDistribution.map((item, index) => (
              <motion.div
                key={item.level}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center gap-4"
              >
                <span className="w-12 font-semibold text-secondary">{item.level}</span>
                <div className="flex-1 bg-muted rounded-full h-3 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.percentage}%` }}
                    transition={{ delay: 0.5 + index * 0.1, duration: 0.8 }}
                    className="h-full bg-primary rounded-full"
                  />
                </div>
                <span className="text-sm text-muted-foreground w-20 text-right">
                  {item.count} ({item.percentage}%)
                </span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SchoolOverview;
