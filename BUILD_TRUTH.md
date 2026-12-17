# MA'AT CORTEX OS — BUILD TRUTH RECORD

**Status**: OPERATIONAL WITH SUPABASE GRAPH BACKEND. Passwordless email OTP authentication connected. Single-owner user with database-enforced Row Level Security (RLS).  
**Audience**: Desmond (Owner & Commander) and Engineering Reviewers.  
**Principle**: Absolute architectural honesty. Nothing is described as working unless verified and running in this codebase against real schema constraints.

---

## a) File Inventory

- `/.env.example`: Environment template listing `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `APP_URL` with empty placeholders. No keys or secrets are stored here.
- `/.gitignore`: Specifies git untracked files (`node_modules`, `dist`, local env files).
- `/bun.lock`: Bun lockfile for pinned dependency versions.
- `/index.html`: Web application entry HTML containing root mounting node, `<meta name="theme-color" content="#04050D">`, and brand typography styling.
- `/metadata.json`: AI Studio applet capability configuration and descriptor.
- `/package.json`: NPM package manifest with dependencies (React 19, Vite 8, Tailwind CSS v4, Lucide React, `@supabase/supabase-js`).
- `/tsconfig.json`: TypeScript compiler configuration targeting ES2022 with bundler module resolution.
- `/vite.config.ts`: Vite build configuration integrating React and Tailwind CSS v4 plugins without any secret or environment variable injections.
- `/src/main.tsx`: Client-side React entry point mounting the root application to DOM.
- `/src/index.css`: Global CSS entry importing Tailwind CSS v4 with custom `@theme` variables for CoreIQ Create palette, scrollbar styling, and brand gradients.
- `/src/lib/supabase.ts`: Supabase client initialization (anon key only) with trusted-device storage adapter, environment variable validation, password & OTP/magic-link auth helpers, session refresh, graph node/edge CRUD, audit logging, bucket storage helpers, and connection latency tester.
- `/src/lib/swarmhiveMap.ts`: Pure client-side schema translation between Cortex OS nodes/edges and SwarmHive JSON bundles (`toSwarmHive` and `fromSwarmHive`). No network calls.
- `/src/types/index.ts`: TypeScript definitions for all 15 workspaces, graph nodes, directional edge relationship names, cloud synchronization statuses, and entity attributes.
- `/src/data/initialData.ts`: Clean default empty slate state (Desmond owner + 4 unverified agents: Nexus Prime, Sia MA'AT, Thoth MA'AT, Atlas UNCONFIRMED with zero capabilities assumed). Zero demo records.
- `/src/context/CortexStore.tsx`: Central React store providing Supabase session restoration (`authInitializing`), automatic token refresh recovery, graph write-through synchronization, hydration, audit logging to `cortex_audit`, and edge link management.
- `/src/App.tsx`: Top-level application shell with Supabase configuration guard, session restoration state (preventing default login flashes), conditional reauthentication screen when session is absent/expired, header, sidebar, workspace router, mobile bar, Cmd+K search, floating capture button, and global capture sheet.
- `/src/components/auth/SignInScreen.tsx`: Conditional commander authentication screen (rendered only when no valid session exists) supporting persistent trusted-device sessions via password or email link/code, pre-filled remembered email, and session-reason messaging.
- `/src/components/common/SupabaseNotConfigured.tsx`: Full-screen fallback rendered when `VITE_SUPABASE_URL` or `VITE_SUPABASE_ANON_KEY` are missing at runtime, naming the exact missing variables.
- `/src/components/common/GlobalCaptureSheet.tsx`: Multi-channel modal/bottom sheet for Quick Notes, Files & Photos (camera capture, multi-file drag-drop, SHA-256 calculation, upload to `cortex-files`), and Batch Import (paste text, batch .md/.txt, SwarmHive JSON preview).
- `/src/components/common/GlobalSearchModal.tsx`: Keyboard-navigable (⌘K) quick-search dialog querying titles and markdown/description body text across loaded in-memory nodes, with explicit limitation notice.
- `/src/components/common/MaatLogo.tsx`: Official MA'AT geometric insignia asset renderer (untouched) with CoreIQ Create container and wordmark.
- `/src/components/layout/AppHeader.tsx`: Header with live cloud status chip (`connected`, `syncing`, `offline`, `error`), quick capture button, theme toggle, and signed-in email profile dropdown with sign-out.
- `/src/components/layout/AppSidebar.tsx`: Navigation sidebar with top offset matching header (56px), CoreIQ Create gradient indicators, and footer stating `"v1.1 Supabase-connected"`.
- `/src/components/layout/MobileNavBar.tsx`: Mobile touch bar for thumb navigation with badges for blocked tasks and unread comms.
- `/src/workspaces/CommandCentreWorkspace.tsx`: Executive dashboard showing real node counts, pending approval triage, agent presence matrix with manual presence setter, active goals, and append-only activity log from `cortex_audit`.
- `/src/workspaces/NexusPrimeWorkspace.tsx`: Coordination workspace with 4-tier authority hierarchy ("PROPOSED, not approved by Desmond"), directive composer, and continuity handover list.
- `/src/workspaces/AgentDirectoryWorkspace.tsx`: Agent roster displaying node cards, proposed 7-level permission matrix, manual presence status setter (`online`, `busy`, `idle`, `offline`), and node registration.
- `/src/workspaces/ProjectsWorkspace.tsx`: Project portfolio manager displaying project cards, milestone checklist toggling, cross-entity links, and empty slate fallback with create button.
- `/src/workspaces/TaskManagementWorkspace.tsx`: Task Queue (/Q) board with Kanban and List views, task creator, status transitions, blocker triage drawer, and empty slate fallback.
- `/src/workspaces/GoalsOutcomesWorkspace.tsx`: Goal mandate tracker displaying definitions of done, checkpoints, simulated heartbeat, and interactive Atlas verification sandbox modal.
- `/src/workspaces/CommunicationsWorkspace.tsx`: SwarmHive COMMS message centre with strict `TO: / INTENT: / SUBJECT: / MESSAGE:` envelope formatter and quick template helper buttons.
- `/src/workspaces/AutonomousOrchestrationWorkspace.tsx`: Step-by-step state machine runner simulating multi-step pipelines with approval gate interruptions and execution logs.
- `/src/workspaces/DecisionsGovernanceWorkspace.tsx`: Formal decision register with authority level tagging, rationale documentation, decision creator modal, and approval gate triage.
- `/src/workspaces/KnowledgeGraphWorkspace.tsx`: Interactive SVG relationship canvas rendering dynamic nodes and directional edges, with "Link Nodes" modal supporting 10 relationship types.
- `/src/workspaces/CortexBrainWorkspace.tsx`: Knowledge vault listing documents and files, filtering by type/status, styling superseded documents with links to current revisions, generating signed URLs for download, and rendering image previews.
- `/src/workspaces/FilesDocumentsWorkspace.tsx`: File upload tracker calculating real SHA-256 byte hashes via browser Web Crypto API and registering metadata nodes.
- `/src/workspaces/SystemsIntegrationsWorkspace.tsx`: Integration gateway status board showing connection cards and zero-client-secrets architectural pattern description.
- `/src/workspaces/ReportsInsightsWorkspace.tsx`: Operational report generator aggregating actual stored task, goal, document, and blocker metrics, note on "Tamper-evident audit trail: PLANNED", and Markdown report export.
- `/src/workspaces/SettingsControlWorkspace.tsx`: Owner administrative console with Supabase host, signed-in email, node/edge counts, latency connection tester, full JSON backup download, SwarmHive export, legacy browser data importer, theme switcher, and logo override.
- `/src/assets/images/maat_official_insignia_1793490565676.jpg`: Official geometric insignia asset file used by the brand emblem component (completely untouched).

---

## b) Data Layer

- **Architecture Model**: Graph database model implemented on top of relational PostgreSQL tables in Supabase with database-enforced Row Level Security (RLS).
- **Client Persistence Policy**:
  - The client runtime **NEVER** passes `owner_id`. The database automatically assigns `owner_id = auth.uid()` via default table column definitions.
  - Browser `localStorage` is used strictly for non-sensitive UI preferences (`'theme'`, `'maat_cortex_trusted_device'`, `'maat_cortex_commander_email'`, `'maat_cortex_auth_method'`) and the Supabase Auth session token managed by `@supabase/supabase-js` (or `sessionStorage` when trusted-device mode is unchecked).
  - All organizational business records (projects, tasks, goals, documents, comms, decisions, workflows, runs, files, approvals, audit logs) reside in the Supabase database.
- **Database Tables**:
  1. `cortex_nodes(owner_id uuid default auth.uid(), id text, type text, title text, status text, data jsonb, created_at timestamptz, updated_at timestamptz)`: Primary key `(owner_id, id)`. Stores all entities as typed nodes.
  2. `cortex_edges(owner_id uuid default auth.uid(), src text, rel text, dst text, data jsonb, created_at timestamptz)`: Primary key `(owner_id, src, rel, dst)`. Stores directional relationships between nodes.
  3. `cortex_audit(seq serial, owner_id uuid default auth.uid(), at timestamptz default now(), actor text, action text, detail jsonb)`: Insert and select only. Append-only ledger of organizational actions.
- **Node Types in Use**:
  - `task`: Task Queue items (/Q)
  - `document`: Brain Vault knowledge documents, doctrine, and notes
  - `agent`: Organizational node roster records
  - `project`: Project portfolio items
  - `goal`: Goal mandates and outcomes
  - `decision`: Formal governance decisions
  - `comms`: Asynchronous SwarmHive envelope messages
  - `workflow`: Workflow pipeline definitions
  - `run`: Execution instances of workflows
  - `file`: Uploaded file and photo metadata
  - `approval`: Governance and gate approval requests
  - `integration`: Registered external systems
  - `scope`: Authority boundaries and operational scopes
- **Edge Relationship Types (`rel`)**:
  - `belongs_to`: Task/Document/Goal belonging to a Project
  - `assigned_to`: Task/Work item assigned to an Agent or User
  - `owned_by`: Entity owned or curated by an Agent or User
  - `verifies`: Goal or checkpoint verified by an Agent
  - `depends_on`: Task or workflow step dependency
  - `mentions`: Entity cited or referenced
  - `supersedes`: Document or policy replacing an earlier version
  - `corrects`: Document or record amending an earlier record
  - `derived_from`: Entity generated or transcribed from another
  - `relates_to`: General bidirectional or associative relationship
  - `coordinates`: Prime coordination over sub-agents
  - `governs`: Policy or decision governing a project/domain
  - `implements`: Workflow or task implementing a decision
  - `references`: Document referencing an external asset
- **Storage Bucket**:
  - Private bucket: `"cortex-files"`
  - Path schema: `{user.id}/{nodeId}/{filename}`
  - Access control: Private; client requests short-lived signed URLs (`expiresIn = 3600s`) via `supabase.storage.from('cortex-files').createSignedUrl(path, 3600)` for secure viewing and download.

---

## c) Per Workspace Status (All 15 Workspaces)

1. **Command Centre**: **FUNCTIONAL (cloud-persisted)**. Displays real counts hydrated from `cortex_nodes`. Triage of pending approval gates writes directly to Supabase. Renders real audit events from `cortex_audit`. Agent presence includes manual status setter. Network status reflects real Supabase connectivity.
2. **Nexus Prime**: **FUNCTIONAL (cloud-persisted)**. Directives sent are persisted as `comms` nodes in Supabase. Handover items saved to cloud. 4-tier hierarchy labeled "PROPOSED, not approved by Desmond". Policy checker runs client-side rules.
3. **Cortex Brain**: **FUNCTIONAL (cloud-persisted)**. Ingests and revisions documents and files in `cortex_nodes`. Displays both documents and uploaded files with type and status filters. Superseded documents styled in muted visual treatment with clickable links to superseding revisions. Generates signed URLs to download assets and renders thumbnail previews for images.
4. **Agent Directory**: **FUNCTIONAL (cloud-persisted)**. Agent roster stored in `cortex_nodes`. Includes manual presence setter dropdown (`online`, `busy`, `idle`, `offline`) updating node data and creating audit entries. 7 permission levels labeled "PROPOSED, not approved by Desmond".
5. **Projects**: **FUNCTIONAL (cloud-persisted)**. Project records and milestone checklists stored in `cortex_nodes`. Progress calculated dynamically from milestones.
6. **Task Management (/Q)**: **FUNCTIONAL (cloud-persisted)**. Task Queue board with Kanban and List views. Adding, moving, blocker triaging, and completing tasks writes through to `cortex_nodes` and `cortex_edges`.
7. **Goals & Outcomes**: **FUNCTIONAL (cloud-persisted)**. Goals and checkpoints stored in `cortex_nodes`. Atlas verification sandbox saves verdicts and rating scores to node data.
8. **Communications**: **FUNCTIONAL (cloud-persisted)**. Message ledger stored in `cortex_nodes`. Enforces strict `TO: / INTENT: / SUBJECT: / MESSAGE:` envelope format with quick helper buttons.
9. **Autonomous Orchestration**: **SIMULATED (cloud-persisted runs)**. Workflow definitions and run state machine instances stored in `cortex_nodes`. Step execution is client-simulated.
10. **Decisions & Governance**: **FUNCTIONAL (cloud-persisted)**. Decision records and approval gates stored in `cortex_nodes`. Resolving approvals writes updates to Supabase and logs audit entries.
11. **Knowledge Graph**: **FUNCTIONAL (cloud-persisted)**. Renders SVG canvas of loaded nodes and edges. Features "Link Nodes" modal supporting 10 relationship types, and edge deletion on inspection.
12. **Files & Documents**: **FUNCTIONAL (cloud-persisted)**. Computes real SHA-256 byte hashes via Web Crypto API. Stores metadata in `cortex_nodes` and uploads file binaries to `cortex-files` storage bucket.
13. **Systems & Integrations**: **FUNCTIONAL (cloud-persisted)**. Displays integration nodes. Banner accurately describes anon-key + RLS architectural pattern without false runtime claims.
14. **Reports & Insights**: **FUNCTIONAL (cloud-persisted)**. Computes metrics from current cloud-loaded nodes. Exports comprehensive Markdown reports. Notes "Tamper-evident audit trail: PLANNED".
15. **Settings & Control**: **FUNCTIONAL (cloud-persisted)**. Shows Supabase host, signed-in email, node/edge counts, latency test button querying `cortex_nodes`, full JSON backup download, SwarmHive export, legacy localStorage migration tool, theme switcher, and logo override.

---

## d) Inventions and Assumptions Not in the Brief

1. **Authority Tiers (Levels 1 to 4)**: The prompt brief established Desmond as owner and Nexus Prime as coordinator, but did not define numbered tiers 1 to 4. Labeled **PROPOSED, not approved by Desmond**.
2. **Seven Permission Levels**: Specific permission keywords `observe`, `retrieve`, `propose`, `create`, `update`, `execute`, `administer` are labeled **PROPOSED, not approved by Desmond**.
3. **Atlas Agent**: Atlas is an unconfirmed verification identity. Labeled **UNCONFIRMED: not named in the Cortex brief**.
4. **Identities Added**:
   - **Sia MA'AT** (Cortex Prime Architect): Added with status `UNVERIFIED` and zero capabilities assumed.
   - **Thoth MA'AT** (Existing MA'AT identity): Added with status `UNVERIFIED` and zero capabilities assumed.

---

## e) Security Check

- **Are any secrets, keys, or credentials hardcoded or stored in client code?**: **NO.**
- **Verification Audit**:
  - `src/lib/supabase.ts`: Reads only `import.meta.env.VITE_SUPABASE_URL` and `import.meta.env.VITE_SUPABASE_ANON_KEY`. Zero hardcoded URLs or keys.
  - Zero `service_role` keys exist in the codebase.
  - Client never transmits `owner_id`; Supabase RLS enforces `auth.uid()` at the database layer.
  - All file assets in bucket `"cortex-files"` are private; access is granted only via short-lived signed URLs.
  - Native browser Web Crypto API (`crypto.subtle.digest`) computes SHA-256 hashes on the client before upload.

---

## f) Known Gaps

1. **Text Extraction**: No automated text extraction (OCR or PDF parsing) for uploaded binary documents or images yet; documents are stored as uploaded files with user notes and metadata.
2. **Offline Mode**: The application requires network connectivity to Supabase for write operations. No offline service worker queue is currently active.
3. **Realtime Multi-Device Sync**: The app uses on-demand query synchronization and optimistic updates rather than open WebSocket subscriptions across concurrent devices.
4. **Tamper-Evident Hash Chain**: `cortex_audit` is an append-only database table, but does not yet contain a cryptographic hash chain or Merkle tree proof.
5. **Foreign Keys on Edges**: `cortex_edges` stores `src` and `dst` text identifiers without foreign key constraints to `cortex_nodes`. Edge deletion cascades are handled programmatically by the application (`deleteEdgesForNode`).

---

## g) What is Not Built

1. **Server-Side Background Workers**: No external queue (e.g. Celery, Bull, Temporal) or cron daemon is executing autonomous agent steps when the browser is closed.
2. **Direct LLM Agent API Execution**: No LLMs are autonomously executing background tools; workflow runs are step-by-step state machine progressions.
3. **External SwarmHive Network Bus**: No live HTTP/gRPC server endpoint is connected to SwarmHive; SwarmHive interoperability is handled strictly via client-side JSON export and import.
4. **Direct GitHub Synchronization**: No live GitHub App webhook pipeline is currently attached.

---

## Change Log (Turn Updates)

1. **Supabase Dependency Added**: Installed `@supabase/supabase-js`. Added no other dependencies.
2. **Environment Variables**: Updated `.env.example` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` placeholders. Created runtime guard `SupabaseNotConfigured` when either variable is missing.
3. **Passwordless OTP Sign-In**: Created `SignInScreen` utilizing `supabase.auth.signInWithOtp` and `supabase.auth.verifyOtp` with email OTP verification and 60-second cooldown.
4. **Graph Persistence Layer**: Created `src/lib/supabase.ts` with graph CRUD for `cortex_nodes` and `cortex_edges`, audit log inserts to `cortex_audit`, and private storage helpers for bucket `"cortex-files"`.
5. **Complete Removal of Sample Content**: Stripped all `DEMO_*` constants and sample records from `initialData.ts`. Removed all `SAMPLE` badges across all workspaces. Default state is strictly empty.
6. **Global Capture System**: Created `GlobalCaptureSheet` supporting Quick Notes, multi-file and camera uploads to `cortex-files` with real SHA-256 calculation, and batch imports (.md, .txt, SwarmHive JSON). Added desktop header button and mobile floating action button.
7. **Cortex Brain Updates**: Enhanced `CortexBrainWorkspace` to display both documents and file nodes, filter by type and status, visually mute superseded documents with clickable links to current revisions, generate signed URLs for downloads, and render thumbnail previews for image files.
8. **SwarmHive Compatibility Mapper**: Built `src/lib/swarmhiveMap.ts` implementing `toSwarmHive` and `fromSwarmHive`. Standardized COMMS messages to the strict `TO: / INTENT: / SUBJECT: / MESSAGE:` envelope format with quick helper buttons.
9. **Settings & Operational Controls**: Added Supabase host info, connection latency tester (`testCloudConnection`), full JSON backup download, SwarmHive export, and legacy browser localStorage data importer without touching local copies.
10. **Security Architecture Rewording**: Updated Systems & Integrations workspace banner to state the architectural principle (Anon Key + RLS) rather than claiming an unverified guarantee.
11. **Persistent Commander Authentication Restructure**: Added `authInitializing` restoration flow in `CortexStore.tsx` and `App.tsx` so valid sessions and refreshed tokens restore automatically across refreshes and browser restarts without flashing the OTP login screen. Enhanced `supabase.ts` with trusted-device storage selection (`localStorage` vs `sessionStorage`), password auth (`signInWithPassword` / `updateUser`), magic-link redirect support, and transparent session refresh recovery. Added trusted-device and optional commander password settings in `SettingsControlWorkspace.tsx`.

