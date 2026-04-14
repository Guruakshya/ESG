import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import AppLayout from "../../components/AppLayout";
import { Plus, Search, Filter } from "lucide-react";
import { listWorkspaces, type Workspace } from "../../../api/workspaces";
import { listWorkspaceFlags, type WorkspaceFlag } from "../../../api/flags";
import { complianceScoreDisplay } from "../../../lib/complianceScore";

/** Workflow finished (analysis + remediation stage reached); aligns with stage 4. */
export function isWorkspaceWorkflowComplete(ws: Workspace): boolean {
  return ws.stage >= 4 || ws.status === "completed";
}

export function badgeForWorkspace(ws: Workspace): { label: string; className: string } {
  if (ws.status === "archived") {
    return { label: "archived", className: "bg-gray-100 text-gray-700" };
  }
  if (isWorkspaceWorkflowComplete(ws)) {
    return { label: "completed", className: "bg-green-100 text-green-700" };
  }
  return { label: "active", className: "bg-blue-100 text-blue-700" };
}

export default function WorkspaceHub() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [flagsByWorkspace, setFlagsByWorkspace] = useState<
    Record<string, WorkspaceFlag[]>
  >({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const ws = await listWorkspaces();
        setWorkspaces(ws);
        const flagLists = await Promise.all(
          ws.map((w) => listWorkspaceFlags(w.id).catch(() => [] as WorkspaceFlag[])),
        );
        const next: Record<string, WorkspaceFlag[]> = {};
        ws.forEach((w, i) => {
          next[w.id] = flagLists[i] ?? [];
        });
        setFlagsByWorkspace(next);
      } catch (err: any) {
        setError(err?.message ?? "Failed to load workspaces.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  const filteredWorkspaces = workspaces.filter((ws) => {
    const matchesSearch = ws.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ws.company.toLowerCase().includes(searchTerm.toLowerCase());
    let matchesStatus = true;
    if (filterStatus === "all") matchesStatus = true;
    else if (filterStatus === "completed") {
      matchesStatus = isWorkspaceWorkflowComplete(ws);
    } else if (filterStatus === "active") {
      matchesStatus = ws.status === "active" && !isWorkspaceWorkflowComplete(ws);
    } else {
      matchesStatus = ws.status === filterStatus;
    }
    return matchesSearch && matchesStatus;
  });

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Workspaces</h1>
            <p className="text-gray-600 mt-1">Manage client company workspaces</p>
          </div>
          <button
            onClick={() => navigate("/workspaces/create")}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus size={20} />
            Create Workspace
          </button>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search workspaces..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        {/* Workspace Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWorkspaces.map((workspace) => {
            const badge = badgeForWorkspace(workspace);
            const flags = flagsByWorkspace[workspace.id] ?? [];
            const score = complianceScoreDisplay(workspace.compliance_score, flags);
            const analysisDone = isWorkspaceWorkflowComplete(workspace);
            const hasScoreData =
              analysisDone ||
              (workspace.flags_count ?? 0) > 0 ||
              flags.length > 0 ||
              (workspace.compliance_score != null &&
                !Number.isNaN(Number(workspace.compliance_score)));
            return (
            <div
              key={workspace.id}
              className="bg-white rounded-lg border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => navigate(`/workspaces/${workspace.id}`)}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg mb-1">{workspace.name}</h3>
                    <p className="text-sm text-gray-600">{workspace.company}</p>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Country</span>
                    <span className="font-medium text-gray-900">{workspace.country}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Sectors</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {workspace.sectors.map((s) => (
                        <span key={s} className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-600">Industries</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {workspace.industries.map((i) => (
                        <span key={i} className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                          {i}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Year</span>
                    <span className="font-medium text-gray-900">{workspace.year}</span>
                  </div>
                </div>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-gray-600">Stage Progress</span>
                    <span className="font-medium text-gray-900">Stage {workspace.stage}/4</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 rounded-full">
                    <div
                      className="h-2 bg-blue-600 rounded-full transition-all"
                      style={{ width: `${(workspace.stage / 4) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-200">
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-900">{workspace.documents_count}</p>
                    <p className="text-xs text-gray-600">Documents</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-900">{workspace.flags_count}</p>
                    <p className="text-xs text-gray-600">Flags</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xl font-bold text-gray-900">
                      {hasScoreData ? `${score}%` : "—"}
                    </p>
                    <p className="text-xs text-gray-600">Score</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500">
                  Last accessed: {new Date(workspace.last_accessed).toLocaleString()}
                </div>
              </div>
            </div>
            );
          })}
        </div>

        {loading && (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading workspaces…</p>
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {filteredWorkspaces.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">No workspaces found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}