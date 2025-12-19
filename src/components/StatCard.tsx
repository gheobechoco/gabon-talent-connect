interface StatCardProps {
  value: string;
  label: string;
  sublabel?: string;
}

const StatCard = ({ value, label, sublabel }: StatCardProps) => {
  return (
    <div className="text-center p-6 bg-card rounded-xl border border-border hover:shadow-md transition-shadow">
      <div className="font-display text-4xl lg:text-5xl font-bold text-primary mb-2">
        {value}
      </div>
      <div className="text-foreground font-medium">{label}</div>
      {sublabel && (
        <div className="text-sm text-muted-foreground mt-1">{sublabel}</div>
      )}
    </div>
  );
};

export default StatCard;
