1. Executive Summary 

This document defines the complete multi-tenant architecture for an AI-powered ESG Compliance Platform. The platform is designed for auditing firms, consultancies, and compliance teams who manage ESG reporting for multiple client companies simultaneously. 

The core architectural innovation is the workspace-per-company model. An auditor purchases a subscription, invites team members, and creates isolated workspaces for each client company they serve. Within each workspace, the compliance review follows a four-stage pipeline: Document Upload, Standards Selection, AI Analysis, and AI Remediation. Each stage is self-contained within the workspace, meaning all documents, standards configurations, analysis results, flags, and remediations are scoped to that specific company. 

This approach ensures complete data isolation between client companies while allowing the auditor’s team to manage all engagements from a single unified platform. 

Multi-Tenant Model 

Concept 

Description 

Example 

Tenant 

Auditing firm or consultancy that purchases subscription 

Deloitte ESG Team 

Subscription 

Plan tier determining workspace limits, user seats, AI credits 

Enterprise: 50 workspaces 

Users 

Team members invited by the tenant, each with RBAC role 

Auditor, Analyst, Viewer 

Workspace 

Isolated environment for one client company 

WS: Acme Corp 2025 

Stage 

Sequential workflow step inside a workspace 

Upload → Standards → AI → Fix 

Document 

PDF uploaded within a workspace 

Annual Report 2025.pdf 

Analysis 

AI evaluation of documents against selected standards 

53 flags detected 

Remediation 

AI-generated fixes for accepted flags 

12 sections rewritten 

Key Capabilities 

Multi-Tenant SaaS: Subscription-based platform with tenant-level billing, team management, and workspace limits 

Workspace-per-Company: Each client company gets a dedicated, isolated workspace with its own documents, standards, analysis, and reports 

Stage-Based Workflow: Four sequential stages inside each workspace: Upload → Standards → AI Analysis → AI Remediation 

Workspace Switcher: Users switch between client workspaces from a global hub without logging out 

Cross-Workspace Analytics: Aggregate compliance metrics across all client workspaces for portfolio-level insights 

Complete Auth: Registration, login, MFA, password reset, RBAC, user profiles with workspace-level permissions 

34 Screens: Every screen fully specified with wireframes, components, states, and navigation maps 

 

2. Multi-Tenant Architecture Overview 

2.1 Tenant Model: Auditor → Subscription → Workspaces 

The platform operates on a hierarchical multi-tenant model. The tenant is the top-level entity — typically an auditing firm, consultancy, or corporate sustainability team. The tenant purchases a subscription plan that determines how many workspaces, users, and AI analysis credits are available. 

Tenant Hierarchy 

TENANT (Auditing Firm) 

  ├── Subscription (Plan Tier + Billing) 

  ├── Users (Team Members with RBAC Roles) 

  │     ├── Admin (manages tenant, users, billing) 

  │     ├── Auditor (full analysis access) 

  │     ├── Analyst (upload and analyse) 

  │     └── Viewer (read-only) 

  │ 

  ├── WORKSPACE: Acme Corporation 2025 

  │     ├── Stage 1: Documents (3 PDFs uploaded) 

  │     ├── Stage 2: Standards (Germany + CSRD + ESRS) 

  │     ├── Stage 3: AI Analysis (53 flags found) 

  │     └── Stage 4: AI Remediation (28 accepted, 12 fixed) 

  │ 

  ├── WORKSPACE: Beta Industries 2025 

  │     ├── Stage 1: Documents (1 PDF uploaded) 

  │     ├── Stage 2: Standards (France + CSRD + ESRS) 

  │     ├── Stage 3: AI Analysis (in progress...) 

  │     └── Stage 4: AI Remediation (not started) 

  │ 

  └── WORKSPACE: Gamma SA 2024 

        └── ... (completed, archived) 

Subscription Plans 

Feature 

Starter 

Professional 

Enterprise 

Custom 

Monthly Price 

€199/mo 

€499/mo 

€1,299/mo 

Contact Sales 

Workspaces 

5 

20 

50 

Unlimited 

User Seats 

3 

10 

30 

Unlimited 

AI Credits/Month 

50 analyses 

200 analyses 

500 analyses 

Unlimited 

Document Storage 

10 GB 

50 GB 

200 GB 

Unlimited 

Standards Included 

Core EU 

All EU + GRI/SASB 

All + Custom 

All + Custom 

MFA 

Optional 

Optional 

Mandatory 

Mandatory 

SSO 

No 

No 

Yes 

Yes 

API Access 

No 

Yes 

Yes 

Yes 

Priority Support 

Email 

Email + Chat 

Dedicated CSM 

Dedicated CSM 

2.2 Workspace-per-Company Concept 

A workspace is a fully isolated environment dedicated to a single client company. When an auditor creates a workspace for “Acme Corporation 2025”, everything within that workspace belongs exclusively to Acme’s engagement. No data from one workspace is visible in another workspace. 

What Lives Inside a Workspace 

Component 

Scope 

Isolation Level 

Company Profile 

Name, country, sector, registration, reporting year 

Workspace-exclusive 

Documents 

All uploaded PDFs for this company 

Workspace-exclusive 

Standards Config 

Selected standards for this engagement 

Workspace-exclusive 

Analysis Results 

All AI analysis runs, flags, confidence scores 

Workspace-exclusive 

Remediations 

AI-generated fixes, user decisions, version history 

Workspace-exclusive 

Reports 

Compliance scores, per-document stats, trends 

Workspace-exclusive 

Audit Trail 

All actions taken within this workspace 

Workspace-exclusive 

Team Access 

Which tenant users can access this workspace 

Configurable per user 

Workspace vs Tenant-Level Features 

Feature 

Level 

Why 

User management 

Tenant 

Users belong to the firm, not a single client 

Subscription & billing 

Tenant 

Firm pays once for all workspaces 

RBAC roles 

Tenant 

Roles are consistent across all workspaces 

Workspace access control 

Both 

Admin controls which users see which workspaces 

Document upload 

Workspace 

Documents belong to one client company 

Standards selection 

Workspace 

Each company has different applicable standards 

AI analysis 

Workspace 

Analysis scoped to one company’s documents 

Remediation 

Workspace 

Fixes apply to specific company documents 

Per-company reports 

Workspace 

Compliance reports are per-company 

Cross-workspace analytics 

Tenant 

Portfolio-level view across all clients 

Settings 

Both 

Some tenant-wide, some workspace-specific 

FAQ 

Tenant 

Help content is universal 

2.3 Stage-Based Workflow Inside Workspaces 

Each workspace follows a four-stage sequential workflow. Stages are progressive — Stage 2 cannot begin until Stage 1 is complete, and so on. Each stage has its own screens, status tracking, and completion criteria. 

Four Stages 

Stage 1: Upload 

Stage 2: Standards 

Stage 3: AI Analysis 

Stage 4: Remediation 

Upload documents for this client company 

Select applicable EU standards and frameworks 

Claude Opus 4.6 evaluates against knowledge base 

AI rewrites accepted flags, user approves 

SCR-013, 014, 015 

SCR-016 

SCR-017, 018, 019 

SCR-020, 021 

Stage Progression Rules 

Transition 

Condition 

Reversible 

Stage 1 → Stage 2 

At least 1 document uploaded and metadata confirmed 

Yes 

Stage 2 → Stage 3 