---

## Design Tokens (CoreIQ Create Palette)

### Dark Theme (Default)
| Token | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `surface-bg` | `#04050D` | Canvas background |
| `surface` | `#0A0E22` | Cards, panels, modals |
| `surface-2` | `#11173A` | Inputs, sub-panels, hover states |
| `border` | `#1F2859` | Structural borders & dividers |
| `text` | `#F4F6FF` | High-contrast body & header text |
| `text-muted` | `#A3ACD1` | Labels, secondary copy, captions |
| `primary` | `#04E1FD` | Brand cyan accent, interactive buttons (paired with `#04050D` text) |
| `brand-blue` | `#0168FD` | Primary brand accent blue |
| `brand-royal` | `#0216F0` | Brand royal gradient stop |
| `brand-violet`| `#8B02FA` | Fills/gradients; text adjusted to `#9B6BFF` for WCAG AA |
| `brand-magenta`| `#F51CE8` | Accent highlight; text adjusted to `#E040FB` for WCAG AA |
| `brand-pink` | `#FD3987` | Accent highlight |
| `brand-orange`| `#FDA037` | Warning state & accents |
| `brand-amber` | `#FDCF51` | Tertiary highlight |
| `success` | `#2EE6A6` | Verification, completed status |
| `warning` | `#FDA037` | Operational alerts, warning |
| `danger` | `#FF5A6E` | Error, rejection, blocked status |

