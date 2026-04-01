import { useState, useEffect } from "react";
import { Shield, LayoutDashboard, Table2 } from "lucide-react";
import { fetchDashboard } from "@/lib/api";
import { mockData } from "@/lib/mock-data";
import type { DashboardData } from "@/lib/api";
import Overview from "./Overview";
import Details from "./Details";

const Index = () => {
  const [tab, setTab] = useState<"overview" | "details">("overview");
  const [data, setData] = useState<DashboardData>(mockData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard()
      .then(setData)
      .catch(() => setData(mockData))
      .finally(() => setLoading(false));
  }, []);

  const tabs = [
    { id: "overview" as const, label: "Overview", icon: LayoutDashboard },
    { id: "details" as const, label: "Details", icon: Table2 },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-surface-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-primary/10 rounded-lg">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-sm font-semibold text-foreground">Checkmarx SCA</h1>
                <p className="text-xs text-muted-foreground">Vulnerability Dashboard</p>
              </div>
            </div>

            <nav className="flex bg-secondary rounded-lg p-0.5">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <t.icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {loading ? (
          <div className="flex items-center justify-center h-64 text-muted-foreground text-sm">Loading dashboard…</div>
        ) : tab === "overview" ? (
          <Overview data={data} />
        ) : (
          <Details data={data} onDataUpdate={setData} />
        )}
      </main>
    </div>
  );
};

export default Index;
