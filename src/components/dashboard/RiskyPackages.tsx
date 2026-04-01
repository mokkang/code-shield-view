import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { ProjectSummary } from "@/lib/api";

interface RiskyPackagesProps {
  projects: ProjectSummary[];
}

const RiskyPackages = ({ projects }: RiskyPackagesProps) => {
  const sorted = [...projects].sort((a, b) => b.total - a.total).slice(0, 8);

  return (
    <div className="card-elevated p-5">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">Top Risky Projects</h3>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={sorted} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 15%, 18%)" horizontal={false} />
            <XAxis type="number" tick={{ fill: "hsl(215, 15%, 50%)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis
              dataKey="project_name"
              type="category"
              width={100}
              tick={{ fill: "hsl(215, 15%, 50%)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(222, 20%, 12%)",
                border: "1px solid hsl(222, 15%, 18%)",
                borderRadius: "8px",
                color: "hsl(210, 20%, 90%)",
              }}
            />
            <Bar dataKey="critical" stackId="a" fill="hsl(0, 84%, 60%)" radius={[0, 0, 0, 0]} />
            <Bar dataKey="high" stackId="a" fill="hsl(25, 95%, 53%)" radius={[0, 0, 0, 0]} />
            <Bar dataKey="medium" stackId="a" fill="hsl(45, 93%, 47%)" radius={[0, 0, 0, 0]} />
            <Bar dataKey="low" stackId="a" fill="hsl(142, 71%, 45%)" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default RiskyPackages;
