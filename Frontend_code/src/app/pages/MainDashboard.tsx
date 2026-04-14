import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import AppLayout from "../components/AppLayout";
import {
  FolderOpen,
  FileText,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { listWorkspaces, type Workspace } from "../../api/workspaces";
import { listWorkspaceFlags } from "../../api/flags";
import { getUserProfile } from "../../api/auth";
import { complianceScoreDisplay } from "../../lib/complianceScore";
import {
  badgeForWorkspace,
  isWorkspaceWorkflowComplete,
} from "./workspace/WorkspaceHub";

function chartLabel(ws: Workspace): string {
  const t = (ws.company || ws.name || "").trim();
  const first = t.split(/\s+/)[0] ?? "";
  if (!first) return "—";
  return first.length > 12 ? `${first.slice(0, 10)}…` : first;
}

export default function MainDashboard() {
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [flagsByWorkspace, setFlagsByWorkspace] = useState<
    Record<string, Awaited<ReturnType<typeof listWorkspaceFlags>>>
  >({});
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const [wsList, profile] = await Promise.all([
          listWorkspaces(),
          getUserProfile().catch(() => null),
        ]);
        if (cancelled) return;
        setDisplayName(profile?.full_name?.trim() || null);
        setWorkspaces(wsList);

        const flagLists = await Promise.all(
          wsList.map((w) => listWorkspaceFlags(w.id)),
        );
        if (cancelled) return;
        const next: Record<string, Awaited<ReturnType<typeof listWorkspaceFlags>>> =
          {};
        wsList.forEach((w, i) => {
          next[w.id] = flagLists[i] ?? [];
        });
        setFlagsByWorkspace(next);
      } catch (e: unknown) {
        if (!cancelled) {
          setError(
            e instanceof Error ? e.message : "Could not load dashboard data.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const activeCount = useMemo(
    () =>
      workspaces.filter(
        (w) => w.status === "active" && !isWorkspaceWorkflowComplete(w),
      ).length,
    [workspaces],
  );

  const { completedCount, archivedCount } = useMemo(() => {
    let completed = 0;
    let archived = 0;
    for (const w of workspaces) {
      if (w.status === "archived") {
        archived += 1;
        continue;
      }
      if (isWorkspaceWorkflowComplete(w)) completed += 1;
    }
    return { completedCount: completed, archivedCount: archived };
  }, [workspaces]);

  const totalDocuments = useMemo(
    () => workspaces.reduce((s, w) => s + (w.documents_count ?? 0), 0),
    [workspaces],
  );
  const totalFlags = useMemo(
    () => workspaces.reduce((s, w) => s + (w.flags_count ?? 0), 0),
    [workspaces],
  );
  const totalRemediations = useMemo(
    () => workspaces.reduce((s, w) => s + (w.remediations_count ?? 0), 0),
    [workspaces],
  );

  const complianceData = useMemo(() => {
    return workspaces.map((w, index) => ({
      id: w.id,
      name: chartLabel(w),
      score: complianceScoreDisplay(
        w.compliance_score,
        flagsByWorkspace[w.id] ?? [],
      ),
      index,
    }));
  }, [workspaces, flagsByWorkspace]);

  const statusData = useMemo(() => {
    const rows = [
      { id: "active", name: "Active", value: activeCount, color: "#3b82f6" },
      {
        id: "completed",
        name: "Completed",
        value: completedCount,
        color: "#10b981",
      },
      {
        id: "archived",
        name: "Archived",
        value: archivedCount,
        color: "#9ca3af",
      },
    ];
    return rows.filter((r) => r.value > 0);
  }, [activeCount, completedCount, archivedCount]);

  const recentWorkspaces = useMemo(() => {
    return [...workspaces]
      .sort(
        (a, b) =>
          new Date(b.last_accessed).getTime() -
          new Date(a.last_accessed).getTime(),
      )
      .slice(0, 5);
  }, [workspaces]);

  if (loading) {
    return (
      <AppLayout>
        <div className="p-6 max-w-7xl mx-auto flex items-center gap-2 text-gray-600">
          <Loader2 className="animate-spin" size={22} />
          Loading dashboard…
        </div>
      </AppLayout>
    );
  }

  if (error) {
    return (
      <AppLayout>
        <div className="p-6 max-w-7xl mx-auto">
          <div className="border border-red-200 bg-red-50 text-red-700 rounded-lg px-4 py-3">
            {error}
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            {displayName
              ? `Welcome back, ${displayName}`
              : "Welcome back"}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Workspaces</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {activeCount}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FolderOpen className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Documents</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {totalDocuments}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <FileText className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Flags Detected</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {totalFlags}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertCircle className="text-yellow-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Remediations</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {totalRemediations}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="text-purple-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Compliance Scores
            </h2>
            {complianceData.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">
                No workspaces yet. Create a workspace to see compliance scores.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={complianceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Bar dataKey="score" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Workspace Status
            </h2>
            {statusData.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">
                No workspace status to show.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry) => (
                      <Cell key={`cell-${entry.id}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Workspaces
              </h2>
              <button
                type="button"
                onClick={() => navigate("/workspaces")}
                className="text-blue-600 hover:underline text-sm font-medium"
              >
                View All
              </button>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {recentWorkspaces.length === 0 ? (
              <div className="p-6 text-sm text-gray-500">
                No workspaces yet.
              </div>
            ) : (
              recentWorkspaces.map((workspace) => {
                const badge = badgeForWorkspace(workspace);
                const score = complianceScoreDisplay(
                  workspace.compliance_score,
                  flagsByWorkspace[workspace.id] ?? [],
                );
                const last = new Date(workspace.last_accessed);
                const lastStr = Number.isNaN(last.getTime())
                  ? "—"
                  : last.toLocaleString();
                return (
                  <button
                    key={workspace.id}
                    type="button"
                    onClick={() => navigate(`/workspaces/${workspace.id}`)}
                    className="w-full p-6 hover:bg-gray-50 transition-colors text-left"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-gray-900">
                            {workspace.name}
                          </h3>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {workspace.country} •{" "}
                          {(workspace.sectors ?? []).join(", ") || "—"} • Stage{" "}
                          {workspace.stage}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span>{workspace.documents_count} documents</span>
                          <span>{workspace.flags_count} flags</span>
                          <span>Last accessed: {lastStr}</span>
                        </div>
                      </div>
                      <div className="text-right ml-4">
                        <div className="text-2xl font-bold text-gray-900">
                          {score}%
                        </div>
                        <div className="text-xs text-gray-500">Compliance</div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
