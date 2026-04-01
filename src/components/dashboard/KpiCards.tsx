import { Shield, AlertTriangle, AlertCircle, Activity } from "lucide-react";
import type { SeverityCounts } from "@/lib/api";

interface KpiCardsProps {
  counts: SeverityCounts;
}

const KpiCards = ({ counts }: KpiCardsProps) => {
  const cards = [
    { label: "Total Vulnerabilities", value: counts.total, icon: Shield, color: "text-primary" },
    { label: "Critical", value: counts.critical, icon: AlertCircle, color: "text-critical" },
    { label: "High", value: counts.high, icon: AlertTriangle, color: "text-high" },
    { label: "Avg CVSS", value: counts.avg_cvss.toFixed(1), icon: Activity, color: "text-primary" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="card-elevated p-5 flex items-center gap-4">
          <div className={`p-3 rounded-lg bg-secondary ${card.color}`}>
            <card.icon className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{card.label}</p>
            <p className="text-2xl font-semibold text-foreground">{card.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default KpiCards;
