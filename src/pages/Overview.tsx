import KpiCards from "@/components/dashboard/KpiCards";
import SeverityDonut from "@/components/dashboard/SeverityDonut";
import TrendChart from "@/components/dashboard/TrendChart";
import RiskyPackages from "@/components/dashboard/RiskyPackages";
import JiraCoverage from "@/components/dashboard/JiraCoverage";
import type { DashboardData } from "@/lib/api";

interface OverviewProps {
  data: DashboardData;
}

const Overview = ({ data }: OverviewProps) => {
  return (
    <div className="space-y-6">
      <KpiCards counts={data.severityCounts} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <TrendChart weekly={data.trend} monthly={data.monthlyTrend} />
        </div>
        <SeverityDonut counts={data.severityCounts} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <RiskyPackages projects={data.projectSummaries} />
        </div>
        <JiraCoverage vulnerabilities={data.vulnerabilities} />
      </div>
    </div>
  );
};

export default Overview;
