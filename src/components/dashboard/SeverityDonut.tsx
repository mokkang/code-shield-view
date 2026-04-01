import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { SeverityCounts } from "@/lib/api";

interface SeverityDonutProps {
  counts: SeverityCounts;
}

const COLORS = [
  "hsl(0, 84%, 60%)",    // critical
  "hsl(25, 95%, 53%)",   // high
  "hsl(45, 93%, 47%)",   // medium
  "hsl(142, 71%, 45%)",  // low
];

const SeverityDonut = ({ counts }: SeverityDonutProps) => {
  const data = [
    { name: "Critical", value: counts.critical },
    { name: "High", value: counts.high },
    { name: "Medium", value: counts.medium },
    { name: "Low", value: counts.low },
  ];

  return (
    <div className="card-elevated p-5">
      <h3 className="text-sm font-medium text-muted-foreground mb-4">Severity Distribution</h3>
      <div className="h-[220px] flex items-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
              stroke="none"
            >
              {data.map((_, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(222, 20%, 12%)",
                border: "1px solid hsl(222, 15%, 18%)",
                borderRadius: "8px",
                color: "hsl(210, 20%, 90%)",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex flex-wrap gap-4 mt-2 justify-center">
        {data.map((entry, i) => (
          <div key={entry.name} className="flex items-center gap-2 text-xs">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
            <span className="text-muted-foreground">{entry.name}</span>
            <span className="font-medium text-foreground">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SeverityDonut;
