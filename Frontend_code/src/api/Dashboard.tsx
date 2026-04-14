import React, { useEffect, useState } from "react";
import { login } from "../api/auth";
import {
  listWorkspaces,
  createWorkspace,
  type Workspace,
} from "../api/workspaces";

export const Dashboard: React.FC = () => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Example: auto-login with hardcoded creds for local dev
  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        // TODO: replace with real login form
        await login("euroland@gmail.com", "euro123");
        const ws = await listWorkspaces();
        setWorkspaces(ws);
      } catch (e: any) {
        setError(e.message ?? "Something went wrong");
      } finally {
        setLoading(false);
      }
    };
    void init();
  }, []);

  const handleCreate = async () => {
    try {
      setLoading(true);
      const newWs = await createWorkspace({
        company_name: "Red Bull GmbH",
        country: "Austria",
        sectors: ["Consumer Goods"],
        industries: ["Appliance Manufacturing"],
        year: "2024",
        registration_number: "AT-RED-BULL-01",
      });
      setWorkspaces((prev) => [newWs, ...prev]);
    } catch (e: any) {
      setError(e.message ?? "Create failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading && workspaces.length === 0) return <div>Loading…</div>;
  if (error) return <div style={{ color: "red" }}>{error}</div>;

  return (
    <div>
      <h1>Workspaces</h1>
      <button onClick={handleCreate}>Create sample workspace</button>
      <ul>
        {workspaces.map((w) => (
          <li key={w.id}>
            {w.name} – {w.country} – stage {w.stage}
          </li>
        ))}
      </ul>
    </div>
  );
};