import { useNavigate, useParams } from "react-router";
import AppLayout from "../../components/AppLayout";
import { ArrowLeft } from "lucide-react";

export default function FAQArticle() {
  const navigate = useNavigate();
  const { articleId } = useParams();

  return (
    <AppLayout>
      <div className="p-6 max-w-4xl mx-auto">
        <button
          onClick={() => navigate("/faq")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={20} />
          Back to Help Center
        </button>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">Getting Started</span>
          <h1 className="text-3xl font-bold text-gray-900 mt-4 mb-6">
            How do I create a new workspace?
          </h1>
          
          <div className="prose max-w-none">
            <p className="text-gray-700 mb-4">
              Creating a new workspace is simple and allows you to manage ESG compliance for a specific client company.
            </p>
            
            <h3 className="text-xl font-semibold text-gray-900 mt-6 mb-3">Steps:</h3>
            <ol className="list-decimal list-inside space-y-2 text-gray-700">
              <li>Navigate to the Workspaces page from the main menu</li>
              <li>Click the "Create Workspace" button in the top right</li>
              <li>Fill in the company details including name, country, sectors, industries, and year</li>
              <li>Click "Create Workspace" to finish</li>
            </ol>

            <p className="text-gray-700 mt-6">
              Once created, you can start uploading documents and begin the compliance analysis workflow.
            </p>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-sm text-gray-600">Was this article helpful?</p>
            <div className="flex gap-2 mt-2">
              <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-sm">
                Yes
              </button>
              <button className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 text-sm">
                No
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}