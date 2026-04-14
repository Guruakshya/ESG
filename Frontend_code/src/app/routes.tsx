import { createBrowserRouter } from "react-router";
import Root from "./Root";
import Registration from "./pages/auth/Registration";
import EmailVerification from "./pages/auth/EmailVerification";
import Login from "./pages/auth/Login";
import MFAChallenge from "./pages/auth/MFAChallenge";
import PasswordResetRequest from "./pages/auth/PasswordResetRequest";
import NewPassword from "./pages/auth/NewPassword";
import MainDashboard from "./pages/MainDashboard";
import UserProfile from "./pages/user/UserProfile";
import TeamManagement from "./pages/user/TeamManagement";
import Subscription from "./pages/billing/Subscription";
import WorkspaceHub from "./pages/workspace/WorkspaceHub";
import CreateWorkspace from "./pages/workspace/CreateWorkspace";
import WorkspaceDashboard from "./pages/workspace/WorkspaceDashboard";
import DocumentUpload from "./pages/stages/DocumentUpload";
import DocumentMetadata from "./pages/stages/DocumentMetadata";
import DocumentLibrary from "./pages/stages/DocumentLibrary";
import StandardsSelection from "./pages/stages/StandardsSelection";
import AnalysisProgress from "./pages/stages/AnalysisProgress";
import FlagResults from "./pages/stages/FlagResults";
import FlagDetail from "./pages/stages/FlagDetail";
import RemediationReview from "./pages/stages/RemediationReview";
import BatchRemediation from "./pages/stages/BatchRemediation";
import WorkspaceReport from "./pages/reports/WorkspaceReport";
import DocumentReport from "./pages/reports/DocumentReport";
import CrossWorkspaceAnalytics from "./pages/reports/CrossWorkspaceAnalytics";
import ExportReport from "./pages/reports/ExportReport";
import OrganisationSettings from "./pages/settings/OrganisationSettings";
import AIConfiguration from "./pages/settings/AIConfiguration";
import NotificationSettings from "./pages/settings/NotificationSettings";
import SecuritySettings from "./pages/settings/SecuritySettings";
import FAQSearch from "./pages/faq/FAQSearch";
import FAQArticle from "./pages/faq/FAQArticle";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Login },
      { path: "register", Component: Registration },
      { path: "verify-email", Component: EmailVerification },
      { path: "mfa", Component: MFAChallenge },
      { path: "password-reset", Component: PasswordResetRequest },
      { path: "new-password", Component: NewPassword },
      { path: "dashboard", Component: MainDashboard },
      { path: "profile", Component: UserProfile },
      { path: "team", Component: TeamManagement },
      { path: "subscription", Component: Subscription },
      { path: "workspaces", Component: WorkspaceHub },
      { path: "workspaces/create", Component: CreateWorkspace },
      { path: "workspaces/:workspaceId", Component: WorkspaceDashboard },
      { path: "workspaces/:workspaceId/upload", Component: DocumentUpload },
      { path: "workspaces/:workspaceId/metadata", Component: DocumentMetadata },
      { path: "workspaces/:workspaceId/documents", Component: DocumentLibrary },
      { path: "workspaces/:workspaceId/standards", Component: StandardsSelection },
      { path: "workspaces/:workspaceId/analysis", Component: AnalysisProgress },
      { path: "workspaces/:workspaceId/flags", Component: FlagResults },
      { path: "workspaces/:workspaceId/flags/:flagId", Component: FlagDetail },
      { path: "workspaces/:workspaceId/remediation", Component: RemediationReview },
      { path: "workspaces/:workspaceId/batch-remediation", Component: BatchRemediation },
      { path: "workspaces/:workspaceId/report", Component: WorkspaceReport },
      { path: "workspaces/:workspaceId/document-report/:documentId", Component: DocumentReport },
      { path: "analytics", Component: CrossWorkspaceAnalytics },
      { path: "export", Component: ExportReport },
      { path: "settings/organisation", Component: OrganisationSettings },
      { path: "settings/ai", Component: AIConfiguration },
      { path: "settings/notifications", Component: NotificationSettings },
      { path: "settings/security", Component: SecuritySettings },
      { path: "faq", Component: FAQSearch },
      { path: "faq/:articleId", Component: FAQArticle },
    ],
  },
]);