At least 1 standard selected, user clicks “Start Analysis” 

Yes 

Stage 3 → Stage 4 

Analysis complete, at least 1 flag accepted 

Yes 

Stage 4 → Complete 

All accepted flags remediated and approved 

No 

Any → Stage 1 

User adds new document, re-enters upload stage 

Always allowed 

Any → Re-analysis 

User changes standards, triggers fresh analysis 

Overwrites previous 

 

 

3. System Architecture & Infrastructure 

Multi-Tenant Microservices 

Service 

Responsibility 

Tenant Scope 

Screens 

auth-service 

Registration, login, MFA, password reset, JWT 

Tenant 

SCR-001–006 

user-service 

Profile, RBAC, team management 

Tenant 

SCR-007, 008 

subscription-service 

Plans, billing, usage tracking, limits 

Tenant 

SCR-009 

workspace-service 

Create, manage, archive workspaces 

Tenant + WS 

SCR-010–012 

document-service 

Upload, validate, store, extract text 

Workspace 

SCR-013–015 

standards-service 

Standards registry, country mapping, rules 

Workspace 

SCR-016 

analysis-service 

AI orchestration, Claude Opus 4.6 

Workspace 

SCR-017–019 

remediation-service 

Auto-fix accepted flags, rewriting 

Workspace 

SCR-020–021 

report-service 

Analytics, scoring, exports 

Both 

SCR-022–025 

settings-service 

Tenant + workspace config 

Both 

SCR-026–029 

faq-service 

FAQ content, search 

Tenant 

SCR-030–031 

notification-service 

Email, in-app, webhooks 

Both 

Global 

Data Isolation Architecture 

Every database query within a workspace-scoped service includes a workspace_id filter. This is enforced at the ORM layer through a mandatory workspace context middleware, not just at the API level. Row-level security (RLS) policies in PostgreSQL provide an additional safety net. 

Request → JWT (contains tenant_id + user_id) 

     ↓ 

API Gateway validates JWT + extracts tenant context 

     ↓ 

Workspace middleware: verify user has access to requested workspace_id 

     ↓ 

ORM context: all queries auto-filtered by workspace_id 

     ↓ 

PostgreSQL RLS: row-level security as final safety net 

     ↓ 

Data returned: only rows belonging to active workspace 

 

 

4. Screen Map & Navigation (34 Screens) 

Complete Screen Inventory 

ID 

Screen Name 

Module 

Scope 

Auth 

SCR-001 

Registration 

Auth 

Public 

No 

SCR-002 

Email Verification 

Auth 

Public 

No 

SCR-003 

Login 

Auth 

Public 

No 

SCR-004 

MFA Challenge 

Auth 

Public 

Partial 

SCR-005 

Password Reset Request 

Auth 

Public 

No 

SCR-006 

New Password 

Auth 

Public 

Token 

SCR-007 

User Profile 

User Mgmt 

Tenant 

JWT 

SCR-008 

Team & RBAC Management 

User Mgmt 

Tenant 

Admin 

SCR-009 

Subscription & Billing 

Billing 

Tenant 

Admin 

SCR-010 

Workspace Hub 

Workspace 

Tenant 

JWT 

SCR-011 

Create New Workspace 

Workspace 

Tenant 

Admin+ 

SCR-012 

Workspace Dashboard 

Workspace 

Workspace 

JWT 

SCR-013 

Document Upload 

Stage 1 

Workspace 

Analyst+ 

SCR-014 

Document Metadata 

Stage 1 

Workspace 

Analyst+ 

SCR-015 

Document Library 

Stage 1 

Workspace 

JWT 

SCR-016 

Standards Selection 

Stage 2 

Workspace 

Analyst+ 

SCR-017 

Analysis Progress 

Stage 3 

Workspace 

JWT 

SCR-018 

Flag Results 

Stage 3 

Workspace 

JWT 

SCR-019 

Flag Detail 

Stage 3 

Workspace 

JWT 

SCR-020 

Remediation Review 

Stage 4 

Workspace 

Auditor+ 

SCR-021 

Batch Remediation 

Stage 4 

Workspace 

Auditor+ 

SCR-022 

Workspace Report 

Reports 

Workspace 

JWT 

SCR-023 

Document Report 

Reports 

Workspace 

JWT 

SCR-024 

Cross-Workspace Analytics 

Reports 

Tenant 

JWT 

SCR-025 

Export Report 

Reports 

Workspace 

JWT 

SCR-026 

Organisation Settings 

Settings 

Tenant 

Admin 

SCR-027 

AI Configuration 

Settings 

Tenant 

Admin 

SCR-028 

Notification Settings 

Settings 

Tenant 

JWT 

SCR-029 

Security Settings 

Settings 

Tenant 

Admin 

SCR-030 

FAQ Search 

FAQ 

Tenant 

JWT 

SCR-031 

FAQ Article 

FAQ 

Tenant 

JWT 

SCR-032 

Main Dashboard 

Global 

Tenant 

JWT 

SCR-033 

Workspace Switcher 

Global 

Tenant 

JWT 

SCR-034 

Notification Centre 

Global 

Tenant 

JWT 

Global Layout with Workspace Context 

🖥 Screen: Global Layout (Inside Workspace)  [LAYOUT-001] 

🌐 ESG Platform   [Acme Corp 2025 ▼]   Stage 1  Stage 2  Stage 3  Stage 4  Reports   🔔 👤 

 

┌─────────────────┐  ┌──────────────────────────────────────────┐ 

│  SIDEBAR         │  │  WORKSPACE CONTENT AREA                       │ 

│                  │  │                                              │ 

│  WORKSPACE       │  │  [Workspace: Acme Corp 2025]                  │ 

│  CONTEXT         │  │  [Stage Indicator: 1 ✓  2 ✓  3 ●  4 ○]       │ 

│                  │  │  [Breadcrumb: Workspaces > Acme > Stage 3]    │ 

│  ▶ WS Dashboard  │  │                                              │ 

│  ▶ Stage 1 Docs  │  │  [Active stage content renders here]          │ 

│  ▶ Stage 2 Stds  │  │                                              │ 

│  ▶ Stage 3 AI    │  │                                              │ 

│  ▶ Stage 4 Fix   │  │                                              │ 

│  ▶ Reports       │  │                                              │ 

│  ---             │  │                                              │ 

│  ▶ All Workspaces│  │                                              │ 

│  ▶ Settings      │  │                                              │ 

│  ▶ FAQ           │  │                                              │ 

└─────────────────┘  └──────────────────────────────────────────┘ 

Key difference from v2: Top nav shows active workspace name with dropdown switcher. Sidebar shows workspace-specific stages. Stage progress indicator always visible. All content below is scoped to the active workspace. 

Screen Navigation Map 

From 

Action 

To 

Scope Change 

SCR-001 

Register 

SCR-002 

Creates tenant account 

SCR-003 

Login + MFA 

SCR-032 

Enters tenant dashboard 

SCR-032 

Click workspace 

SCR-012 

Enters workspace context 

SCR-010 

Create workspace 

SCR-011 

Opens creation form 

SCR-011 

Submit 

SCR-012 

Enters new workspace 

SCR-012 

Stage 1 tab 

SCR-013 

Within workspace 

SCR-014 

Confirm metadata 

SCR-016 

Stage 1 → Stage 2 

SCR-016 

Start Analysis 

SCR-017 

Stage 2 → Stage 3 

