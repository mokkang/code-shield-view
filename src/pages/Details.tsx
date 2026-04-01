import { useState, useCallback } from "react";
import { ArrowUpDown, Search, Link2, ScanSearch, Loader2, ExternalLink } from "lucide-react";
import type { Vulnerability, DashboardData } from "@/lib/api";
import { linkJira } from "@/lib/api";
import JiraPanel from "@/components/dashboard/JiraPanel";
import { Progress } from "@/components/ui/progress";

interface DetailsProps {
  data: DashboardData;
  onDataUpdate: (data: DashboardData) => void;
}

type SortKey = "project_name" | "severity" | "score" | "cve" | "package_name" | "published_date";
type SortDir = "asc" | "desc";

const sevOrder: Record<string, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };

const sevBadge: Record<string, string> = {
  Critical: "bg-critical/15 text-critical",
  High: "bg-high/15 text-high",
  Medium: "bg-medium/15 text-medium",
  Low: "bg-low/15 text-low",
};

const Details = ({ data, onDataUpdate }: DetailsProps) => {
  const [filter, setFilter] = useState<"All" | "Critical" | "High">("All");
  const [project, setProject] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("score");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [jiraPanel, setJiraPanel] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ current: 0, total: 0, currentCve: "", found: 0 });

  const projects = Array.from(new Set(data.vulnerabilities.map((v) => v.project_name)));

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("desc"); }
  };

  const filtered = data.vulnerabilities
    .filter((v) => filter === "All" || v.severity === filter)
    .filter((v) => project === "All" || v.project_name === project)
    .filter((v) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return v.cve.toLowerCase().includes(s) || v.package_name.toLowerCase().includes(s) || v.description.toLowerCase().includes(s);
    })
    .sort((a, b) => {
      let cmp = 0;
      if (sortKey === "severity") cmp = sevOrder[a.severity] - sevOrder[b.severity];
      else if (sortKey === "score") cmp = a.score - b.score;
      else if (sortKey === "published_date") cmp = a.published_date.localeCompare(b.published_date);
      else cmp = String(a[sortKey]).localeCompare(String(b[sortKey]));
      return sortDir === "asc" ? cmp : -cmp;
    });

  const handleScan = useCallback(async () => {
    const unlinked = data.vulnerabilities.filter((v) => !v.jira_ticket);
    if (unlinked.length === 0) return;
    setScanning(true);
    setScanProgress({ current: 0, total: unlinked.length, currentCve: "", found: 0 });

    const updated = [...data.vulnerabilities];
    let found = 0;

    for (let i = 0; i < unlinked.length; i++) {
      const v = unlinked[i];
      setScanProgress({ current: i + 1, total: unlinked.length, currentCve: v.cve, found });
      try {
        const result = await linkJira(v.cve, v.project_name, v.package_name, v.package_version);
        const idx = updated.findIndex((u) => u.id === v.id);
        if (idx !== -1) {
          updated[idx] = { ...updated[idx], jira_ticket: result.issue.key, jira_url: result.issue.url };
          found++;
        }
      } catch {
        // skip failed
      }
      setScanProgress((p) => ({ ...p, found }));
    }

    onDataUpdate({ ...data, vulnerabilities: updated });
    setScanning(false);
  }, [data, onDataUpdate]);

  const SortHeader = ({ label, sortKeyName, className }: { label: string; sortKeyName: SortKey; className?: string }) => (
    <th
      className={`px-3 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider cursor-pointer hover:text-foreground select-none ${className || ""}`}
      onClick={() => toggleSort(sortKeyName)}
    >
      <span className="inline-flex items-center gap-1">
        {label}
        <ArrowUpDown className="w-3 h-3" />
      </span>
    </th>
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="flex items-center gap-2">
          {(["All", "Critical", "High"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              }`}
            >
              {f}
            </button>
          ))}

          <select
            value={project}
            onChange={(e) => setProject(e.target.value)}
            className="bg-secondary border border-border rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
          >
            <option value="All">All Projects ({data.vulnerabilities.length})</option>
            {projects.map((p) => (
              <option key={p} value={p}>
                {p} ({data.vulnerabilities.filter((v) => v.project_name === p).length})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search CVE, package…"
              className="bg-secondary border border-border rounded-lg pl-8 pr-3 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary w-52"
            />
          </div>
          <button
            onClick={handleScan}
            disabled={scanning}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-colors"
          >
            {scanning ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ScanSearch className="w-3.5 h-3.5" />}
            Scan Jira
          </button>
        </div>
      </div>

      {/* Scan progress */}
      {scanning && (
        <div className="card-elevated p-4 space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Scanning: <span className="font-mono text-foreground">{scanProgress.currentCve}</span></span>
            <span>{scanProgress.current}/{scanProgress.total} · {scanProgress.found} linked</span>
          </div>
          <Progress value={(scanProgress.current / scanProgress.total) * 100} className="h-1.5" />
        </div>
      )}

      {/* Table */}
      <div className="card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50">
              <tr>
                <SortHeader label="Project" sortKeyName="project_name" />
                <SortHeader label="Sev" sortKeyName="severity" />
                <SortHeader label="Score" sortKeyName="score" />
                <SortHeader label="CVE" sortKeyName="cve" />
                <SortHeader label="Package" sortKeyName="package_name" />
                <th className="px-3 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Version</th>
                <SortHeader label="Found" sortKeyName="published_date" />
                <th className="px-3 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Jira</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider max-w-[200px]">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((v) => (
                <tr key={v.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="px-3 py-2.5 text-sm text-foreground">{v.project_name}</td>
                  <td className="px-3 py-2.5">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${sevBadge[v.severity]}`}>{v.severity}</span>
                  </td>
                  <td className="px-3 py-2.5 text-sm font-mono text-foreground">{v.score.toFixed(1)}</td>
                  <td className="px-3 py-2.5 text-sm font-mono text-primary">{v.cve}</td>
                  <td className="px-3 py-2.5 text-sm font-mono text-foreground">{v.package_name}</td>
                  <td className="px-3 py-2.5 text-sm font-mono text-muted-foreground">{v.package_version}</td>
                  <td className="px-3 py-2.5 text-sm text-muted-foreground">{v.published_date}</td>
                  <td className="px-3 py-2.5">
                    {v.jira_ticket ? (
                      <button
                        onClick={() => setJiraPanel(v.jira_ticket!)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono bg-primary/15 text-primary hover:bg-primary/25 transition-colors"
                      >
                        {v.jira_ticket}
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    ) : (
                      <button className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                        <Link2 className="w-3 h-3" />
                        Link
                      </button>
                    )}
                  </td>
                  <td className="px-3 py-2.5 text-xs text-muted-foreground max-w-[200px] truncate">{v.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="p-8 text-center text-sm text-muted-foreground">No vulnerabilities match your filters.</div>
        )}
      </div>

      {jiraPanel && <JiraPanel ticketKey={jiraPanel} onClose={() => setJiraPanel(null)} />}
    </div>
  );
};

export default Details;
