import { apiFetch } from "./client";

export interface WorkspaceFlag {
  id: string;
  workspace_id: string;
  document_id: string;
  standard_code: string;
  severity: string;
  title: string;
  description: string;
  location: string | null;
  page_number: number | null;
  confidence: number;
  status: string;
  suggested_fix: string | null;
  created_at: string;
}

export async function listWorkspaceFlags(
  workspaceId: string,
): Promise<WorkspaceFlag[]> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}/flags`);
  if (!res.ok) {
    throw new Error(`Failed to load flags: ${res.status}`);
  }
  return (await res.json()) as WorkspaceFlag[];
}

export async function getWorkspaceFlag(
  workspaceId: string,
  flagId: string,
): Promise<WorkspaceFlag> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}/flags/${flagId}`);
  if (!res.ok) {
    throw new Error(`Failed to load flag: ${res.status}`);
  }
  return (await res.json()) as WorkspaceFlag;
}

export type FlagStatusValue = "pending" | "accepted" | "rejected" | "remediated";

export async function updateWorkspaceFlag(
  workspaceId: string,
  flagId: string,
  body: { status?: FlagStatusValue; suggested_fix?: string | null },
): Promise<WorkspaceFlag> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}/flags/${flagId}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data?.detail ? ` — ${data.detail}` : "";
    } catch {
      // ignore
    }
    throw new Error(`Failed to update flag (${res.status})${detail}`);
  }
  return (await res.json()) as WorkspaceFlag;
}
