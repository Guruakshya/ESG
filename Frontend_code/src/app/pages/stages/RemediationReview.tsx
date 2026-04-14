import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router";
import AppLayout from "../../components/AppLayout";
import { listWorkspaceFlags, type WorkspaceFlag } from "../../../api/flags";
import {
  listWorkspaceRemediations,
  updateWorkspaceRemediation,
  type RemediationRow,
} from "../../../api/remediations";
import { CheckCircle, AlertTriangle, Loader2 } from "lucide-react";
import { getWorkspace } from "../../../api/workspaces";

type Row = RemediationRow & { flag: WorkspaceFlag | undefined };

export default function RemediationReview() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [analysisSummary, setAnalysisSummary] = useState<{
    accepted: number;
    rejected: number;
    pending: number;
  } | null>(null);

  useEffect(() => {
    if (!workspaceId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError(null);

    getWorkspace(workspaceId)
      .then((ws) => {
        if (cancelled) return;
        if (ws.stage < 4) {
          navigate(`/workspaces/${workspaceId}/flags`, { replace: true });
          return;
        }
        return Promise.all([
          listWorkspaceRemediations(workspaceId),
          listWorkspaceFlags(workspaceId),
        ]);
      })
      .then((result) => {
        if (cancelled || !result) return;
        const [remediations, flags] = result;
        let acc = 0;
        let rej = 0;
        let pend = 0;
        for (const f of flags) {
          if (f.status === "accepted") acc++;
          else if (f.status === "rejected") rej++;
          else pend++;
        }
        setAnalysisSummary({ accepted: acc, rejected: rej, pending: pend });
        const byFlag = new Map(flags.map((f) => [f.id, f]));
        const merged: Row[] = remediations.map((r) => ({
          ...r,
          flag: byFlag.get(r.flag_id),
        }));
        merged.sort((a, b) => {
          const order = (s: string) =>
            s === "pending" ? 0 : s === "approved" ? 1 : 2;
          const d = order(a.status) - order(b.status);
          if (d !== 0) return d;
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        });
        setRows(merged);
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setLoadError(
            e instanceof Error ? e.message : "Failed to load remediations.",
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

  const counts = useMemo(() => {
    let approved = 0;
    let pending = 0;
    let rejected = 0;
    for (const r of rows) {
      if (r.status === "approved") approved++;
      else if (r.status === "rejected") rejected++;
      else pending++;
    }
    return { approved, pending, rejected, total: rows.length };
  }, [rows]);

  const patchRow = (updated: RemediationRow) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === updated.id ? { ...updated, flag: r.flag } : r,
      ),
    );
  };

  const handleApprove = async (rem: RemediationRow) => {
    if (!workspaceId) return;
    setActionError(null);
    setUpdatingId(rem.id);
    try {
      const updated = await updateWorkspaceRemediation(workspaceId, rem.id, {
        status: "approved",
      });
      patchRow(updated);
    } catch (e: unknown) {
      setActionError(
        e instanceof Error ? e.message : "Could not approve remediation.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleReject = async (rem: RemediationRow) => {
    if (!workspaceId) return;
    setActionError(null);
    setUpdatingId(rem.id);
    try {
      const updated = await updateWorkspaceRemediation(workspaceId, rem.id, {
        status: "rejected",
      });
      patchRow(updated);
    } catch (e: unknown) {
      setActionError(
        e instanceof Error ? e.message : "Could not reject remediation.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const startEdit = (rem: RemediationRow) => {
    setEditingId(rem.id);
    setEditDraft(rem.suggested_text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditDraft("");
  };

  const saveEdit = async (rem: RemediationRow) => {
    if (!workspaceId) return;
    setActionError(null);
    setUpdatingId(rem.id);
    try {
      const updated = await updateWorkspaceRemediation(workspaceId, rem.id, {
        suggested_text: editDraft,
      });
      patchRow(updated);
      cancelEdit();
    } catch (e: unknown) {
      setActionError(
        e instanceof Error ? e.message : "Could not save edited text.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Stage 4: Remediation Review
            </h1>
            <p className="text-gray-600 mt-1">
              Review and approve AI-generated fixes for flagged issues
            </p>
            {!loading && counts.total > 0 && (
              <p className="text-sm text-gray-500 mt-2">
                Analysis flags:{" "}
                {analysisSummary
                  ? `${analysisSummary.accepted} accepted · ${analysisSummary.rejected} rejected · ${analysisSummary.pending} pending`
                  : "—"}{" "}
                · Remediation fixes: {counts.approved} approved · {counts.pending}{" "}
                pending · {counts.rejected} rejected
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate(`/workspaces/${workspaceId}/report`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            View Report
          </button>
        </div>

        {loadError && (
          <div className="mb-4 border border-red-200 bg-red-50 text-red-700 rounded-md px-4 py-3">
            {loadError}
          </div>
        )}
        {actionError && (
          <div className="mb-4 border border-red-200 bg-red-50 text-red-700 rounded-md px-4 py-3">
            {actionError}
          </div>
        )}

        {loading ? (
          <div className="flex items-center gap-2 text-gray-600">
            <Loader2 className="animate-spin" size={20} />
            Loading remediations…
          </div>
        ) : rows.length === 0 ? (
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center text-gray-600">
            <p className="mb-2">No remediation items yet.</p>
            <p className="text-sm">
              After analysis, each compliance flag gets a suggested fix here. Complete
              Stage 3 analysis first, then return — or open a flag and accept/reject
              from Analysis Results.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {rows.map((rem) => {
              const flag = rem.flag;
              const isPending = rem.status === "pending";
              const isApproved = rem.status === "approved";
              const busy = updatingId === rem.id;
              const isEditing = editingId === rem.id;

              return (
                <div
                  key={rem.id}
                  className="bg-white rounded-lg border border-gray-200 p-6"
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div
                      className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isApproved
                          ? "bg-green-100"
                          : rem.status === "rejected"
                            ? "bg-gray-100"
                            : "bg-amber-100"
                      }`}
                    >
                      {isApproved ? (
                        <CheckCircle className="text-green-600" size={20} />
                      ) : (
                        <AlertTriangle
                          className={
                            rem.status === "rejected"
                              ? "text-gray-500"
                              : "text-amber-600"
                          }
                          size={20}
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1">
                        {flag?.title ?? "Compliance issue"}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Page {flag?.page_number ?? "—"} • {flag?.location ?? "—"}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Original Text
                          </h4>
                          <div className="p-3 bg-red-50 border border-red-200 rounded text-sm text-gray-700 whitespace-pre-wrap max-h-48 overflow-y-auto">
                            {rem.original_text}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Suggested Fix
                          </h4>
                          {isEditing ? (
                            <textarea
                              value={editDraft}
                              onChange={(e) => setEditDraft(e.target.value)}
                              className="w-full min-h-[140px] p-3 border border-green-300 rounded text-sm text-gray-700"
                            />
                          ) : (
                            <div className="p-3 bg-green-50 border border-green-200 rounded text-sm text-gray-700 whitespace-pre-wrap max-h-48 overflow-y-auto">
                              {rem.suggested_text}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-3 mt-4 items-center">
                        {isApproved && rem.approved_by && (
                          <span className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded">
                            Approved by {rem.approved_by}
                            {rem.approved_at
                              ? ` · ${new Date(rem.approved_at).toLocaleString()}`
                              : ""}
                          </span>
                        )}
                        {rem.status === "rejected" && (
                          <span className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded">
                            Rejected
                          </span>
                        )}
                        {isPending && !isEditing && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleApprove(rem)}
                              className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors disabled:opacity-50"
                            >
                              {busy ? "Saving…" : "Approve"}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleReject(rem)}
                              className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => startEdit(rem)}
                              className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors disabled:opacity-50"
                            >
                              Edit
                            </button>
                          </>
                        )}
                        {isPending && isEditing && (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void saveEdit(rem)}
                              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                            >
                              Save changes
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={cancelEdit}
                              className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
