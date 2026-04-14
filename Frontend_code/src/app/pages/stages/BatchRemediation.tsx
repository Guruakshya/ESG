import AppLayout from "../../components/AppLayout";

export default function BatchRemediation() {
  return (
    <AppLayout showWorkspaceSidebar>
      <div className="p-6">
        <h1 className="text-3xl font-bold text-gray-900">Batch Remediation</h1>
        <p className="text-gray-600 mt-1">Approve multiple remediations at once</p>
      </div>
    </AppLayout>
  );
}
