import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import AppLayout from "../../components/AppLayout";
import {
  getWorkspaceFlag,
  updateWorkspaceFlag,
  type WorkspaceFlag,
} from "../../../api/flags";
import { ArrowLeft, AlertTriangle, Check, X } from "lucide-react";

export default function FlagDetail() {
  const { workspaceId, flagId } = useParams();
  const navigate = useNavigate();
  const [flag, setFlag] = useState<WorkspaceFlag | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!workspaceId || !flagId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    getWorkspaceFlag(workspaceId, flagId)
      .then((f) => {
        if (!cancelled) setFlag(f);
      })
      .catch(() => {
        if (!cancelled) setFlag(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId, flagId]);

  const isPending = flag?.status === "pending";

  const handleStatusChange = async (next: "accepted" | "rejected") => {
    if (!workspaceId || !flagId || !flag || saving) return;
    setSaveError(null);
    setSaving(true);
    try {
      const updated = await updateWorkspaceFlag(workspaceId, flagId, {
        status: next,
      });
      setFlag(updated);
    } catch (e: unknown) {
      setSaveError(e instanceof Error ? e.message : "Could not update status.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout showWorkspaceSidebar>
        <div className="p-6">
          <p className="text-gray-600">Loading…</p>
        </div>
      </AppLayout>
    );
  }

  if (!flag) {
    return (
      <AppLayout showWorkspaceSidebar>
        <div className="p-6">
          <p className="text-gray-600">Flag not found</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6 max-w-4xl mx-auto">
        <button
          type="button"
          onClick={() => navigate(`/workspaces/${workspaceId}/flags`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={20} />
          Back to All Flags
        </button>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="text-red-600" size={24} />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{flag.title}</h1>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded ${
                    flag.severity === "critical"
                      ? "bg-red-100 text-red-700"
                      : flag.severity === "high"
                        ? "bg-orange-100 text-orange-700"
                        : flag.severity === "medium"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-blue-100 text-blue-700"
                  }`}
                >
                  {flag.severity}
                </span>
              </div>
              <p className="text-gray-600">{flag.description}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
            <div>
              <p className="text-sm text-gray-600">Location</p>
              <p className="font-medium text-gray-900">{flag.location ?? "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Page Number</p>
              <p className="font-medium text-gray-900">{flag.page_number ?? "—"}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Confidence</p>
              <p className="font-medium text-gray-900">
                {(flag.confidence * 100).toFixed(0)}%
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p
                className={`font-medium capitalize inline-block px-2 py-0.5 rounded ${
                  flag.status === "accepted"
                    ? "bg-green-100 text-green-800"
                    : flag.status === "rejected"
                      ? "bg-gray-200 text-gray-800"
                      : flag.status === "remediated"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {flag.status}
              </p>
            </div>
          </div>

          {saveError && (
            <div className="mb-4 border border-red-200 bg-red-50 text-red-700 rounded-md px-4 py-3 text-sm">
              {saveError}
            </div>
          )}

          {flag.suggested_fix && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-2">Suggested Fix</h3>
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-gray-700">{flag.suggested_fix}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-2 w-full">
            {saving && (
              <p className="text-sm text-center text-gray-500">Updating status…</p>
            )}
            <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${workspaceId}/flags`)}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              type="button"
              disabled={!isPending || saving}
              onClick={() => void handleStatusChange("rejected")}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X size={20} />
              Reject Flag
            </button>
            <button
              type="button"
              disabled={!isPending || saving}
              onClick={() => void handleStatusChange("accepted")}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Check size={20} />
              Accept Flag
            </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
