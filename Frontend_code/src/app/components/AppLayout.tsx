import { ReactNode, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router";
import { 
  LayoutDashboard, 
  FolderOpen, 
  Settings, 
  HelpCircle, 
  Bell, 
  User, 
  ChevronDown,
  Menu,
  X
} from "lucide-react";
import { listWorkspaces, type Workspace } from "../../api/workspaces";

interface AppLayoutProps {
  children: ReactNode;
  showWorkspaceSidebar?: boolean;
}

export default function AppLayout({ children, showWorkspaceSidebar }: AppLayoutProps) {
  const navigate = useNavigate();
  const { workspaceId } = useParams();
  const location = useLocation();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showWorkspaceSwitcher, setShowWorkspaceSwitcher] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const ws = await listWorkspaces();
        setWorkspaces(ws);
      } catch {
        // Not logged in / backend unavailable; keep empty list.
        setWorkspaces([]);
      }
    };

    void load();
  }, [workspaceId, location.pathname]);

  const currentWorkspace = useMemo(
    () => (workspaceId ? workspaces.find((w) => w.id === workspaceId) : null),
    [workspaceId, workspaces],
  );

  const globalNavItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: FolderOpen, label: "Workspaces", path: "/workspaces" },
    { icon: Settings, label: "Settings", path: "/settings/organisation" },
    { icon: HelpCircle, label: "FAQ", path: "/faq" },
  ];

  const workspaceNavItems = currentWorkspace ? [
    { label: "Dashboard", path: `/workspaces/${workspaceId}` },
    { label: "Stage 1: Documents", path: `/workspaces/${workspaceId}/documents` },
    { label: "Stage 2: Standards", path: `/workspaces/${workspaceId}/standards` },
    { label: "Stage 3: Analysis", path: `/workspaces/${workspaceId}/flags` },
    { label: "Stage 4: Remediation", path: `/workspaces/${workspaceId}/remediation` },
    { label: "Reports", path: `/workspaces/${workspaceId}/report` },
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 h-16">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-gray-100 rounded-md"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h1 className="text-xl font-bold text-blue-600">ESRA</h1>
            
            {currentWorkspace && (
              <div className="relative">
                <button
                  onClick={() => setShowWorkspaceSwitcher(!showWorkspaceSwitcher)}
                  className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  <span className="font-medium text-sm">{currentWorkspace.name}</span>
                  <ChevronDown size={16} />
                </button>
                
                {showWorkspaceSwitcher && (
                  <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-lg">
                    <div className="p-2 border-b border-gray-200">
                      <p className="text-xs font-semibold text-gray-500 px-2 py-1">SWITCH WORKSPACE</p>
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                      {workspaces.map((ws) => (
                        <button
                          key={ws.id}
                          onClick={() => {
                            navigate(`/workspaces/${ws.id}`);
                            setShowWorkspaceSwitcher(false);
                          }}
                          className={`w-full text-left px-3 py-2 hover:bg-gray-50 transition-colors ${
                            ws.id === workspaceId ? "bg-blue-50" : ""
                          }`}
                        >
                          <div className="font-medium text-sm">{ws.name}</div>
                          <div className="text-xs text-gray-500">{ws.country} • Stage {ws.stage}</div>
                        </button>
                      ))}
                    </div>
                    <div className="p-2 border-t border-gray-200">
                      <button
                        onClick={() => {
                          navigate("/workspaces");
                          setShowWorkspaceSwitcher(false);
                        }}
                        className="w-full text-left px-2 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded"
                      >
                        View All Workspaces
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-100 rounded-md relative">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-md"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                  JS
                </div>
                <ChevronDown size={16} />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg">
                  <button
                    onClick={() => {
                      navigate("/profile");
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50"
                  >
                    My Profile
                  </button>
                  <button
                    onClick={() => {
                      navigate("/team");
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50"
                  >
                    Team Management
                  </button>
                  <button
                    onClick={() => {
                      navigate("/subscription");
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50"
                  >
                    Subscription
                  </button>
                  <div className="border-t border-gray-200 my-1"></div>
                  <button
                    onClick={() => navigate("/")}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-600"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stage Indicators for Workspace */}
        {currentWorkspace && (
          <div className="border-t border-gray-200 bg-gray-50 px-4 py-2">
            <div className="flex items-center gap-4 text-sm">
              {[1, 2, 3, 4].map((stage) => (
                <div
                  key={stage}
                  className={`flex items-center gap-1 ${
                    stage <= (currentWorkspace.stage || 0)
                      ? "text-green-600 font-medium"
                      : "text-gray-400"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs ${
                      stage < (currentWorkspace.stage || 0)
                        ? "bg-green-600 text-white"
                        : stage === currentWorkspace.stage
                        ? "bg-blue-600 text-white"
                        : "bg-gray-300 text-gray-600"
                    }`}
                  >
                    {stage < (currentWorkspace.stage || 0) ? "✓" : stage}
                  </div>
                  <span className="hidden sm:inline">
                    Stage {stage}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      <div className="flex">
        {/* Sidebar */}
        {(sidebarOpen || window.innerWidth >= 1024) && (
          <aside className="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-4rem)] fixed lg:sticky top-16 z-40">
            <nav className="p-4 space-y-1">
              {showWorkspaceSidebar && currentWorkspace ? (
                <>
                  <div className="text-xs font-semibold text-gray-500 px-2 py-1 mb-2">
                    {currentWorkspace.name.toUpperCase()}
                  </div>
                  {workspaceNavItems.map((item) => (
                    <button
                      key={item.path}
                      onClick={() => navigate(item.path)}
                      className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-100 transition-colors text-sm"
                    >
                      {item.label}
                    </button>
                  ))}
                  <div className="border-t border-gray-200 my-2"></div>
                  <button
                    onClick={() => navigate("/workspaces")}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-100 transition-colors text-sm text-gray-600"
                  >
                    ← All Workspaces
                  </button>
                  <button
                    onClick={() => navigate("/settings/organisation")}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-100 transition-colors text-sm text-gray-600"
                  >
                    Settings
                  </button>
                  <button
                    onClick={() => navigate("/faq")}
                    className="w-full text-left px-3 py-2 rounded-md hover:bg-gray-100 transition-colors text-sm text-gray-600"
                  >
                    FAQ
                  </button>
                </>
              ) : (
                globalNavItems.map((item) => (
                  <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                  >
                    <item.icon size={20} />
                    <span>{item.label}</span>
                  </button>
                ))
              )}
            </nav>
          </aside>
        )}

        {/* Main Content */}
        <main className={`flex-1 ${sidebarOpen && window.innerWidth < 1024 ? 'ml-64' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
}