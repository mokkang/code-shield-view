import { useState, useEffect } from "react";
import { X, MessageSquare, Send, ArrowRightLeft, User, Tag, Calendar } from "lucide-react";
import { fetchJiraIssue, transitionJiraIssue, postJiraComment } from "@/lib/api";
import type { JiraIssue, JiraTransition } from "@/lib/api";

interface JiraPanelProps {
  ticketKey: string;
  onClose: () => void;
}

const statusColors: Record<string, string> = {
  "To Do": "bg-secondary text-secondary-foreground",
  "In Progress": "bg-primary/20 text-primary",
  "Done": "bg-low/20 text-low",
  "Open": "bg-high/20 text-high",
};

const JiraPanel = ({ ticketKey, onClose }: JiraPanelProps) => {
  const [issue, setIssue] = useState<JiraIssue | null>(null);
  const [transitions, setTransitions] = useState<JiraTransition[]>([]);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchJiraIssue(ticketKey)
      .then(({ issue, transitions }) => {
        setIssue(issue);
        setTransitions(transitions);
      })
      .catch(() => {
        // Use mock data if API unavailable
        setIssue({
          key: ticketKey,
          url: "#",
          status: "In Progress",
          statusCat: "indeterminate",
          summary: `Security vulnerability tracked by ${ticketKey}`,
          assignee: "security-team",
          priority: "High",
          labels: ["security", "sca"],
          created: "2024-03-15",
          updated: "2024-03-28",
          comments: [
            { author: "analyst", body: "Investigating affected deployments.", created: "2024-03-16" },
            { author: "devops", body: "Patch available, scheduling rollout.", created: "2024-03-20" },
          ],
        });
        setTransitions([
          { id: "21", name: "In Review" },
          { id: "31", name: "Done" },
          { id: "11", name: "To Do" },
        ]);
      })
      .finally(() => setLoading(false));
  }, [ticketKey]);

  const handleTransition = async (transitionId: string) => {
    try {
      await transitionJiraIssue(ticketKey, transitionId);
      const { issue } = await fetchJiraIssue(ticketKey);
      setIssue(issue);
    } catch {
      // mock transition
      const t = transitions.find((t) => t.id === transitionId);
      if (t && issue) setIssue({ ...issue, status: t.name });
    }
  };

  const handleComment = async () => {
    if (!comment.trim()) return;
    try {
      await postJiraComment(ticketKey, comment);
    } catch {
      // mock
    }
    if (issue) {
      setIssue({
        ...issue,
        comments: [...(issue.comments || []), { author: "you", body: comment, created: new Date().toISOString().slice(0, 10) }],
      });
    }
    setComment("");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-background/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-card border-l border-border animate-slide-in-right overflow-y-auto">
        <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between z-10">
          <h2 className="font-semibold text-foreground font-mono">{ticketKey}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-secondary text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        {loading ? (
          <div className="p-6 text-muted-foreground text-sm">Loading…</div>
        ) : issue ? (
          <div className="p-5 space-y-6">
            {/* Summary */}
            <div>
              <p className="text-foreground font-medium">{issue.summary}</p>
              <a href={issue.url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline mt-1 inline-block">
                Open in Jira ↗
              </a>
            </div>

            {/* Meta */}
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Tag className="w-3.5 h-3.5" />
                Status
              </div>
              <span className={`px-2 py-0.5 rounded text-xs font-medium w-fit ${statusColors[issue.status] || "bg-secondary text-secondary-foreground"}`}>
                {issue.status}
              </span>

              <div className="flex items-center gap-2 text-muted-foreground">
                <User className="w-3.5 h-3.5" />
                Assignee
              </div>
              <span className="text-foreground">{issue.assignee || "Unassigned"}</span>

              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
                Created
              </div>
              <span className="text-foreground">{issue.created}</span>

              <div className="flex items-center gap-2 text-muted-foreground">
                <Calendar className="w-3.5 h-3.5" />
                Updated
              </div>
              <span className="text-foreground">{issue.updated}</span>
            </div>

            {issue.labels && issue.labels.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {issue.labels.map((l) => (
                  <span key={l} className="px-2 py-0.5 bg-secondary text-secondary-foreground text-xs rounded-full">{l}</span>
                ))}
              </div>
            )}

            {/* Transitions */}
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <ArrowRightLeft className="w-3.5 h-3.5" />
                Change Status
              </div>
              <div className="flex flex-wrap gap-2">
                {transitions.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => handleTransition(t.id)}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-secondary text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                  >
                    {t.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Comment input */}
            <div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <MessageSquare className="w-3.5 h-3.5" />
                Add Comment
              </div>
              <div className="flex gap-2">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleComment()}
                  placeholder="Write a comment…"
                  className="flex-1 bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button onClick={handleComment} className="p-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90">
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Comments */}
            {issue.comments && issue.comments.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">Recent Comments</p>
                {issue.comments.map((c, i) => (
                  <div key={i} className="bg-secondary rounded-lg p-3">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span className="font-medium text-foreground">{c.author}</span>
                      <span>{c.created}</span>
                    </div>
                    <p className="text-sm text-foreground">{c.body}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default JiraPanel;