SCR-018 

Accept flags 

SCR-020 

Stage 3 → Stage 4 

SCR-020 

All approved 

SCR-022 

Stage 4 → Reports 

SCR-033 

Switch workspace 

SCR-012 

Changes workspace context 

Any WS screen 

All Workspaces 

SCR-010 

Exits workspace context 

 

 

5. Subscription & Tenant Management 

The tenant management module handles user onboarding, authentication, team management, and subscription billing. These screens operate at the tenant level — outside any specific workspace context. 

5.1 Registration Screen 

🖥 Screen: Registration  [SCR-001] 

Create Your Account 

Start your ESG compliance platform subscription 

 

Your Details 

Full Name *  │                                        │ 

Email Address *  │                                        │ 

Password *          [show/hide] [strength meter]  │                                        │ 

Confirm Password *  │                                        │ 

 

Your Organisation (Tenant) 

Firm / Company Name *  │                                        │ 

Job Title *  │                                        │ 

Country *           [dropdown: all countries]  │                                        │ 

Phone Number        [optional]  │                                        │ 

 

Subscription Plan 

┌─ ○ Starter (€199/mo – 5 workspaces, 3 users) ─┐ 

┌─ ◉ Professional (€499/mo – 20 workspaces, 10 users) ─┐ 

┌─ ○ Enterprise (€1,299/mo – 50 workspaces, 30 users) ─┐ 

┌─ ○ Custom (Contact sales) ─┐ 

 

☐ I accept the Terms & Conditions * 

☐ I accept the Privacy Policy (GDPR) * 

 

 [ Create Account & Start Free Trial ]    [ Already have an account? Log in ]  

14-day free trial on all plans. No credit card required. 

SCR-001 Component Inventory 

Component 

Type 

Description 

Behaviour 

Full Name 

Text Input 

2–100 chars, letters and spaces 

Real-time validation 

Email 

Email Input 

Valid format, uniqueness check 

Server validation 

Password 

Password Input 

12+ chars, complexity rules, strength meter 

Strength indicator 

Firm Name 

Text Input 

Creates the tenant entity in the system 

Required 

Country 

Dropdown 

All countries (not workspace country) 

Informs locale 

Plan Selector 

Radio Cards 

Choose subscription tier 

Highlights features 

Create Account 

Primary Button 

Creates tenant + admin user + starts trial 

Disabled until valid 

5.2 Email Verification 

🖥 Screen: Email Verification  [SCR-002] 

Check Your Email 

 

✉ We’ve sent a verification link to: user@firm.eu 

Click the link to activate your account. Expires in 24 hours. 

 

 [ Resend Verification Email ]    [ Change Email ]  

 [ Back to Login ]  

5.3 Login Screen 

🖥 Screen: Login  [SCR-003] 

Welcome Back 

Sign in to your ESG Compliance Platform 

 

Email Address  │                                        │ 

Password              [show/hide]  │                                        │ 

☐ Remember me (30-day session) 

 

 [ Sign In ]  

 [ Forgot Password? ]  

 

Don’t have an account? [BTN:Start Free Trial] 

SCR-003 Security States 

Condition 

Behaviour 

UI 

Wrong credentials 

Generic: “Invalid email or password” 

Error banner 

3 failures 

CAPTCHA appears 

Add CAPTCHA 

5 failures 

Account locked 15 min 

Timer shown 

10 failures 

Account locked, email sent 

Lock message 

MFA required 

Redirect to SCR-004 

Auto-navigate 

Unverified email 

Error + resend verification link 

Error + link 

5.4 MFA Challenge 

🖥 Screen: MFA Challenge  [SCR-004] 

Two-Factor Authentication 

 

[ Authenticator App ]  [ SMS Code ]  [ Email Code ] 

 

│  _  _  _  _  _  _  │     [auto-submit on 6 digits]  │                                        │ 

 

 [ Verify ]    [ Use backup code ]  

 [ Cancel → back to login ]  

5.5 Password Reset Request 

🖥 Screen: Password Reset  [SCR-005] 

Reset Your Password 

Email Address  │                                        │ 

 [ Send Reset Link ]  

Always shows success (prevents email enumeration). Link expires 1 hour. 

 [ Back to Login ]  

5.6 New Password 

🖥 Screen: Set New Password  [SCR-006] 

Create New Password 

New Password *        [show/hide] [strength meter]  │                                        │ 

Confirm New Password *  │                                        │ 

Cannot reuse last 5 passwords. All sessions terminated on change. 

 [ Update Password ]  

5.7 User Profile 

🖥 Screen: User Profile  [SCR-007] 

🌐 ESG Platform     Dashboard  Workspaces  Settings  FAQ     🔔 👤 

 

My Profile 

[ Personal Info ]  [ Security ]  [ Preferences ]  [ My Workspaces ]  [ Activity Log ] 

 

Personal Information 

┌─ Avatar Upload ─┐ 

Full Name          [John Smith]  │                                        │ 

Email              [john@deloitte-esg.eu]  ✓ Verified  │                                        │ 

Job Title          [Senior ESG Auditor]  │                                        │ 

Phone              [+49 30 1234 5678]  │                                        │ 

 

My Workspaces (read-only, managed by Admin) 

≡ Workspace | Role | Access Since | Last Accessed 

≡ Acme Corp 2025 | Auditor | 1 Feb 2026 | Today 

≡ Beta Industries 2025 | Auditor | 15 Feb 2026 | Yesterday 

≡ Gamma SA 2024 | Viewer | 1 Jan 2026 | 2 weeks ago 

 

 [ Save Changes ]  

5.8 Team & RBAC Management 

🖥 Screen: Team Management  [SCR-008] 

Team Management 

Manage your firm’s users and workspace access 

 

 [ Invite New User ]    [ Export User List ]  

Search users...    [Role ▼]  [Status ▼]  │                                        │ 

 

≡ Name | Email | Role | MFA | Workspaces | Status | Actions 

≡ John Smith | john@firm.eu | Admin | ✓ | All (8) | Active | [✎] 

≡ Maria Garcia | maria@firm.eu | Auditor | ✓ | 5 of 8 | Active | [✎] [✖] 

≡ Alex Mueller | alex@firm.eu | Analyst | ✗ | 3 of 8 | Active | [✎] [✖] 

 

Workspace Access Matrix 

≡ User | Acme 2025 | Beta 2025 | Gamma 2024 | Delta 2025 

≡ John Smith | ☑ Admin | ☑ Admin | ☑ Admin | ☑ Admin 

≡ Maria Garcia | ☑ Auditor | ☑ Auditor | ☐ | ☑ Auditor 

≡ Alex Mueller | ☑ Analyst | ☐ | ☐ | ☑ Analyst 

RBAC Permission Matrix 

Action 

Admin 

Auditor 

Analyst 

Viewer 

Ext. Reviewer 

Manage tenant users 

Yes 

No 

No 

No 

No 

Manage subscription 

Yes 

No 

No 

No 

No 

Create workspaces 

Yes 

Yes 

No 

No 

No 

Assign workspace access 

Yes 

No 

No 

No 

No 

Upload documents (Stage 1) 

Yes 

Yes 

Yes 

No 

No 

Select standards (Stage 2) 

Yes 

Yes 

Yes 

No 

No 

Run AI analysis (Stage 3) 

Yes 

Yes 

Yes 

No 

No 

