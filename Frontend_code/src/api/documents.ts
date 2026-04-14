import { apiFetch } from "./client";

export interface ApiDocument {
  id: string;
  workspace_id: string;
  name: string;
  file_type: string;
  size: number;
  pages: number;
  status: string;
  upload_date: string;
}

export async function listDocuments(
  workspaceId: string,
): Promise<ApiDocument[]> {
  const res = await apiFetch(`/api/workspaces/${workspaceId}/documents`);
  if (!res.ok) {
    throw new Error(`Failed to list documents: ${res.status}`);
  }
  return (await res.json()) as ApiDocument[];
}

/** Uploads a single PDF; validates on server and stores under backend/uploads. */
export async function uploadWorkspacePdf(
  workspaceId: string,
  file: File,
): Promise<ApiDocument> {
  const form = new FormData();
  form.append("file", file);

  const res = await apiFetch(
    `/api/workspaces/${workspaceId}/documents/pdf`,
    {
      method: "POST",
      body: form,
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
    throw new Error(`Upload failed (${res.status})${detail}`);
  }

  return (await res.json()) as ApiDocument;
}
