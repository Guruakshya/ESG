import type { WorkspaceFlag } from "../api/flags";

export function countFlagsBySeverity(flags: WorkspaceFlag[]) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  for (const f of flags) {
    const s = f.severity as keyof typeof counts;
    if (s in counts) counts[s] += 1;
  }
  return counts;
}

/** Heuristic when API has not stored compliance_score yet. */
export function deriveComplianceScoreFromFlags(flags: WorkspaceFlag[]): number {
  if (flags.length === 0) return 100;
  const { critical, high, medium, low } = countFlagsBySeverity(flags);
  const penalty = critical * 8 + high * 5 + medium * 3 + low * 1.5;
  return Math.max(0, Math.min(100, Math.round(100 - Math.min(55, penalty))));
}

export function complianceScoreDisplay(
  stored: number | null | undefined,
  flags: WorkspaceFlag[],
): number {
  if (stored != null && !Number.isNaN(Number(stored))) {
    return Math.round(Number(stored));
  }
  return deriveComplianceScoreFromFlags(flags);
}