Accept/reject flags 

Yes 

Yes 

No 

No 

No 

Approve remediation (Stage 4) 

Yes 

Yes 

No 

No 

No 

View reports 

Yes 

Yes 

Yes 

Yes 

Yes 

Export reports 

Yes 

Yes 

Yes 

Yes 

No 

Cross-workspace analytics 

Yes 

Yes 

Yes 

No 

No 

Settings 

Yes 

No 

No 

No 

No 

5.9 Subscription & Billing 

🖥 Screen: Subscription & Billing  [SCR-009] 

Subscription Management 

 

Current Plan 

┌─ Professional Plan – €499/month ─┐ 

┌─ Next billing: 1 April 2026 | Payment: Visa ****4242 ─┐ 

 

Usage This Month 

≡ Resource | Used | Limit | Remaining 

≡ Workspaces | 8 | 20 | 12 

≡ User Seats | 6 | 10 | 4 

≡ AI Analyses | 87 | 200 | 113 

≡ Storage | 18 GB | 50 GB | 32 GB 

 

Plan Comparison 

┌─ [Upgrade to Enterprise for 50 workspaces, 30 seats, 500 analyses] ─┐ 

 

 [ Upgrade Plan ]    [ Update Payment Method ]    [ Download Invoices ]    [ Cancel Plan ]  

 

 

6. Workspace Module & Screens 

The workspace module is the central organising unit of the platform. Every client engagement is managed through a dedicated workspace. This section defines the screens for creating, managing, and navigating workspaces. 

6.1 Workspace Hub 

🖥 Screen: Workspace Hub – All Workspaces  [SCR-010] 

🌐 ESG Platform     Dashboard  Workspaces  Settings  FAQ     🔔 👤 

 

Your Workspaces 

Manage client company engagements | 8 of 20 workspaces used 

 

 [ Create New Workspace ]    [ Filter ]    [ Sort By ▼ ]  

 

Search workspaces...  [Status ▼]  [Country ▼]  [Year ▼]  │                                        │ 

 

┌─ 🏢 Acme Corporation 2025 ─┐ 

      Country: Germany | Sector: Manufacturing | Stage: 3 (AI Analysis) 

      3 documents | 53 flags | Score: 64% | Last active: Today 

       [ Open Workspace ]    [ ⚙ Settings ]  

 

┌─ 🏢 Beta Industries 2025 ─┐ 

      Country: France | Sector: Energy | Stage: 3 (Analysing...) 

      1 document | ⏳ In progress | Last active: Yesterday 

       [ Open Workspace ]    [ ⚙ Settings ]  

 

┌─ 🏢 Gamma SA 2024 ─┐ 

      Country: Italy | Sector: Financial | Stage: Complete ✓ 

      5 documents | 0 flags pending | Score: 91% | Archived 

       [ Open Workspace ]    [ Unarchive ]  

 

┌─ 🏢 Delta GmbH 2025 ─┐ 

      Country: Austria | Sector: Automotive | Stage: 1 (Upload) 

      0 documents | Not started | Created: 10 Mar 

       [ Open Workspace ]    [ ⚙ Settings ]  

 

Showing 4 of 8 workspaces  [BTN:< Prev] [BTN:Next >] 

SCR-010 Component Inventory 

Component 

Type 

Description 

Behaviour 

Create Button 

Primary Button 

Opens SCR-011 workspace creation form 

Disabled if at plan limit 

Search 

Text Input 

Filter workspaces by name, company, country 

Debounced 

Filters 

Dropdowns 

Status, country, year, sector filters 

Cumulative 

Workspace Card 

Card 

Company info, stage progress, score, quick stats 

Click → SCR-012 

Open Workspace 

Primary Button 

Enters workspace context at current stage 

Sets workspace context 

Settings Icon 

Icon Button 

Opens workspace-specific settings 

Admin only 

Usage Indicator 

Badge 

Shows X of Y workspaces used in plan 

Header area 

6.2 Create New Workspace 

🖥 Screen: Create New Workspace  [SCR-011] 

Create Client Workspace 

Set up a dedicated workspace for a client company 

 

Client Company Information 

Company Name *             [e.g., Acme Corporation GmbH]  │                                        │ 

Country of Incorporation * [dropdown: all EU 27 + others]  │                                        │ 

Industry Sector *          [dropdown: NACE codes]  │                                        │ 

Reporting Year *           [dropdown: 2024, 2025, 2026]  │                                        │ 

Company Registration #     [optional]  │                                        │ 

 

Engagement Details 

Engagement Name            [e.g., Acme ESG Audit 2025]  │                                        │ 

Engagement Lead *          [dropdown: team members]  │                                        │ 

Target Completion Date     [date picker]  │                                        │ 

 

Team Access 

Select which team members can access this workspace 

≡ ☑ John Smith (Admin) – automatically included 

≡ ☑ Maria Garcia (Auditor) 

≡ ☐ Alex Mueller (Analyst) 

≡ ☐ Sarah Chen (Viewer) 

 

Default Standards (Pre-select based on country) 

● Country “Germany” selected → CSR-RUG auto-included 

☑ Auto-include CSRD + ESRS + EU Taxonomy 

 

 [ Create Workspace ]    [ Cancel ]  

 

⚠ Creating a workspace uses 1 of your 12 remaining workspace slots. 

SCR-011 Workflow 

When the workspace is created, the system initialises an empty workspace with the company profile, assigns team access, pre-selects default standards based on the company’s country, and redirects the user to SCR-012 (Workspace Dashboard) with Stage 1 active. 

6.3 Workspace Dashboard 

🖥 Screen: Workspace Dashboard  [SCR-012] 

🌐 ESG Platform   [Acme Corp 2025 ▼]   Stages  Reports   🔔 👤 

 

Acme Corporation 2025 

Germany | Manufacturing (NACE C) | Engagement Lead: John Smith 

 

Stage Progress 

┌─ [✓ Stage 1: Upload]  [✓ Stage 2: Standards]  [● Stage 3: AI Analysis]  [○ Stage 4: Remediation] ─┐ 

 

Workspace Summary 

┌─ 📄 3 Documents | 📋 16 Standards | ⚠ 53 Flags | ✅ 64% Score | 👥 3 Team Members ─┐ 

 

Current Stage: AI Analysis (Stage 3) 

┌─ Analysis complete. 53 flags detected (12 Critical, 23 Partial, 18 Enhancement). ─┐ 

┌─ [BTN:*Review Flags]  [BTN:Re-run Analysis] ─┐ 

 

Recent Activity in This Workspace 

≡ Time | Action | By 

≡ 10:42 AM | Analysis completed: 53 flags found | System 

≡ 09:15 AM | Standards confirmed: 16 selected | John Smith 

≡ Yesterday | Uploaded: Sustainability Report 2025.pdf | Maria Garcia 

 

Quick Actions 

 [ Upload Document ]    [ Edit Standards ]    [ View Report ]    [ Workspace Settings ]  

6.4 Workspace Data Isolation 

Data isolation is the most critical architectural concern in a multi-tenant workspace system. The following table shows how every data entity is scoped: 

Data Entity 

Scoped To 

Isolation Mechanism 

Cross-WS Visible 

Company profile 

Workspace 

workspace_id FK + RLS 

No 

Documents 

Workspace 

workspace_id FK + S3 prefix 

No 

Standards config 

Workspace 

workspace_id FK 

