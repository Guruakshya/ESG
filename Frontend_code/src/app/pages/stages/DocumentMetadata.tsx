import { useNavigate, useParams } from "react-router";
import AppLayout from "../../components/AppLayout";

export default function DocumentMetadata() {
  const { workspaceId } = useParams();
  const navigate = useNavigate();

  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6 max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Document Metadata</h1>
          <p className="text-gray-600 mt-1">Confirm document information</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <p className="text-gray-600 mb-6">Document metadata confirmation screen</p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate(`/workspaces/${workspaceId}/upload`)}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors"
            >
              Back
            </button>
            <button
              onClick={() => navigate(`/workspaces/${workspaceId}/documents`)}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Confirm & Continue
            </button>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
