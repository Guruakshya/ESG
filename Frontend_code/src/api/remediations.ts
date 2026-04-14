import { apiFetch } from "./client";

export interface RemediationRow {
  id: string;
  flag_id: string;
  original_text: string;
  suggested_text: string;
  status: string;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
}

export async function listWorkspaceRemediations(
  workspaceId: string,
): Promise<RemediationRow[]> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}/remediations`);
  if (!res.ok) {
    throw new Error(`Failed to load remediations: ${res.status}`);
  }
  return (await res.json()) as RemediationRow[];
}

export type RemediationStatusValue = "pending" | "approved" | "rejected";

export async function updateWorkspaceRemediation(
  workspaceId: string,
  remediationId: string,
  body: {
    suggested_text?: string;
    status?: RemediationStatusValue;
    approved_by?: string | null;
  },
): Promise<RemediationRow> {
  const res = await apiFetch(
    `/api/workspaces/${workspaceId}/remediations/${remediationId}`,
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
  );
  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data?.detail ? ` — ${data.detail}` : "";
    } catch {
      // ignore
    }
    throw new Error(`Failed to update remediation (${res.status})${detail}`);
  }
  return (await res.json()) as RemediationRow;
}