No 

Analysis runs 

Workspace 

workspace_id FK via document 

No 

Flags 

Workspace 

workspace_id FK via analysis 

No 

Remediations 

Workspace 

workspace_id FK via flag 

No 

Per-company reports 

Workspace 

workspace_id FK 

No 

Audit trail 

Workspace 

workspace_id FK 

No 

Cross-WS analytics 

Tenant 

tenant_id FK, aggregates only 

Yes 

Users 

Tenant 

tenant_id FK 

N/A 

Subscription 

Tenant 

tenant_id FK 

N/A 

Settings 

Both 

tenant_id + optional workspace_id 

Varies 

 

 

7. Stage 1: Document Upload (Inside Workspace) 

Stage 1 is the entry point for every workspace engagement. All documents uploaded here belong exclusively to this workspace’s client company. Stage 1 is complete when at least one document is uploaded with confirmed metadata. 

7.1 Document Upload Screen 

🖥 Screen: Document Upload  [SCR-013] 

🌐 ESG Platform   [Acme Corp 2025 ▼]   [● Stage 1]  Stage 2  Stage 3  Stage 4  Reports 

 

Stage 1: Upload Documents 

Upload ESG reports for Acme Corporation 2025 

 

Select Document Type 

┌─ ◉ Annual Report    ○ Sustainability Report    ○ CSRD Report    ○ EU Taxonomy    ○ Other ─┐ 

 

Upload File 

┌─────────────────────────────────────────────────┐ 

│          📄 Drag & drop your PDF here              │ 

│              or click to browse                    │ 

│          Max: 100 MB | Format: PDF only            │ 

└─────────────────────────────────────────────────┘ 

 

● ████████████░░░  78%  Uploading... 

 

Documents in This Workspace (3 uploaded) 

≡ Document | Type | Pages | Size | Status | Actions 

≡ Annual Report 2025.pdf | Annual | 234 pp | 54 MB | ✓ Ready | [✎] [✖] 

≡ Sustainability Report.pdf | Sustain | 128 pp | 32 MB | ✓ Ready | [✎] [✖] 

≡ Board ESG Resolution.pdf | Other | 12 pp | 2 MB | ⏳ Processing | -- 

 

 [ Proceed to Stage 2: Standards Selection ]    [ Upload Another Document ]  

 

⚠ You can upload multiple documents. Proceed to Stage 2 when all documents are ready. 

7.2 Document Metadata Screen 

🖥 Screen: Document Metadata  [SCR-014] 

Document Details – Annual Report 2025.pdf 

Workspace: Acme Corporation 2025 

 

● AI auto-extracted metadata from first 5 pages 

 

Company Name *        [Acme Corporation GmbH]     ✓ AI-detected (from workspace)  │                                        │ 

Reporting Year *      [2025]                      ✓ AI-detected  │                                        │ 

Reporting Period *    [1 Jan – 31 Dec 2025]        ✓ AI-detected  │                                        │ 

Document Language *   [English]                   ✓ AI-detected  │                                        │ 

Document Title        [Annual Report 2025]        ✓ AI-detected  │                                        │ 

Employee Count        [2,400]  │                                        │ 

Annual Revenue        [€450M]  │                                        │ 

 

Company name pre-filled from workspace profile. Editing here updates workspace profile. 

 

 [ Confirm & Return to Upload ]    [ Cancel ]  

7.3 Document Library (Workspace-Scoped) 

🖥 Screen: Document Library  [SCR-015] 

Documents – Acme Corporation 2025 

All documents uploaded in this workspace 

 

≡ Document | Type | Pages | Status | Analysis | Score | Actions 

≡ Annual Report 2025.pdf | Annual | 234 | Analysed | 53 flags | 64% | [📄][⚙] 

≡ Sustainability Report.pdf | Sustain | 128 | Analysed | 28 flags | 72% | [📄][⚙] 

≡ Board ESG Resolution.pdf | Other | 12 | Ready | – | – | [📄][⚙] 

 

 [ Upload New Document ]    [ Re-analyse All ]  

 

These documents are visible ONLY within the Acme Corporation 2025 workspace. 

 

 

8. Stage 2: Standards Selection (Inside Workspace) 

Stage 2 configures which regulatory standards and frameworks will be used to evaluate this workspace’s documents. The standards selection is workspace-scoped — each client company can have different applicable standards. The workspace’s country (set during creation) auto-selects the relevant national standard. 

8.1 Standards Selection Screen 

🖥 Screen: Standards Selection  [SCR-016] 

🌐 ESG Platform   [Acme Corp 2025 ▼]   Stage 1 ✓  [● Stage 2]  Stage 3  Stage 4  Reports 

 

Stage 2: Select Applicable Standards 

Workspace: Acme Corporation 2025 | Country: Germany | Sector: Manufacturing 

Documents to analyse: 3 (Annual Report, Sustainability Report, Board Resolution) 

 

🇩🇪 Country Standard (auto-selected from workspace) 

☑ Germany – CSR-RUG (CSR Directive Implementation Act)     [ Change Country ]  

 

🇪🇺 Core EU Frameworks 

☑ CSRD (Corporate Sustainability Reporting Directive)    ✓ Recommended 

☑ ESRS (European Sustainability Reporting Standards)     ✓ Recommended 

     ☑ ESRS 1 – General Requirements 

     ☑ ESRS 2 – General Disclosures 

     ☑ ESRS E1 – Climate Change            [Sector: Manufacturing] 

     ☑ ESRS E2 – Pollution                  [Sector: Manufacturing] 

     ☑ ESRS E3 – Water and Marine Resources 

     ☑ ESRS E4 – Biodiversity 

     ☑ ESRS E5 – Circular Economy           [Sector: Manufacturing] 

     ☑ ESRS S1 – Own Workforce              [Sector: Manufacturing] 

     ☑ ESRS S2 – Workers in Value Chain 

     ☑ ESRS S3 – Affected Communities 

     ☑ ESRS S4 – Consumers and End-Users 

     ☑ ESRS G1 – Business Conduct 

☑ EU Taxonomy Regulation 

 

🌐 Additional Standards (Optional) 

☐ GRI Standards     ☐ SASB Standards     ☐ TCFD     ☐ TNFD 

☐ UN SDGs           ☐ CDP                ☐ SFDR 

 

 

┌─ Selected: 16 standards | Documents: 3 | Est. time: 12–18 minutes ─┐ 

 

 [ Start Analysis (Proceed to Stage 3) ]    [ Save & Return Later ]  

8.2 EU 27 Country-Specific Standards 

The complete registry of all 27 EU member state national ESG frameworks is maintained in the knowledge base. The workspace’s country automatically selects the appropriate national standard: 

# 

Country 

National Framework 

Status 

1 

Austria 

NaDiVeG (Sustainability and Diversity Improvement Act) 

Active 

2 

Belgium 

Belgian Code on Companies and Associations 

Active 

3 

Bulgaria 

Bulgarian Commerce Act (non-financial reporting) 

Active 

4 

Croatia 

Croatian Accounting Act (sustainability chapters) 

Active 

5 

Cyprus 

Cyprus Companies Law (ESG amendments) 

Active 

6 

Czech Republic 

Czech Accounting Act (non-financial info) 

Active 

7 

Denmark 

Danish Financial Statements Act (§99a–b) 

Active 

8 

Estonia 

Estonian Accounting Act (sustainability reporting) 

