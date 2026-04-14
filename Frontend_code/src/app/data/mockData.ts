// Mock data for ESRA (ESG Compliance Platform)

export interface User {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Auditor" | "Analyst" | "Viewer" | "Ext. Reviewer";
  mfaEnabled: boolean;
  avatar?: string;
  jobTitle: string;
  phone?: string;
}

export interface Workspace {
  id: string;
  name: string;
  company: string;
  country: string;
  sector: string[];
  industries: string[];
  year: string;
  status: "active" | "completed" | "archived";
  stage: 1 | 2 | 3 | 4;
  documentsCount: number;
  flagsCount: number;
  remediationsCount: number;
  createdAt: string;
  lastAccessed: string;
  complianceScore?: number;
}

export interface Document {
  id: string;
  workspaceId: string;
  name: string;
  type: string;
  size: number;
  uploadDate: string;
  status: "uploaded" | "processing" | "analyzed" | "completed";
  pages: number;
}

export interface Standard {
  id: string;
  name: string;
  category: "EU" | "GRI" | "SASB" | "Custom";
  country?: string;
  description: string;
}

export interface Flag {
  id: string;
  workspaceId: string;
  documentId: string;
  standardId: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  location: string;
  pageNumber: number;
  confidence: number;
  status: "pending" | "accepted" | "rejected" | "remediated";
  suggestedFix?: string;
}

export interface Remediation {
  id: string;
  flagId: string;
  originalText: string;
  suggestedText: string;
  status: "pending" | "approved" | "rejected";
  approvedBy?: string;
  approvedAt?: string;
}

export const currentUser: User = {
  id: "user-1",
  name: "John Smith",
  email: "john@deloitte-esg.eu",
  role: "Auditor",
  mfaEnabled: true,
  jobTitle: "Senior ESG Auditor",
  phone: "+49 30 1234 5678",
};

export const mockWorkspaces: Workspace[] = [
  {
    id: "ws-1",
    name: "Acme Corp 2025",
    company: "Acme Corporation",
    country: "Germany",
    sector: ["Manufacturing"],
    industries: ["Automotive", "Chemicals"],
    year: "2025",
    status: "active",
    stage: 3,
    documentsCount: 3,
    flagsCount: 53,
    remediationsCount: 28,
    createdAt: "2026-02-01",
    lastAccessed: "2026-03-15",
    complianceScore: 72,
  },
  {
    id: "ws-2",
    name: "Beta Industries 2025",
    company: "Beta Industries GmbH",
    country: "France",
    sector: ["Technology"],
    industries: ["Software", "Hardware"],
    year: "2025",
    status: "active",
    stage: 2,
    documentsCount: 1,
    flagsCount: 0,
    remediationsCount: 0,
    createdAt: "2026-02-15",
    lastAccessed: "2026-03-14",
    complianceScore: 0,
  },
  {
    id: "ws-3",
    name: "Gamma SA 2024",
    company: "Gamma SA",
    country: "Spain",
    sector: ["Energy"],
    industries: ["Renewables", "Fossil Fuels"],
    year: "2024",
    status: "completed",
    stage: 4,
    documentsCount: 5,
    flagsCount: 87,
    remediationsCount: 87,
    createdAt: "2026-01-01",
    lastAccessed: "2026-02-28",
    complianceScore: 94,
  },
  {
    id: "ws-4",
    name: "Delta Corp 2025",
    company: "Delta Corporation",
    country: "Netherlands",
    sector: ["Finance"],
    industries: ["Banking", "Insurance"],
    year: "2025",
    status: "active",
    stage: 1,
    documentsCount: 2,
    flagsCount: 0,
    remediationsCount: 0,
    createdAt: "2026-03-01",
    lastAccessed: "2026-03-15",
    complianceScore: 0,
  },
];

export const mockDocuments: Document[] = [
  {
    id: "doc-1",
    workspaceId: "ws-1",
    name: "Annual Report 2025.pdf",
    type: "application/pdf",
    size: 5242880,
    uploadDate: "2026-02-01",
    status: "analyzed",
    pages: 87,
  },
  {
    id: "doc-2",
    workspaceId: "ws-1",
    name: "Sustainability Report 2025.pdf",
    type: "application/pdf",
    size: 3145728,
    uploadDate: "2026-02-01",
    status: "analyzed",
    pages: 54,
  },
  {
    id: "doc-3",
    workspaceId: "ws-1",
    name: "ESG Disclosures.pdf",
    type: "application/pdf",
    size: 2097152,
    uploadDate: "2026-02-02",
    status: "analyzed",
    pages: 32,
  },
];

export const mockStandards: Standard[] = [
  {
    id: "std-1",
    name: "CSRD (Corporate Sustainability Reporting Directive)",
    category: "EU",
    country: "EU",
    description: "EU mandatory sustainability reporting standard",
  },
  {
    id: "std-2",
    name: "ESRS (European Sustainability Reporting Standards)",
    category: "EU",
    country: "EU",
    description: "Technical standards for CSRD compliance",
  },
  {
    id: "std-3",
    name: "Germany - National ESG Requirements",
    category: "EU",
    country: "Germany",
    description: "Germany-specific ESG requirements",
  },
  {
    id: "std-4",
    name: "GRI Standards",
    category: "GRI",
    description: "Global Reporting Initiative standards",
  },
  {
    id: "std-5",
    name: "SASB Standards",
    category: "SASB",
    description: "Sustainability Accounting Standards Board",
  },
];

