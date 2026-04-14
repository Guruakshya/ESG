import { apiFetch } from "./client";

export async function startWorkspaceAnalysis(workspaceId: string): Promise<void> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}/analyze`, {
    method: "POST",
    body: "{}",
  });
  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data?.detail ? ` — ${data.detail}` : "";
    } catch {
      // ignore
    }
    throw new Error(`Analysis could not start (${res.status})${detail}`);
  }
}
