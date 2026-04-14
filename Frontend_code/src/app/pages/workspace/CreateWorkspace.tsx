import { useState } from "react";
import { useNavigate } from "react-router";
import AppLayout from "../../components/AppLayout";
import { ArrowLeft, X, Info } from "lucide-react";
import { createWorkspace } from "../../../api/workspaces";
import {
  SECTORS,
  SECTOR_INDUSTRY_ESRS_MAPPING,
  EU_COUNTRIES,
  COUNTRY_STANDARDS,
  getApplicableStandards,
  ESRS_TOPICS,
} from "../../data/esgMappings";

export default function CreateWorkspace() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    companyName: "",
    country: "",
    sectors: [] as string[],
    industries: [] as string[],
    year: "2025",
    registrationNumber: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    // Validate that at least one sector and industry is selected
    if (formData.sectors.length === 0 || formData.industries.length === 0) {
      return;
    }

    try {
      setSubmitting(true);
      const ws = await createWorkspace({
        company_name: formData.companyName,
        country: formData.country,
        sectors: formData.sectors,
        industries: formData.industries,
        year: formData.year,
        registration_number: formData.registrationNumber || null,
      });

      navigate(`/workspaces/${ws.id}`);
    } catch (err: any) {
      setError(err?.message ?? "Failed to create workspace.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSector = (sector: string) => {
    setFormData((prev) => ({
      ...prev,
      sectors: prev.sectors.includes(sector)
        ? prev.sectors.filter((s) => s !== sector)
        : [...prev.sectors, sector],
    }));
  };

  const toggleIndustry = (industry: string) => {
    setFormData((prev) => ({
      ...prev,
      industries: prev.industries.includes(industry)
        ? prev.industries.filter((i) => i !== industry)
        : [...prev.industries, industry],
    }));
  };

  const removeSector = (sector: string) => {
    setFormData((prev) => ({
      ...prev,
      sectors: prev.sectors.filter((s) => s !== sector),
    }));
  };

  const removeIndustry = (industry: string) => {
    setFormData((prev) => ({
      ...prev,
      industries: prev.industries.filter((i) => i !== industry),
    }));
  };

  // Get all available industries based on selected sectors
  const availableIndustries = formData.sectors.flatMap((sector) => {
    const sectorData = SECTOR_INDUSTRY_ESRS_MAPPING[sector];
    return sectorData ? Object.keys(sectorData.industries) : [];
  });

  // Get applicable standards including ESRS topics with descriptions
  const applicableStandards = getApplicableStandards(
    formData.country,
    formData.sectors,
    formData.industries
  );

  return (
    <AppLayout>
      <div className="p-6 max-w-3xl mx-auto">
        <button
          onClick={() => navigate("/workspaces")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={20} />
          Back to Workspaces
        </button>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Create New Workspace</h1>
          <p className="text-gray-600 mb-6">
            Set up a dedicated workspace for a client company
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="border border-red-200 bg-red-50 text-red-700 rounded-md px-4 py-3">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company Name *
              </label>
              <input
                type="text"
                required
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                placeholder="e.g., Acme Corporation"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country *
                </label>
                <select
                  required
                  value={formData.country}
                  onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select country</option>
                  {EU_COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reporting Year *
                </label>
                <select
                  required
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                </select>
              </div>
            </div>

            {/* Sectors Multi-Select */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sectors * <span className="text-gray-500 text-xs">(Select one or more)</span>
              </label>
              
              {/* Selected Sectors */}
              {formData.sectors.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.sectors.map((sector) => (
                    <span
                      key={sector}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                    >
                      {sector}
                      <button
                        type="button"
                        onClick={() => removeSector(sector)}
                        className="hover:bg-blue-200 rounded-full p-0.5"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Sector Selection Grid */}
              <div className="border border-gray-300 rounded-md p-3 bg-gray-50 max-h-48 overflow-y-auto">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {SECTORS.map((sector) => (
                    <label
                      key={sector}
                      className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-white transition-colors ${
                        formData.sectors.includes(sector) ? "bg-blue-50 border border-blue-300" : "bg-white border border-gray-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.sectors.includes(sector)}
                        onChange={() => toggleSector(sector)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{sector}</span>
                    </label>
                  ))}
                </div>
              </div>
              {formData.sectors.length === 0 && (
                <p className="text-xs text-red-600 mt-1">Please select at least one sector</p>
              )}
            </div>

            {/* Industries Multi-Select */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Industries * <span className="text-gray-500 text-xs">(Select one or more)</span>
              </label>
              
              {/* Selected Industries */}
              {formData.industries.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {formData.industries.map((industry) => (
                    <span
                      key={industry}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                    >
                      {industry}
                      <button
                        type="button"
                        onClick={() => removeIndustry(industry)}
                        className="hover:bg-green-200 rounded-full p-0.5"
                      >
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Show message if no sectors selected */}
              {formData.sectors.length === 0 ? (
                <div className="border border-gray-300 rounded-md p-4 bg-gray-50 text-center">
                  <p className="text-sm text-gray-600">
                    Please select at least one sector first to see available industries
                  </p>
                </div>
              ) : (
                <>
                  {/* Industry Selection Grid */}
                  <div className="border border-gray-300 rounded-md p-3 bg-gray-50 max-h-48 overflow-y-auto">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {formData.sectors.flatMap((sector) => {
                        const sectorData = SECTOR_INDUSTRY_ESRS_MAPPING[sector];
                        return Object.keys(sectorData.industries).map((industry) => (
                          <label
                            key={industry}
                            className={`flex items-center gap-2 p-2 rounded cursor-pointer hover:bg-white transition-colors ${
                              formData.industries.includes(industry) ? "bg-green-50 border border-green-300" : "bg-white border border-gray-200"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={formData.industries.includes(industry)}
                              onChange={() => toggleIndustry(industry)}
                              className="w-4 h-4 text-green-600 rounded focus:ring-2 focus:ring-green-500"
                            />
                            <span className="text-sm text-gray-700">{industry}</span>
                          </label>
                        ));
                      })}
                    </div>
                  </div>
                  {formData.industries.length === 0 && (
                    <p className="text-xs text-red-600 mt-1">Please select at least one industry</p>
                  )}
                </>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company Registration Number
              </label>
              <input
                type="text"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                placeholder="Optional"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* National Standard Display */}
            {formData.country && applicableStandards.nationalStandard && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <Info size={20} className="text-amber-600 mt-0.5" />
                  <div>
                    <h3 className="font-medium text-gray-900 mb-1">
                      National ESG Standard
                    </h3>
                    <p className="text-sm text-gray-700">
                      <strong>{formData.country}</strong> requires compliance with: <strong>{applicableStandards.nationalStandard}</strong>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ESRS Primary Display with Descriptions */}
            {applicableStandards.esrsTopics.length > 0 && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                  <Info size={18} className="text-purple-600" />
                  ESRS Primary Topics
                </h3>
                <p className="text-sm text-gray-700 mb-4">
                  Based on your selected industries, the following ESRS topics are applicable:
                </p>
                
                {/* Group by category */}
                {["Environmental", "Social", "Governance"].map((category) => {
                  const topicsInCategory = applicableStandards.esrsTopics.filter(
                    (t) => t.category === category
                  );
                  if (topicsInCategory.length === 0) return null;
                  
                  return (
                    <div key={category} className="mb-3 last:mb-0">
                      <h4 className="text-xs font-semibold text-gray-600 uppercase mb-2">
                        {category}
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {topicsInCategory.map((topic) => (
                          <div
                            key={topic.code}
                            className="flex items-start gap-2 p-2 bg-white rounded border border-purple-200"
                          >
                            <span className="px-2 py-0.5 bg-purple-600 text-white rounded text-xs font-medium whitespace-nowrap">
                              {topic.code}
                            </span>
                            <span className="text-sm text-gray-700">{topic.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Auto-selected Standards */}
            {applicableStandards.esrsTopics.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">
                  Auto-Selected Standards
                </h3>
                <p className="text-sm text-gray-700 mb-3">
                  The following standards will be automatically included:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {applicableStandards.autoSelected.map((standard) => (
                    <div
                      key={standard.id}
                      className="flex items-center gap-2 p-2 bg-white rounded border border-blue-200"
                    >
                      <span className="text-sm font-medium text-gray-900">{standard.name}</span>
                      <span className="text-xs text-gray-600">• {standard.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">What happens next?</h3>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• A dedicated workspace will be created for this company</li>
                <li>• You can upload documents in Stage 1</li>
                <li>• Select applicable ESG standards in Stage 2</li>
                <li>• AI will analyze documents in Stage 3</li>
                <li>• Review and approve remediations in Stage 4</li>
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => navigate("/workspaces")}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? "Creating..." : "Create Workspace"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}