import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import AppLayout from "../../components/AppLayout";
import { FileText, AlertTriangle, CheckCircle, TrendingUp, ArrowRight } from "lucide-react";
import { getWorkspace, type Workspace } from "../../../api/workspaces";
import { listWorkspaceFlags, type WorkspaceFlag } from "../../../api/flags";
import { badgeForWorkspace, isWorkspaceWorkflowComplete } from "./WorkspaceHub";
import { complianceScoreDisplay } from "../../../lib/complianceScore";

function countFlagsBySeverity(rows: { severity: string }[]) {
  const out = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const f of rows) {
    const s = f.severity as keyof typeof out;
    if (s in out) out[s] += 1;
  }
  return out;
}

export default function WorkspaceDashboard() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [flagsBySeverity, setFlagsBySeverity] = useState({
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
  });
  const [workspaceFlags, setWorkspaceFlags] = useState<WorkspaceFlag[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!workspaceId) return;
      try {
        setLoading(true);
        setError(null);
        const ws = await getWorkspace(workspaceId);
        setWorkspace(ws);
        try {
          const flags = await listWorkspaceFlags(workspaceId);
          setWorkspaceFlags(flags);
          setFlagsBySeverity(countFlagsBySeverity(flags));
        } catch {
          setWorkspaceFlags([]);
          setFlagsBySeverity({ critical: 0, high: 0, medium: 0, low: 0 });
        }
      } catch (err: any) {
        setError(err?.message ?? "Workspace not found");
        setWorkspace(null);
        setWorkspaceFlags([]);
        setFlagsBySeverity({ critical: 0, high: 0, medium: 0, low: 0 });
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [workspaceId]);

  if (loading) {
    return (
      <AppLayout showWorkspaceSidebar>
        <div className="p-6">
          <div className="text-center py-12">
            <p className="text-gray-600">Loading workspace…</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  if (!workspace) {
    return (
      <AppLayout showWorkspaceSidebar>
        <div className="p-6">
          <div className="text-center py-12">
            <p className="text-gray-600">{error ?? "Workspace not found"}</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  /** Stage 1 must not use `workspace.stage >= 1` — new workspaces start at stage 1 with 0 docs. */
  const docCount = workspace.documents_count ?? 0;
  const wsStage = workspace.stage ?? 1;
  const compliancePercent = complianceScoreDisplay(
    workspace.compliance_score,
    workspaceFlags,
  );
  const showComplianceScore =
    isWorkspaceWorkflowComplete(workspace) ||
    (workspace.flags_count ?? 0) > 0 ||
    workspaceFlags.length > 0 ||
    (workspace.compliance_score != null &&
      !Number.isNaN(Number(workspace.compliance_score)));

  const stages = [
    {
      number: 1,
      title: "Document Upload",
      description: "Upload ESG reports and disclosures",
      status: docCount > 0 ? "completed" : "available",
      path: `/workspaces/${workspaceId}/upload`,
      stat: `${docCount} document${docCount === 1 ? "" : "s"}`,
    },
    {
      number: 2,
      title: "Standards Selection",
      description: "Choose applicable standards",
      status:
        wsStage >= 2 ? "completed" : docCount > 0 ? "available" : "pending",
      path: `/workspaces/${workspaceId}/standards`,
      stat: wsStage >= 2 ? "Standards configured" : "Not started",
    },
    {
      number: 3,
      title: "AI Analysis",
      description: "Automated compliance review",
      status:
        wsStage >= 3 ? "completed" : wsStage === 2 ? "available" : "pending",
      path: `/workspaces/${workspaceId}/flags`,
      stat: wsStage >= 3 ? `${workspace.flags_count} flags detected` : "Not started",
    },
    {
      number: 4,
      title: "Remediation",
      description: "Review and approve fixes",
      status:
        wsStage >= 4 ? "completed" : wsStage === 3 ? "available" : "pending",
      path: `/workspaces/${workspaceId}/remediation`,
      stat: wsStage >= 4 ? `${workspace.remediations_count} fixes` : "Not started",
    },
  ];

  const statusBadge = badgeForWorkspace(workspace);

  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6 max-w-7xl mx-auto">
        {/* Workspace Header */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{workspace.name}</h1>
              <p className="text-gray-600 mt-1">{workspace.company}</p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${statusBadge.className}`}
            >
              {statusBadge.label}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-600">Country</p>
              <p className="font-medium text-gray-900">{workspace.country}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Sectors</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {workspace.sectors.map((s) => (
                  <span key={s} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Industries</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {workspace.industries.map((i) => (
                  <span key={i} className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs font-medium">
                    {i}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Year</p>
              <p className="font-medium text-gray-900">{workspace.year}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Created</p>
              <p className="font-medium text-gray-900">
                {new Date(workspace.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Documents</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{workspace.documents_count}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="text-blue-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Flags</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{workspace.flags_count}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="text-yellow-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Remediations</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">{workspace.remediations_count}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="text-green-600" size={24} />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Compliance Score</p>
                <p className="text-3xl font-bold text-gray-900 mt-1">
                  {showComplianceScore ? `${compliancePercent}%` : "—"}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-purple-600" size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Stage Progress */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Workflow Progress</h2>
          <div className="space-y-4">
            {stages.map((stage, index) => (
              <div key={stage.number}>
                <button
                  onClick={() => stage.status !== "pending" && navigate(stage.path)}
                  disabled={stage.status === "pending"}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    stage.status === "completed"
                      ? "border-green-500 bg-green-50 hover:bg-green-100"
                      : stage.status === "available"
                      ? "border-blue-500 bg-blue-50 hover:bg-blue-100"
                      : "border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                          stage.status === "completed"
                            ? "bg-green-600 text-white"
                            : stage.status === "available"
                            ? "bg-blue-600 text-white"
                            : "bg-gray-300 text-gray-600"
                        }`}
                      >
                        {stage.status === "completed" ? "✓" : stage.number}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">Stage {stage.number}: {stage.title}</h3>
                        <p className="text-sm text-gray-600">{stage.description}</p>
                        <p className="text-xs text-gray-500 mt-1">{stage.stat}</p>
                      </div>
                    </div>
                    {stage.status !== "pending" && (
                      <ArrowRight className="text-gray-400" size={20} />
                    )}
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Flags Overview */}
        {workspace.stage >= 3 && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Flags by Severity</h2>
              <button
                onClick={() => navigate(`/workspaces/${workspaceId}/flags`)}
                className="text-blue-600 hover:underline text-sm font-medium"
              >
                View All Flags
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                <p className="text-2xl font-bold text-red-700">{flagsBySeverity.critical}</p>
                <p className="text-sm text-red-600 mt-1">Critical</p>
              </div>
              <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                <p className="text-2xl font-bold text-orange-700">{flagsBySeverity.high}</p>
                <p className="text-sm text-orange-600 mt-1">High</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-2xl font-bold text-yellow-700">{flagsBySeverity.medium}</p>
                <p className="text-sm text-yellow-600 mt-1">Medium</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-2xl font-bold text-blue-700">{flagsBySeverity.low}</p>
                <p className="text-sm text-blue-600 mt-1">Low</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}