Active 

9 

Finland 

Finnish Accounting Act (Chapter 3a) 

Active 

10 

France 

DPEF (Extra-Financial Performance Declaration) 

Active 

11 

Germany 

CSR-RUG (CSR Directive Implementation Act) 

Active 

12 

Greece 

Greek Law 4403/2016 (non-financial disclosure) 

Active 

13 

Hungary 

Hungarian Accounting Act (ESG amendments) 

Active 

14 

Ireland 

Irish Companies Act 2014 (SI 360/2017) 

Active 

15 

Italy 

D.Lgs. 254/2016 (non-financial reporting) 

Active 

16 

Latvia 

Latvian Annual Reports Act (sustainability) 

Active 

17 

Lithuania 

Lithuanian Law on Financial Reporting 

Active 

18 

Luxembourg 

Luxembourg Law of 23 July 2016 

Active 

19 

Malta 

Maltese Companies Act (ESG disclosure) 

Active 

20 

Netherlands 

Dutch Civil Code Book 2, Title 9 (ESG) 

Active 

21 

Poland 

Polish Accounting Act (non-financial reporting) 

Active 

22 

Portugal 

Portuguese Securities Code (ESG articles) 

Active 

23 

Romania 

Romanian OMPF 1938/2016 

Active 

24 

Slovakia 

Slovak Accounting Act (sustainability) 

Active 

25 

Slovenia 

Slovenian Companies Act (ZGD-1) 

Active 

26 

Spain 

Spanish Law 11/2018 (non-financial information) 

Active 

27 

Sweden 

Swedish Annual Accounts Act (Chapter 6, §12–14) 

Active 

8.3 CSRD, ESRS, EU Taxonomy & Additional Standards 

Full CSRD pillars (double materiality, value chain, forward-looking, assurance, digital tagging, connectivity), all 12 ESRS standards, EU Taxonomy criteria (eligible activities, aligned activities, KPI disclosure, substantial contribution, DNSH, minimum safeguards), and optional standards (GRI, SASB, TCFD, TNFD, UN SDGs, CDP, ISO 14001, SFDR) are maintained in the knowledge base and displayed as contextual tooltips within SCR-016. All configurations are saved at the workspace level and persist across analysis re-runs. 

 

 

9. Stage 3: AI Analysis (Inside Workspace) 

Stage 3 is where Claude Opus 4.6 evaluates all documents in the workspace against the selected standards. The analysis is scoped entirely within the workspace — only this workspace’s documents and standards configuration are used. Results are categorised into three severity levels. 

9.1 Analysis Progress Screen 

🖥 Screen: Analysis Progress  [SCR-017] 

🌐 ESG Platform   [Acme Corp 2025 ▼]   Stage 1 ✓  Stage 2 ✓  [● Stage 3]  Stage 4  Reports 

 

Stage 3: AI Analysis in Progress 

Workspace: Acme Corp 2025 | 3 documents | 16 standards 

 

● Claude Opus 4.6 is analysing your documents... 

██████████████░░░░  72% Complete 

 

Document Progress 

≡ Document | Chunks | Analysed | Status 

≡ Annual Report 2025.pdf | 62 chunks | 47/62 | ⏳ Analysing... 

≡ Sustainability Report.pdf | 38 chunks | 38/38 | ✓ Complete 

≡ Board Resolution.pdf | 4 chunks | 4/4 | ✓ Complete 

 

Pipeline Steps 

┌─ ✓ Text Extraction (2 min) | ✓ Section Detection (1 min) | ✓ Chunk-Rule Match (3 min) ─┐ 

┌─ ⏳ AI Evaluation (chunk 47/62) | ⏱ Cross-Reference | ⏱ Aggregation ─┐ 

 

Est. remaining: 4 min. You can leave – we’ll notify you. 

 [ Cancel Analysis ]  

9.2 Flag Results Screen 

🖥 Screen: Analysis Results – Flag Overview  [SCR-018] 

🌐 ESG Platform   [Acme Corp 2025 ▼]   Stage 1 ✓  Stage 2 ✓  [● Stage 3]  Stage 4  Reports 

 

Stage 3: Analysis Results 

Workspace: Acme Corp 2025 | Completed 14 Mar 2026, 11:23 AM 

 

Summary 

┌─ ⛔ 12 Critical  |  ⚠ 23 Partial  |  ℹ 18 Enhancement  |  Score: 64% ─┐ 

 

[ All (53) ]  [ ⛔ Critical (12) ]  [ ⚠ Partial (23) ]  [ ℹ Enhancement (18) ] 

[ By Document ▼ ]  [ By Standard ▼ ] 

 

 [ Accept All Critical ]    [ Export Flags ]    [ Generate Report ]  

Search flags...  [Document ▼]  [Standard ▼]  [Status ▼]  │                                        │ 

 

≡ # | Cat | Document | Standard | Description | Conf | Status | Actions 

≡ 1 | ⛔ | Annual Report | ESRS E1-6 | Scope 3 not disclosed | 97% | Pending | [View][Accept][Reject] 

≡ 2 | ⛔ | Annual Report | CSRD Art.19a | Materiality missing | 95% | Pending | [View][Accept][Reject] 

≡ 3 | ⛔ | Sustain Report | EU Tax Art.8 | Taxonomy KPIs absent | 94% | Pending | [View][Accept][Reject] 

≡ 4 | ⚠ | Annual Report | ESRS E1-4 | Transition plan weak | 82% | Pending | [View][Accept][Reject] 

 

 [ Proceed to Stage 4: Remediation ]   (requires at least 1 accepted flag) 

Key multi-tenant feature: Flags show which document within the workspace each flag belongs to. Users can filter by document to focus on one report at a time. 

9.3 Flag Detail Screen 

🖥 Screen: Flag Detail  [SCR-019] 

Flag – FLG-2026-00142 

Workspace: Acme Corp 2025 | Document: Annual Report 2025.pdf 

 

⚠ ⛔ CRITICAL NON-COMPLIANCE 

 

Standard Reference 

┌─ ESRS E1-6: Gross Scopes 1, 2, 3 and Total GHG emissions ─┐ 

 

Description 

The report does not disclose Scope 3 (value chain) GHG emissions. ESRS E1-6 

requires disclosure broken down by material categories. This is mandatory for CSRD. 

 

Document Evidence 

┌─ Page 87 (Annual Report 2025.pdf): ─┐ 

┌─ "The Company tracks Scope 1 (12,400 tCO2e) and Scope 2 (8,200 tCO2e)." ─┐ 

Scope 3 referenced nowhere across all 3 workspace documents. 

 

Recommended Solution 

Add Scope 3 disclosure covering all 15 GHG Protocol categories with methodology. 

 

AI Confidence: 97% | Risk: HIGH 

 

 [ Accept & Queue for Remediation ]    [ Reject ]    [ Defer ]    [ Escalate ]    [ Comment ]  

[BTN:< Prev Flag]  1 of 53  [BTN:Next Flag >] 

9.4 Three-Category Flag System 

Attribute 

Critical 

Partial 

Enhancement 

Icon / Colour 

⛔ Red 

⚠ Amber 

ℹ Blue 

Definition 

Mandatory disclosure absent or materially wrong 

Present but incomplete or lacking detail 

Meets minimum, improvable for best practice 

Risk 

HIGH – penalties, qualification 

MEDIUM – scrutiny 

