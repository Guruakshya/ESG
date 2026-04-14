import { apiFetch } from "./client";

export interface Workspace {
  id: string;
  name: string;
  company: string;
  country: string;
  sectors: string[];
  industries: string[];
  year: string;
  registration_number?: string | null;
  status: string;
  stage: number;
  documents_count: number;
  flags_count: number;
  remediations_count: number;
  compliance_score?: number | null;
  created_at?: string;
  last_accessed: string;
}

export interface CreateWorkspacePayload {
  company_name: string;
  country: string;
  sectors: string[];
  industries: string[];
  year: string;
  registration_number?: string | null;
}

export async function listWorkspaces(): Promise<Workspace[]> {
  const res = await apiFetch("/api/workspaces");
  if (!res.ok) {
    throw new Error(`Failed to list workspaces: ${res.status}`);
  }
  return (await res.json()) as Workspace[];
}

export async function getWorkspace(workspaceId: string): Promise<Workspace> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}`);
  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data?.detail ? ` - ${data.detail}` : "";
    } catch {
      // ignore json parse errors
    }
    throw new Error(`Failed to get workspace: ${res.status}${detail}`);
  }
  return (await res.json()) as Workspace;
}

export interface WorkspaceUpdatePayload {
  name?: string | null;
  status?: string | null;
  stage?: number | null;
}

export async function updateWorkspace(
  workspaceId: string,
  payload: WorkspaceUpdatePayload,
): Promise<Workspace> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data?.detail ? ` — ${data.detail}` : "";
    } catch {
      // ignore
    }
    throw new Error(`Could not update workspace (${res.status})${detail}`);
  }
  return (await res.json()) as Workspace;
}

export async function createWorkspace(
  payload: CreateWorkspacePayload,
): Promise<Workspace> {
  const res = await apiFetch("/api/workspaces", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`Failed to create workspace: ${res.status}`);
  }

  return (await res.json()) as Workspace;
}

export interface WorkspaceStandardRow {
  id: string;
  standard_code: string;
  standard_name: string;
  category: string;
  is_auto_selected: boolean;
  is_locked: boolean;
}

export async function getWorkspaceStandards(
  workspaceId: string,
): Promise<WorkspaceStandardRow[]> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}/standards`);
  if (!res.ok) {
    throw new Error(`Failed to load workspace standards: ${res.status}`);
  }
  return (await res.json()) as WorkspaceStandardRow[];
}

export async function syncStandardsSelection(
  workspaceId: string,
  selected_codes: string[],
): Promise<void> {
  const res = await apiFetch(
    `/api/workspaces/${workspaceId}/standards/selection`,
    {
      method: "PUT",
      body: JSON.stringify({ selected_codes }),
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
    throw new Error(`Could not save standards (${res.status})${detail}`);
  }
}