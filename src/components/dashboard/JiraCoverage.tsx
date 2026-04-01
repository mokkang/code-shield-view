import { Link2, Unlink } from "lucide-react";
import type { Vulnerability } from "@/lib/api";

interface JiraCoverageProps {
  vulnerabilities: Vulnerability[];
}

const JiraCoverage = ({ vulnerabilities }: JiraCoverageProps) => {
  const linked = vulnerabilities.filter((v) => v.jira_ticket).length;
  const unlinked = vulnerabilities.length - linked;
  const pct = vulnerabilities.length > 0 ? Math.round((linked / vulnerabilities.length) * 100) : 0;

  return (
    <div className="card-elevated p-5">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">Jira Coverage</h3>
      <div className="flex items-center gap-6">
        <div className="relative w-20 h-20">
          <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
            <circle cx="18" cy="18" r="15" fill="none" stroke="hsl(222, 15%, 18%)" strokeWidth="3" />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="hsl(217, 91%, 60%)"
              strokeWidth="3"
              strokeDasharray={`${pct} ${100 - pct}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-foreground">
            {pct}%
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-primary" />
            <span className="text-sm text-muted-foreground">Linked</span>
            <span className="text-sm font-semibold text-foreground">{linked}</span>
          </div>
          <div className="flex items-center gap-2">
            <Unlink className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Unlinked</span>
            <span className="text-sm font-semibold text-foreground">{unlinked}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JiraCoverage;