LOW – reputational 

Action 

Immediate remediation 

Recommended before filing 

Optional improvement 

Confidence 

95–100% 

70–94% 

50–69% 

 

 

10. Stage 4: AI Remediation (Inside Workspace) 

Stage 4 is where Claude Opus 4.6 generates improved document content for accepted flags. Remediation is workspace-scoped — the AI uses this workspace’s company context and documents when rewriting sections. This is the final active stage before the workspace moves to reporting. 

10.1 Remediation Review Screen 

🖥 Screen: Remediation Review  [SCR-020] 

🌐 ESG Platform   [Acme Corp 2025 ▼]   Stage 1 ✓  Stage 2 ✓  Stage 3 ✓  [● Stage 4]  Reports 

 

Stage 4: AI Remediation – FLG-2026-00142 

Document: Annual Report 2025.pdf | ESRS E1-6: Scope 3 Emissions 

 

Side-by-Side Comparison 

┌── ORIGINAL TEXT ──────────┐    ┌── AI-IMPROVED TEXT ───────┐ 

│ The Company tracks     │    │ The Company tracks and   │ 

│ Scope 1 and Scope 2    │    │ reports Scope 1, 2, and  │ 

│ emissions in accord    │    │ 3 emissions per GHG     │ 

│ with GHG Protocol.     │    │ Protocol. Scope 3 value │ 

│                        │    │ chain emissions totalled│ 

│                        │    │ [INSERT SCOPE 3 DATA]   │ 

└────────────────────────┘    └────────────────────────┘ 

 

⚠ [INSERT SCOPE 3 DATA] = placeholder requiring your actual data 

 

Changes Made 

┌─ + Added Scope 3 disclosure framework ─┐ 

┌─ + Placeholder for emissions data ─┐ 

┌─ + Methodology description added ─┐ 

 

 [ Approve Remediation ]    [ Request Revision ]    [ Edit Manually ]    [ Reject ]  

10.2 Batch Remediation Screen 

🖥 Screen: Batch Remediation  [SCR-021] 

Batch Remediation – Acme Corp 2025 

Processing 12 accepted flags across 3 documents 

 

≡ # | Flag | Document | Standard | Status | Actions 

≡ 1 | Scope 3 missing | Annual Report | ESRS E1-6 | ✓ Ready | [BTN:Review] 

≡ 2 | Materiality gap | Annual Report | CSRD Art.19a | ✓ Ready | [BTN:Review] 

≡ 3 | Taxonomy KPIs | Sustain Report | EU Tax Art.8 | ⏳ Generating | – 

≡ 4 | Transition plan | Annual Report | ESRS E1-4 | ⏱ Queued | – 

 

2 of 12 ready | Est: 6 min remaining 

 [ Review All Ready ]    [ Approve All Ready ]    [ Cancel Batch ]  

Remediation Safeguards 

No data fabrication: AI never invents figures. Placeholders mark data gaps. 

Human-in-the-loop: Every fix requires user approval before being applied. 

Version control: Original content preserved. Full revert available. 

Workspace-scoped: AI uses only this workspace’s company context and documents. 

Audit trail: Complete history of all remediations within the workspace. 

 

 

11. Reporting & Analytics 

11.1 Workspace Report (Per-Company) 

🖥 Screen: Workspace Compliance Report  [SCR-022] 

Compliance Report – Acme Corporation 2025 

Workspace score across all documents and standards 

 

┌─ Overall Score: 64% | 3 Documents | 16 Standards | 53 Flags | 28 Remediated ─┐ 

 

Per-Document Breakdown 

≡ Document | Score | Critical | Partial | Enhance | Remediated 

≡ Annual Report 2025 | 58% | 8 | 15 | 10 | 20 

≡ Sustainability Report | 72% | 3 | 6 | 5 | 8 

≡ Board Resolution | 89% | 1 | 2 | 3 | 0 

 

Per-Standard Breakdown 

≡ Standard | Points | Compliant | Partial | Missing | Score 

≡ CSRD Core | 6 | 4 | 1 | 1 | 75% 

≡ ESRS E1 | 9 | 5 | 3 | 1 | 72% 

≡ Germany CSR-RUG | 18 | 14 | 3 | 1 | 86% 

 

 [ Export PDF ]    [ Export Excel ]    [ Export Word ]    [ Share ]  

11.2 Document Report 

🖥 Screen: Document Report  [SCR-023] 

Document Report – Annual Report 2025.pdf 

Workspace: Acme Corp 2025 

 

┌─ Score: 58% | 33 flags | 20 remediated | 8 critical (5 fixed) ─┐ 

 

All Flags for This Document 

≡ # | Category | Standard | Description | Status | Remediated 

≡ 1 | ⛔ Critical | ESRS E1-6 | Scope 3 missing | Remediated | ✓ 

≡ 2 | ⛔ Critical | CSRD | Materiality gap | Remediated | ✓ 

≡ 3 | ⚠ Partial | ESRS E1-4 | Transition plan | Pending | – 

 

 [ Export ]    [ Back to Workspace Report ]  

11.3 Cross-Workspace Analytics 

🖥 Screen: Cross-Workspace Analytics  [SCR-024] 

Portfolio Analytics 

Aggregate compliance view across all your client workspaces 

 

┌─ 8 Active Workspaces | Avg Score: 71% | 312 Total Flags | 198 Remediated ─┐ 

 

Workspace Comparison 

≡ Workspace | Country | Score | Critical | Status 

≡ Acme Corp 2025 | Germany | 64% | 12 | Stage 3 

≡ Beta Industries | France | 78% | 5 | Stage 4 

≡ Gamma SA 2024 | Italy | 91% | 0 | Complete 

 

Most Common Gaps Across Portfolio 

≡ # | Gap | Frequency | Avg Confidence 

≡ 1 | Scope 3 missing | 6 of 8 workspaces | 94% 

≡ 2 | Transition timeline | 5 of 8 workspaces | 88% 

 

┌─ [Compliance trend chart across all workspaces over 12 months] ─┐ 

 

 [ Export Portfolio Report ]  

Cross-workspace analytics aggregates data across workspaces using tenant-level queries. No client-specific document content is mixed — only scores and flag counts. 

11.4 Export Report 

🖥 Screen: Export Report  [SCR-025] 

Export Compliance Report 

Workspace: Acme Corp 2025 

 

┌─ ◉ PDF Report    ○ Excel    ○ Word    ○ JSON ─┐ 

 

☑ Executive Summary  ☑ Score Breakdown  ☑ All Flags  ☑ Remediation History 

☐ Full Standard Mapping  ☐ Document Evidence 

 

 [ Generate & Download ]    [ Email ]    [ Share Link (7-day expiry) ]  

 

 

12. Settings Screens 

12.1 Organisation Settings (SCR-026) 

🖥 Screen: Organisation Settings  [SCR-026] 

Organisation Settings 

[ General ]  [ AI Config ]  [ Notifications ]  [ Security ]  [ Billing ] 

 

Organisation Name     [Deloitte ESG Advisory]  │                                        │ 

Default Language       [English]  │                                        │ 

Timezone              [CET (UTC+1)]  │                                        │ 

 

 [ Save Settings ]  

12.2 AI Configuration (SCR-027) 

🖥 Screen: AI Configuration  [SCR-027] 

AI Analysis Configuration 

 

Analysis Depth 

