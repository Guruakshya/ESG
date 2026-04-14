import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import AppLayout from "../../components/AppLayout";
import { Loader2 } from "lucide-react";
import { getWorkspace } from "../../../api/workspaces";

const POLL_MS = 2000;

export default function AnalysisProgress() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState(
    "Please wait while we analyze your documents against the selected standards…",
  );

  useEffect(() => {
    if (!workspaceId) return;

    let cancelled = false;
    const started = Date.now();

    const tick = async () => {
      try {
        const ws = await getWorkspace(workspaceId);
        if (cancelled) return;
        // Analysis clears compliance_score when the job starts; gemini sets it again when finished (stage stays 3).
        const analysisFinished =
          ws.compliance_score !== null && ws.compliance_score !== undefined;
        if (analysisFinished || ws.stage >= 4) {
          navigate(`/workspaces/${workspaceId}/flags`);
          return;
        }
        const elapsed = Date.now() - started;
        if (elapsed > 15 * 60 * 1000) {
          navigate(`/workspaces/${workspaceId}/flags`);
          return;
        }
      } catch {
        if (!cancelled) {
          setMessage("Could not check analysis status. Try opening results in a moment.");
        }
      }
    };

    void tick();
    const interval = setInterval(() => void tick(), POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [navigate, workspaceId]);

  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Stage 3: AI Analysis</h1>
          <p className="text-gray-600 mt-1">
            Google Gemini is analyzing your PDFs against the selected standards
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Loader2 className="text-blue-600 animate-spin" size={40} />
          </div>

          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Analysis in Progress</h2>
          <p className="text-gray-600 mb-8">{message}</p>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <p className="text-sm text-gray-600">
              This may take several minutes depending on document size and number of standards.
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