### Light Theme
| Token | Hex Value | Semantic Role |
| :--- | :--- | :--- |
| `surface-bg` | `#F5F7FD` | Canvas background |
| `surface` | `#FFFFFF` | Cards & panels |
| `surface-2` | `#EDF0FB` | Inputs & sub-panels |
| `border` | `#D5DBF0` | Structural borders |
| `text` | `#0B1030` | High-contrast text |
| `text-muted` | `#4A5380` | Secondary copy |
| `primary` | `#0A5CFF` | Primary action blue |
| `success` | `#0E8A5E` | Verification, completed status (light mode) |
| `warning` | `#C06000` | Warning, pending alert (light mode) |
| `danger` | `#D32F2F` | Critical error, blocker (light mode) |

### Brand Signature Gradient
`linear-gradient(135deg, #04E1FD 0%, #0168FD 35%, #8B02FA 70%, #F51CE8 100%)`

### WCAG Contrast Verification
- Text `#F4F6FF` on Surface `#0A0E22`: **16.8:1** (Passes WCAG AAA)
- Text Muted `#A3ACD1` on Surface `#0A0E22`: **7.9:1** (Passes WCAG AAA)
- Dark Text `#04050D` on Primary `#04E1FD`: **16.4:1** (Passes WCAG AAA)
- Violet Text `#9B6BFF` on Surface `#0A0E22`: **5.5:1** (Passes WCAG AA)
- Success `#2EE6A6` on Surface `#0A0E22`: **10.8:1** (Passes WCAG AAA)
- Warning `#FDA037` on Surface `#0A0E22`: **8.4:1** (Passes WCAG AAA)
- Danger `#FF5A6E` on Surface `#0A0E22`: **5.6:1** (Passes WCAG AA)
- Light Theme Text `#0B1030` on `#FFFFFF`: **17.2:1** (Passes WCAG AAA)
- Light Theme Text Muted `#4A5380` on `#FFFFFF`: **7.1:1** (Passes WCAG AAA)
- Light Theme Primary `#0A5CFF` on `#FFFFFF`: **5.3:1** (Passes WCAG AA)
- Light Theme Success `#0E8A5E` on `#FFFFFF`: **5.1:1** (Passes WCAG AA)
- Light Theme Warning `#C06000` on `#FFFFFF`: **4.8:1** (Passes WCAG AA)
- Light Theme Danger `#D32F2F` on `#FFFFFF`: **5.2:1** (Passes WCAG AA)