┌─ ○ Quick (5–7 min)  ◉ Standard (8–12 min)  ○ Thorough (15–25 min) ─┐ 

 

Confidence Threshold: [70%] (slider) 

Output Language: ◉ English  ○ Local  ○ Both 

Remediation Style: ◉ Formal  ○ Technical  ○ Accessible 

 

 [ Save ]  

12.3 Notification Settings (SCR-028) 

🖥 Screen: Notifications  [SCR-028] 

Notification Preferences 

≡ Event | Email | In-App | Slack 

≡ Analysis complete | ☑ | ☑ | ☐ 

≡ New flags detected | ☑ | ☑ | ☐ 

≡ Remediation ready | ☑ | ☑ | ☐ 

≡ Workspace created | ☑ | ☑ | ☐ 

 [ Save ]  

12.4 Security Settings (SCR-029) 

🖥 Screen: Security Settings  [SCR-029] 

Security Configuration 

MFA Policy: ◉ Required for Admin/Auditor  ○ All users  ○ Optional 

Session timeout: [30 min]  Max sessions: [3] 

Active Sessions 

≡ Device | IP | Location | Last Active | Action 

≡ Chrome/Win | 192.168.1.45 | Berlin | Now | [Current] 

≡ Safari/iOS | 10.0.0.12 | Munich | 2h ago | [BTN:Revoke] 

 [ Save ]    [ Terminate All Other Sessions ]  

 

13. FAQ Module 

13.1 FAQ Search (SCR-030) 

🖥 Screen: FAQ & Help Centre  [SCR-030] 

Help Centre 

🔍 Search for help...  │                                        │ 

 

┌─ 🚀 Getting Started (15)  |  🏢 Workspaces (12)  |  🤖 AI Analysis (20) ─┐ 

┌─ ⚠ Flags (12)  |  🔧 Remediation (10)  |  📊 Reports (15)  |  🔒 Security (12) ─┐ 

 

Top Articles 

≡ 1. How do workspaces work? 

≡ 2. What do the four stages mean? 

≡ 3. How is the compliance score calculated? 

 

[BTN:Ask AI Assistant]  [BTN:Contact Support] 

13.2 FAQ Article (SCR-031) 

🖥 Screen: FAQ Article  [SCR-031] 

How do workspaces work? 

Category: Workspaces | Updated: 10 Mar 2026 

 

[Article content with rich formatting] 

 

Related: What are the four stages? | How to create a workspace? 

 

Was this helpful?   [ 👍 Yes ]    [ 👎 No ]  

 

 

14. Global Components 

14.1 Main Dashboard (SCR-032) 

🖥 Screen: Main Dashboard (Tenant-Level)  [SCR-032] 

🌐 ESG Platform     Dashboard  Workspaces  Settings  FAQ     🔔(3) 👤 John 

 

Good morning, John 

Deloitte ESG Advisory | Admin | Professional Plan 

 

 [ Create New Workspace ]    [ View All Workspaces ]  

 

Portfolio Overview 

┌─ 🏢 8 Workspaces | ✅ 71% Avg Score | ⛔ 15 Critical Pending | ⏳ 2 Analyses Running ─┐ 

 

Workspaces Needing Attention 

┌─ ⛔ Acme Corp 2025 – 12 critical flags pending review  [BTN:Open] ─┐ 

┌─ ⏳ Beta Industries – Analysis completing in ~4 min  [BTN:Open] ─┐ 

┌─ 📤 Delta GmbH 2025 – No documents uploaded yet  [BTN:Open] ─┐ 

 

Recent Activity Across All Workspaces 

≡ Time | Workspace | Action | By 

≡ 10:42 | Acme Corp | Analysis complete: 53 flags | System 

≡ 09:15 | Beta Industries | 5 flags accepted | Maria Garcia 

≡ Yesterday | Delta GmbH | Workspace created | John Smith 

 

Subscription Usage 

┌─ Workspaces: 8/20 | Users: 6/10 | AI Credits: 87/200 | Storage: 18/50 GB ─┐ 

14.2 Workspace Switcher (SCR-033) 

🖥 Screen: Workspace Switcher (Dropdown)  [SCR-033] 

Switch Workspace 

Currently in: Acme Corporation 2025 

 

🔍 Search workspaces...  │                                        │ 

 

┌─ ● Acme Corporation 2025 – Stage 3 | 64% | Active ─┐ 

┌─ ○ Beta Industries 2025 – Stage 3 | ⏳ Analysing... ─┐ 

┌─ ○ Gamma SA 2024 – Complete | 91% | Archived ─┐ 

┌─ ○ Delta GmbH 2025 – Stage 1 | Not started ─┐ 

 

 [ View All Workspaces ]    [ Create New Workspace ]  

The workspace switcher appears as a dropdown in the top navigation bar. Selecting a workspace changes the entire sidebar and content area to that workspace’s context and current stage. No data from the previous workspace is retained in the UI. 

14.3 Notification Centre (SCR-034) 

🖥 Screen: Notification Dropdown  [SCR-034] 

Notifications (3 unread) 

 

┌─ ⛔ [Acme Corp] Analysis complete: 12 critical flags  [2 min ago] ─┐ 

┌─ ✅ [Beta Industries] Remediation approved by Maria  [1 hour ago] ─┐ 

┌─ 🏢 [Delta GmbH] Workspace created  [Yesterday] ─┐ 

 

 [ Mark All Read ]    [ View All ]    [ Settings ]  

Notifications always show the workspace name in brackets so users know which client context each notification relates to. 

 

 

15. End-to-End Workflow (Multi-Tenant) 

Phase 1: Tenant Onboarding (SCR-001 → SCR-007) 

SCR-001: Register firm account, choose subscription plan 

SCR-002: Verify email 

SCR-003: Login 

SCR-004: Set up MFA 

SCR-007: Complete profile 

SCR-008: Invite team members, assign roles 

Phase 2: Workspace Creation (SCR-010 → SCR-012) 

SCR-032: Click “Create New Workspace” from dashboard 

SCR-011: Enter client company details, assign team, set country 

SCR-012: Enter workspace dashboard, Stage 1 active 

Phase 3: Stage 1 – Upload (SCR-013 → SCR-015) 

SCR-013: Upload documents (Annual Report, Sustainability Report, etc.) 

SCR-014: Review AI-extracted metadata per document 

SCR-013: Confirm all documents ready, proceed to Stage 2 

Phase 4: Stage 2 – Standards (SCR-016) 

SCR-016: Country auto-selected from workspace. Select CSRD, ESRS, Taxonomy, optional standards 

SCR-016: Click “Start Analysis” → enters Stage 3 

Phase 5: Stage 3 – AI Analysis (SCR-017 → SCR-019) 

SCR-017: Monitor Claude Opus 4.6 analysis progress 

SCR-018: Review flags (Critical / Partial / Enhancement), accept or reject 

SCR-019: Drill into flag details with evidence and solutions 

Phase 6: Stage 4 – Remediation & Reporting (SCR-020 → SCR-025) 

SCR-020: Review AI-generated fixes in side-by-side view 

SCR-021: Batch process multiple remediations 

SCR-022: View workspace compliance report (per-company) 

SCR-023: View individual document report 

SCR-024: View cross-workspace portfolio analytics 

SCR-025: Export reports in PDF/Excel/Word/JSON 

 

 

16. Database Schema (Multi-Tenant) 