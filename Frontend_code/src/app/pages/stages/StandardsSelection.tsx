import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import AppLayout from "../../components/AppLayout";
import { Check, Info, Lock } from "lucide-react";
import { ESRS_DISCLOSURES } from "../../data/esgMappings";
import {
  fetchApplicableStandards,
  type ApplicableStandards,
} from "../../../api/esg";
import {
  getWorkspace,
  getWorkspaceStandards,
  syncStandardsSelection,
} from "../../../api/workspaces";
import { startWorkspaceAnalysis } from "../../../api/analysis";

export default function StandardsSelection() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [proceeding, setProceeding] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [workspace, setWorkspace] = useState<Awaited<
    ReturnType<typeof getWorkspace>
  > | null>(null);
  const [applicable, setApplicable] = useState<ApplicableStandards | null>(null);
  const [selectedStandards, setSelectedStandards] = useState<string[]>([]);

  const [viewMode, setViewMode] = useState<"categories" | "details">("categories");
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);

  useEffect(() => {
    if (!workspaceId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      setLoadError(null);
      setLoading(true);
      try {
        const w = await getWorkspace(workspaceId);
        const [stdRows, appl] = await Promise.all([
          getWorkspaceStandards(workspaceId),
          fetchApplicableStandards(w.country, w.sectors, w.industries),
        ]);
        if (cancelled) return;
        setWorkspace(w);
        setApplicable(appl);
        const nationalId = appl.national_standard
          ? `national-${w.country.toLowerCase()}`
          : null;
        if (stdRows.length > 0) {
          setSelectedStandards(stdRows.map((s) => s.standard_code));
        } else {
          setSelectedStandards([
            ...appl.auto_selected.map((a) => a.code),
            ...appl.esrs_topics.map((t) => t.code),
            ...(nationalId ? [nationalId] : []),
          ]);
        }
      } catch (e: unknown) {
        if (!cancelled) {
          setLoadError(
            e instanceof Error ? e.message : "Failed to load workspace standards.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const autoSelectedCodes = applicable?.auto_selected.map((a) => a.code) ?? [];
  const nationalId =
    workspace && applicable?.national_standard
      ? `national-${workspace.country.toLowerCase()}`
      : null;
  const nationalLocked = applicable?.national_standard?.is_mandatory ?? false;

  const lockedCodes = [
    ...autoSelectedCodes,
    ...(nationalLocked && nationalId ? [nationalId] : []),
  ];

  const toggleStandard = (id: string) => {
    if (lockedCodes.includes(id)) return;
    setSelectedStandards((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id],
    );
  };

  const handleProceed = async () => {
    if (!workspaceId || selectedStandards.length === 0) return;
    setActionError(null);
    setProceeding(true);
    try {
      await syncStandardsSelection(workspaceId, selectedStandards);
      await startWorkspaceAnalysis(workspaceId);
      navigate(`/workspaces/${workspaceId}/analysis`);
    } catch (e: unknown) {
      setActionError(e instanceof Error ? e.message : "Could not start analysis.");
    } finally {
      setProceeding(false);
    }
  };

  if (loading || !workspace || !applicable) {
    return (
      <AppLayout showWorkspaceSidebar>
        <div className="p-6 max-w-6xl mx-auto">
          <p className="text-gray-600">
            {loadError ?? "Loading standards…"}
          </p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Stage 2: Standards Selection</h1>
          <p className="text-gray-600 mt-1">
            Review and customize ESG standards based on your workspace configuration
          </p>
        </div>

        {actionError && (
          <div className="mb-4 border border-red-200 bg-red-50 text-red-700 rounded-md px-4 py-3">
            {actionError}
          </div>
        )}

        <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Info size={18} className="text-blue-600" />
            Workspace Configuration
          </h2>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Country:</span>
              <p className="font-medium text-gray-900">{workspace.country}</p>
            </div>
            <div>
              <span className="text-gray-600">Sectors:</span>
              <p className="font-medium text-gray-900">{workspace.sectors.join(", ")}</p>
            </div>
            <div>
              <span className="text-gray-600">Industries:</span>
              <p className="font-medium text-gray-900">{workspace.industries.join(", ")}</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end mb-4">
          <div className="inline-flex rounded-md border border-gray-300 bg-white">
            <button
              type="button"
              onClick={() => setViewMode("categories")}
              className={`px-4 py-2 text-sm font-medium ${
                viewMode === "categories"
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              By Category
            </button>
            <button
              type="button"
              onClick={() => setViewMode("details")}
              className={`px-4 py-2 text-sm font-medium border-l border-gray-300 ${
                viewMode === "details"
                  ? "bg-blue-600 text-white"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              Detailed View
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Lock size={18} className="text-blue-600" />
            <h2 className="font-semibold text-gray-900">Auto-Selected Standards (Required)</h2>
          </div>
          <p className="text-sm text-gray-600 mb-4">
            These standards are mandatory and automatically included based on your workspace configuration.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {applicable.auto_selected.map((standard) => (
              <div
                key={standard.code}
                className="flex items-start gap-3 p-4 bg-blue-50 border-2 border-blue-300 rounded-lg"
              >
                <div className="w-6 h-6 rounded border-2 border-blue-500 bg-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Lock size={14} className="text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{standard.name}</h3>
                  <p className="text-sm text-gray-600">{standard.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {applicable.national_standard && nationalId && (
          <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
            <h2 className="font-semibold text-gray-900 mb-4">National ESG Standard</h2>
            <label
              className={`flex items-start gap-4 p-4 border-2 rounded-lg transition-all ${
                nationalLocked ? "cursor-default" : "cursor-pointer"
              } ${
                selectedStandards.includes(nationalId)
                  ? "border-amber-500 bg-amber-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="checkbox"
                checked={selectedStandards.includes(nationalId)}
                onChange={() => toggleStandard(nationalId)}
                disabled={nationalLocked}
                className="sr-only"
              />
              <div
                className={`w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                  selectedStandards.includes(nationalId)
                    ? "border-amber-500 bg-amber-500"
                    : "border-gray-300"
                }`}
              >
                {selectedStandards.includes(nationalId) && (
                  <Check size={16} className="text-white" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-gray-900">
                    {applicable.national_standard.framework_name}
                  </h3>
                  <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-xs rounded-full">
                    {workspace.country}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  National ESG reporting standard applicable for companies in {workspace.country}
                </p>
              </div>
            </label>
          </div>
        )}

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-gray-900">ESRS Topics</h2>
              <p className="text-sm text-gray-600 mt-1">
                Pre-selected based on your industry. You can customize as needed.
              </p>
            </div>
          </div>

          {viewMode === "categories" ? (
            <div className="space-y-6">
              {["Environmental", "Social", "Governance"].map((category) => {
                const topicsInCategory = applicable.esrs_topics.filter(
                  (t) => t.category === category,
                );
                if (topicsInCategory.length === 0) return null;

                return (
                  <div key={category}>
                    <h3 className="text-sm font-semibold text-gray-700 uppercase mb-3">
                      {category}
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {topicsInCategory.map((topic) => (
                        <label
                          key={topic.code}
                          className={`flex items-start gap-4 p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            selectedStandards.includes(topic.code)
                              ? "border-purple-500 bg-purple-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={selectedStandards.includes(topic.code)}
                            onChange={() => toggleStandard(topic.code)}
                            className="sr-only"
                          />
                          <div
                            className={`w-6 h-6 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                              selectedStandards.includes(topic.code)
                                ? "border-purple-500 bg-purple-500"
                                : "border-gray-300"
                            }`}
                          >
                            {selectedStandards.includes(topic.code) && (
                              <Check size={16} className="text-white" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="px-2 py-0.5 bg-purple-600 text-white text-xs rounded font-medium">
                                {topic.code}
                              </span>
                              <h3 className="font-semibold text-gray-900 text-sm">{topic.name}</h3>
                            </div>
                            {ESRS_DISCLOSURES[
                              topic.code.replace(" (Financed)", "").replace("-7", "")
                            ] && (
                              <p className="text-xs text-gray-600 mt-1">
                                {ESRS_DISCLOSURES[
                                  topic.code.replace(" (Financed)", "").replace("-7", "")
                                ]?.requirements.length ?? 0}{" "}
                                disclosure requirements
                              </p>
                            )}
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {applicable.esrs_topics.map((topic) => {
                const topicKey = topic.code.replace(" (Financed)", "").replace("-7", "");
                const disclosures = ESRS_DISCLOSURES[topicKey];
                const isExpanded = expandedTopic === topic.code;

                return (
                  <div key={topic.code} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div
                      className={`flex items-start gap-4 p-4 cursor-pointer transition-all ${
                        selectedStandards.includes(topic.code)
                          ? "bg-purple-50 border-b border-purple-200"
                          : "bg-white hover:bg-gray-50"
                      }`}
                      onClick={() => setExpandedTopic(isExpanded ? null : topic.code)}
                    >
                      <input
                        type="checkbox"
                        checked={selectedStandards.includes(topic.code)}
                        onChange={(e) => {
                          e.stopPropagation();
                          toggleStandard(topic.code);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-500 mt-0.5"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 bg-purple-600 text-white text-xs rounded font-medium">
                            {topic.code}
                          </span>
                          <h3 className="font-semibold text-gray-900">{topic.name}</h3>
                          <span className="text-xs text-gray-500">({topic.category})</span>
                        </div>
                        {disclosures && (
                          <p className="text-sm text-gray-600">
                            {disclosures.requirements.length} disclosure requirements
                            <span className="ml-2 text-blue-600">
                              {isExpanded ? "▼" : "▶"} Click to {isExpanded ? "hide" : "view"} details
                            </span>
                          </p>
                        )}
                      </div>
                    </div>

                    {isExpanded && disclosures && (
                      <div className="bg-gray-50 p-4 border-t border-gray-200">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3">
                          Disclosure Requirements:
                        </h4>
                        <div className="space-y-2">
                          {disclosures.requirements.map((req) => (
                            <div key={req.code} className="flex items-start gap-2 text-sm">
                              <span className="px-2 py-0.5 bg-gray-200 text-gray-700 rounded text-xs font-mono whitespace-nowrap">
                                {req.code}
                              </span>
                              <span className="text-gray-700">{req.title}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">
                <strong>Total Selected:</strong> {selectedStandards.length} standards
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {autoSelectedCodes.length} auto-selected (required) •{" "}
                {Math.max(0, selectedStandards.length - autoSelectedCodes.length)} other
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-600">
                These standards will be used for AI gap analysis in Stage 3
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate(`/workspaces/${workspaceId}`)}
            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => void handleProceed()}
            disabled={selectedStandards.length === 0 || proceeding}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {proceeding ? "Starting analysis…" : "Proceed to Analysis →"}
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
