const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export interface Vulnerability {
  id: string;
  project_name: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  score: number;
  cve: string;
  package_name: string;
  package_version: string;
  published_date: string;
  description: string;
  jira_ticket?: string;
  jira_url?: string;
}

export interface SeverityCounts {
  critical: number;
  high: number;
  medium: number;
  low: number;
  total: number;
  avg_cvss: number;
}

export interface ProjectSummary {
  project_name: string;
  critical: number;
  high: number;
  medium: number;
  low: number;
  total: number;
}

export interface TrendPoint {
  week: string;
  total: number;
  critical: number;
  high: number;
  delta_total: number;
}

export interface MonthlyTrendPoint {
  month: string;
  total: number;
  critical: number;
  high: number;
  delta_total: number;
}

export interface DashboardData {
  severityCounts: SeverityCounts;
  vulnerabilities: Vulnerability[];
  projectSummaries: ProjectSummary[];
  applicationSummaries: ProjectSummary[];
  trend: TrendPoint[];
  monthlyTrend: MonthlyTrendPoint[];
}

export interface JiraIssue {
  key: string;
  url: string;
  status: string;
  statusCat: string;
  summary?: string;
  assignee?: string;
  priority?: string;
  labels?: string[];
  created?: string;
  updated?: string;
  comments?: { author: string; body: string; created: string }[];
}

export interface JiraTransition {
  id: string;
  name: string;
}

export async function fetchDashboard(): Promise<DashboardData> {
  const res = await fetch(`${BASE_URL}/api/dashboard/latest`);
  if (!res.ok) throw new Error("Failed to fetch dashboard data");
  return res.json();
}

export async function linkJira(cve: string, project_name: string, package_name: string, package_version: string) {
  const res = await fetch(`${BASE_URL}/api/jira/link`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cve, project_name, package_name, package_version }),
  });
  if (!res.ok) throw new Error("Failed to link Jira");
  return res.json();
}

export async function fetchJiraIssue(key: string): Promise<{ issue: JiraIssue; transitions: JiraTransition[] }> {
  const res = await fetch(`${BASE_URL}/api/jira/issue/${key}`);
  if (!res.ok) throw new Error("Failed to fetch Jira issue");
  return res.json();
}

export async function transitionJiraIssue(key: string, transitionId: string, comment?: string) {
  const res = await fetch(`${BASE_URL}/api/jira/issue/${key}/transition`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ transitionId, comment }),
  });
  if (!res.ok) throw new Error("Failed to transition");
  return res.json();
}

export async function postJiraComment(key: string, text: string) {
  const res = await fetch(`${BASE_URL}/api/jira/issue/${key}/comment`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error("Failed to post comment");
  return res.json();
}
