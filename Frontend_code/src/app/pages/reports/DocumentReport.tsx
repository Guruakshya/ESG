import AppLayout from "../../components/AppLayout";

export default function DocumentReport() {
  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900">Document Report</h1>
        <p className="text-gray-600 mt-1">Detailed analysis of a specific document</p>
      </div>
    </AppLayout>
  );
}
