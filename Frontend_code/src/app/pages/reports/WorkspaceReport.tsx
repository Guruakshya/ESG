import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router";
import AppLayout from "../../components/AppLayout";
import { getWorkspace } from "../../../api/workspaces";
import { listWorkspaceFlags, type WorkspaceFlag } from "../../../api/flags";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Loader2 } from "lucide-react";
import {
  complianceScoreDisplay,
  countFlagsBySeverity,
} from "../../../lib/complianceScore";

export default function WorkspaceReport() {
  const { workspaceId } = useParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [workspaceName, setWorkspaceName] = useState<string>("");
  const [storedScore, setStoredScore] = useState<number | null>(null);
  const [flags, setFlags] = useState<WorkspaceFlag[]>([]);

  useEffect(() => {
    if (!workspaceId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    Promise.all([getWorkspace(workspaceId), listWorkspaceFlags(workspaceId)])
      .then(([ws, flagRows]) => {
        if (cancelled) return;
        setWorkspaceName(ws.name);
        setStoredScore(
          ws.compliance_score != null && !Number.isNaN(Number(ws.compliance_score))
            ? Math.round(Number(ws.compliance_score))
            : null,
        );
        setFlags(flagRows);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Could not load workspace report.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const severityData = useMemo(() => {
    const { critical, high, medium, low } = countFlagsBySeverity(flags);
    return [
      { id: "critical", name: "Critical", count: critical },
      { id: "high", name: "High", count: high },
      { id: "medium", name: "Medium", count: medium },
      { id: "low", name: "Low", count: low },
    ];
  }, [flags]);

  const compliancePercent = complianceScoreDisplay(storedScore, flags);

  const maxBar = useMemo(() => {
    const m = Math.max(...severityData.map((d) => d.count), 5);
    return Math.ceil(m / 5) * 5 || 20;
  }, [severityData]);

  if (loading) {
    return (
      <AppLayout showWorkspaceSidebar>
        <div className="p-6 max-w-7xl mx-auto flex items-center gap-2 text-gray-600">
          <Loader2 className="animate-spin" size={22} />
          Loading report…
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout showWorkspaceSidebar>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="border border-red-200 bg-red-50 text-red-700 rounded-lg px-4 py-3">
            {error}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Workspace Report</h1>
        {workspaceName && (
          <p className="text-gray-600 mb-6">{workspaceName}</p>
        )}

        <div className="bg-white rounded-lg border border-gray-200 p-8 mb-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Compliance Score</h2>
          <div className="text-center py-4">
            <div className="text-7xl font-bold text-blue-600 tabular-nums">
              {compliancePercent}%
            </div>
            <p className="text-gray-600 mt-3">Overall Compliance</p>
            {storedScore === null && flags.length > 0 && (
              <p className="text-xs text-gray-400 mt-2 max-w-md mx-auto">
                Estimated from current flags until a score is saved for this workspace.
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Flags by Severity</h2>
          {flags.length === 0 ? (
            <p className="text-gray-500 text-sm py-8 text-center">
              No compliance flags recorded for this workspace yet.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={severityData}
                margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis
                  allowDecimals={false}
                  domain={[0, maxBar]}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip
                  formatter={(value: number | string) => [value, "Flags"]}
                  labelStyle={{ fontWeight: 600 }}
                />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