export const mockFlags: Flag[] = [
  {
    id: "flag-1",
    workspaceId: "ws-1",
    documentId: "doc-1",
    standardId: "std-1",
    severity: "critical",
    title: "Missing Scope 3 Emissions Disclosure",
    description: "CSRD requires comprehensive Scope 3 emissions reporting. The document lacks detailed value chain emissions data.",
    location: "Section 4.2 - Environmental Impact",
    pageNumber: 23,
    confidence: 0.94,
    status: "accepted",
    suggestedFix: "Include detailed Scope 3 emissions breakdown covering all 15 categories as defined by the GHG Protocol.",
  },
  {
    id: "flag-2",
    workspaceId: "ws-1",
    documentId: "doc-1",
    standardId: "std-2",
    severity: "high",
    title: "Incomplete Double Materiality Assessment",
    description: "ESRS requires both impact and financial materiality. Only financial materiality is addressed.",
    location: "Section 2.1 - Materiality Analysis",
    pageNumber: 12,
    confidence: 0.89,
    status: "accepted",
  },
  {
    id: "flag-3",
    workspaceId: "ws-1",
    documentId: "doc-2",
    standardId: "std-1",
    severity: "medium",
    title: "Inconsistent Reporting Period",
    description: "The reporting period is not clearly defined or differs from financial year.",
    location: "Introduction",
    pageNumber: 3,
    confidence: 0.76,
    status: "pending",
  },
  {
    id: "flag-4",
    workspaceId: "ws-1",
    documentId: "doc-2",
    standardId: "std-3",
    severity: "high",
    title: "Missing Diversity Metrics",
    description: "Germany requires detailed gender diversity reporting at all management levels.",
    location: "Section 5 - Social Metrics",
    pageNumber: 41,
    confidence: 0.91,
    status: "accepted",
  },
  {
    id: "flag-5",
    workspaceId: "ws-1",
    documentId: "doc-3",
    standardId: "std-2",
    severity: "low",
    title: "Unclear Third-Party Assurance",
    description: "The level of external assurance is not clearly stated.",
    location: "Assurance Statement",
    pageNumber: 2,
    confidence: 0.68,
    status: "rejected",
  },
];

export const mockRemediations: Remediation[] = [
  {
    id: "rem-1",
    flagId: "flag-1",
    originalText: "We have reduced our carbon footprint by 15% year-over-year through operational improvements.",
    suggestedText: "We have reduced our carbon footprint by 15% year-over-year through operational improvements. Our comprehensive Scope 3 emissions analysis covers all 15 GHG Protocol categories, including purchased goods (Category 1), capital goods (Category 2), fuel and energy-related activities (Category 3), upstream transportation (Category 4), waste generated in operations (Category 5), business travel (Category 6), employee commuting (Category 7), upstream leased assets (Category 8), downstream transportation (Category 9), processing of sold products (Category 10), use of sold products (Category 11), end-of-life treatment (Category 12), downstream leased assets (Category 13), franchises (Category 14), and investments (Category 15). Total Scope 3 emissions for the reporting period: 245,000 tCO2e.",
    status: "approved",
    approvedBy: "John Smith",
    approvedAt: "2026-03-10",
  },
  {
    id: "rem-2",
    flagId: "flag-2",
    originalText: "Our materiality assessment identifies the most financially relevant sustainability topics for our stakeholders.",
    suggestedText: "Our double materiality assessment identifies sustainability topics that are material from both perspectives: 1) Impact Materiality - how our operations affect people and the environment (inside-out), and 2) Financial Materiality - how sustainability matters create financial risks and opportunities for our company (outside-in). This comprehensive approach ensures compliance with ESRS requirements and provides stakeholders with a complete understanding of our sustainability context.",
    status: "pending",
  },
];

export const teamMembers: User[] = [
  {
    id: "user-1",
    name: "John Smith",
    email: "john@firm.eu",
    role: "Admin",
    mfaEnabled: true,
    jobTitle: "Partner",
  },
  {
    id: "user-2",
    name: "Maria Garcia",
    email: "maria@firm.eu",
    role: "Auditor",
    mfaEnabled: true,
    jobTitle: "Senior Manager",
  },
  {
    id: "user-3",
    name: "Alex Mueller",
    email: "alex@firm.eu",
    role: "Analyst",
    mfaEnabled: false,
    jobTitle: "Associate",
  },
  {
    id: "user-4",
    name: "Sophie Laurent",
    email: "sophie@firm.eu",
    role: "Viewer",
    mfaEnabled: true,
    jobTitle: "Client Relations",
  },
];

export const subscriptionPlans = [
  {
    name: "Starter",
    price: "€199",
    period: "mo",
    workspaces: 5,
    users: 3,
    credits: "50 analyses",
    storage: "10 GB",
    standards: "Core EU",
    mfa: "Optional",
    sso: false,
    api: false,
    support: "Email",
  },
  {
    name: "Professional",
    price: "€499",
    period: "mo",
    workspaces: 20,
    users: 10,
    credits: "200 analyses",
    storage: "50 GB",
    standards: "All EU + GRI/SASB",
    mfa: "Optional",
    sso: false,
    api: true,
    support: "Email + Chat",
    popular: true,
  },
  {
    name: "Enterprise",
    price: "€1,299",
    period: "mo",
    workspaces: 50,
    users: 30,
    credits: "500 analyses",
    storage: "200 GB",
    standards: "All + Custom",
    mfa: "Mandatory",
    sso: true,
    api: true,
    support: "Dedicated CSM",
  },
  {
    name: "Custom",
    price: "Contact",
    period: "Sales",
    workspaces: "Unlimited",
    users: "Unlimited",
    credits: "Unlimited",
    storage: "Unlimited",
    standards: "All + Custom",
    mfa: "Mandatory",
    sso: true,
    api: true,
    support: "Dedicated CSM",
  },
];