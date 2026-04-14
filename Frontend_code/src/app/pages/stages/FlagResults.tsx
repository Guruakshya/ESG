import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import AppLayout from "../../components/AppLayout";
import {
  listWorkspaceFlags,
  updateWorkspaceFlag,
  type WorkspaceFlag,
} from "../../../api/flags";
import { updateWorkspace } from "../../../api/workspaces";
import { AlertTriangle, Check, X } from "lucide-react";

export default function FlagResults() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [severityFilter, setSeverityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [flags, setFlags] = useState<WorkspaceFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [continuing, setContinuing] = useState(false);

  useEffect(() => {
    if (!workspaceId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    listWorkspaceFlags(workspaceId)
      .then((rows) => {
        if (!cancelled) setFlags(rows);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : "Failed to load results.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const applyFlagUpdate = (updated: WorkspaceFlag) => {
    setFlags((prev) =>
      prev.map((f) => (f.id === updated.id ? updated : f)),
    );
  };

  const handleQuickStatus = async (
    flag: WorkspaceFlag,
    next: "accepted" | "rejected",
  ) => {
    if (!workspaceId) return;
    setUpdatingId(flag.id);
    setLoadError(null);
    try {
      const updated = await updateWorkspaceFlag(workspaceId, flag.id, {
        status: next,
      });
      applyFlagUpdate(updated);
    } catch (e: unknown) {
      setLoadError(
        e instanceof Error ? e.message : "Could not update flag status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleContinueToRemediation = async () => {
    if (!workspaceId) return;
    setContinuing(true);
    setLoadError(null);
    try {
      await updateWorkspace(workspaceId, { stage: 4, status: "completed" });
      navigate(`/workspaces/${workspaceId}/remediation`);
    } catch (e: unknown) {
      setLoadError(
        e instanceof Error ? e.message : "Could not continue to remediation.",
      );
    } finally {
      setContinuing(false);
    }
  };

  const filteredFlags = flags.filter((flag) => {
    const matchesSeverity =
      severityFilter === "all" || flag.severity === severityFilter;
    const matchesStatus =
      statusFilter === "all" || flag.status === statusFilter;
    return matchesSeverity && matchesStatus;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-700 border-red-300";
      case "high":
        return "bg-orange-100 text-orange-700 border-orange-300";
      case "medium":
        return "bg-yellow-100 text-yellow-700 border-yellow-300";
      case "low":
        return "bg-blue-100 text-blue-700 border-blue-300";
      default:
        return "bg-gray-100 text-gray-700 border-gray-300";
    }
  };

  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analysis Results</h1>
            <p className="text-gray-600 mt-1">
              {loading ? "Loading…" : `${flags.length} compliance flags detected`}
            </p>
          </div>
          <button
            type="button"
            disabled={continuing}
            onClick={() => void handleContinueToRemediation()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {continuing ? "Opening…" : "Continue to Remediation"}
          </button>
        </div>

        {loadError && (
          <div className="mb-4 border border-red-200 bg-red-50 text-red-700 rounded-md px-4 py-3">
            {loadError}
          </div>
        )}

        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
          <div className="flex gap-4">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-md"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        <div className="space-y-4">
          {!loading &&
            filteredFlags.map((flag) => (
              <div
                key={flag.id}
                className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => navigate(`/workspaces/${workspaceId}/flags/${flag.id}`)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <AlertTriangle className="text-red-600" size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-gray-900">{flag.title}</h3>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded border ${getSeverityColor(flag.severity)}`}
                        >
                          {flag.severity}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{flag.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>
                          Page {flag.page_number ?? "—"}
                        </span>
                        <span>•</span>
                        <span>{flag.location || "—"}</span>
                        <span>•</span>
                        <span>
                          Confidence: {(flag.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div
                    className="flex flex-col items-end gap-2 shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <span
                      className={`px-3 py-1 text-sm font-medium rounded capitalize ${
                        flag.status === "accepted"
                          ? "bg-green-100 text-green-700"
                          : flag.status === "rejected"
                            ? "bg-gray-100 text-gray-700"
                            : flag.status === "remediated"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {flag.status}
                    </span>
                    {flag.status === "pending" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={updatingId === flag.id}
                          onClick={() => void handleQuickStatus(flag, "accepted")}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          <Check size={14} />
                          Accept
                        </button>
                        <button
                          type="button"
                          disabled={updatingId === flag.id}
                          onClick={() => void handleQuickStatus(flag, "rejected")}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                        >
                          <X size={14} />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </div>

        {!loading && filteredFlags.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600">
              {flags.length === 0
                ? "No compliance flags were returned. The document may already meet the selected disclosures, or analysis is still running."
                : "No flags match the current filters"}
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
