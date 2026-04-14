import { apiFetch } from "./client";

export interface ApplicableStandards {
  national_standard: {
    country: string;
    framework_name: string;
    full_name: string | null;
    is_mandatory: boolean;
    is_active: boolean;
  } | null;
  auto_selected: Array<{
    id: string;
    code: string;
    name: string;
    description: string | null;
  }>;
  esrs_topics: Array<{
    id: string;
    code: string;
    name: string;
    category: string;
  }>;
}

export async function fetchApplicableStandards(
  country: string,
  sectors: string[],
  industries: string[],
): Promise<ApplicableStandards> {
  const params = new URLSearchParams();
  params.set("country", country);
  sectors.forEach((s) => params.append("sectors", s));
  industries.forEach((i) => params.append("industries", i));
  const res = await apiFetch(
    `/api/esg/applicable-standards?${params.toString()}`,
    { method: "POST" },
  );
  if (!res.ok) {
    throw new Error(`Failed to load applicable standards: ${res.status}`);
  }
  return (await res.json()) as ApplicableStandards;
}
