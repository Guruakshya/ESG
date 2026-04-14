import AppLayout from "../../components/AppLayout";
import { mockWorkspaces } from "../../data/mockData";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function CrossWorkspaceAnalytics() {
  const data = mockWorkspaces.map((w, index) => ({
    id: w.id,
    name: w.name.split(" ")[0],
    score: w.complianceScore || 0,
    flags: w.flagsCount,
    index: index,
  }));

  return (
    <AppLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">Cross-Workspace Analytics</h1>

        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Compliance Scores Across Workspaces</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid key="grid-compliance" strokeDasharray="3 3" />
              <XAxis key="xaxis-compliance" dataKey="name" />
              <YAxis key="yaxis-compliance" />
              <Tooltip key="tooltip-compliance" />
              <Bar key="bar-compliance" dataKey="score" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Total Flags by Workspace</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid key="grid-flags" strokeDasharray="3 3" />
              <XAxis key="xaxis-flags" dataKey="name" />
              <YAxis key="yaxis-flags" />
              <Tooltip key="tooltip-flags" />
              <Bar key="bar-flags" dataKey="flags" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </AppLayout>
  );
}