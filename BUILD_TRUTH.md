# MA'AT CORTEX OS — BUILD TRUTH RECORD

**Status**: PROTOTYPE (SIMULATED DATA). No live systems connected.  
**Audience**: Desmond (Owner & Commander) and Engineering Reviewers.  
**Principle**: Absolute architectural honesty. Nothing is described as working unless actually verified and running.

---

## a) File Inventory

- `/.env.example`: Example environment configuration template containing placeholders for GEMINI_API_KEY and APP_URL.
- `/.gitignore`: Specifies git untracked files (node_modules, dist, local env files).
- `/bun.lock`: Bun lockfile for pinned dependency versions.
- `/index.html`: Web application entry HTML containing root mounting node and metadata headers.
- `/metadata.json`: AI Studio applet capability configuration and descriptor.
- `/package.json`: NPM package manifest with dependencies (React 19, Vite 8, Tailwind CSS v4, Lucide React).
- `/tsconfig.json`: TypeScript compiler configuration targeting ES2022 with bundler module resolution.
- `/vite.config.ts`: Vite build configuration integrating React and Tailwind CSS v4 plugins.
- `/src/main.tsx`: Client-side React entry point mounting the root application to DOM.
- `/src/index.css`: Global CSS entry importing Tailwind CSS v4 styling rules.
- `/src/App.tsx`: Main application shell managing the top global warning banner, layout, mobile navigation, and workspace routing.
- `/src/types/index.ts`: TypeScript definitions for all 15 workspaces, relational entities, statuses, and permissions.
- `/src/data/initialData.ts`: Minimum structural seed templates and schemas with `isSeed` flags, empty audit events, unverified roster entries, and honest mock data.
- `/src/context/CortexStore.tsx`: Central React context provider managing local state, localStorage synchronization under key prefix `maat_cortex_os_v2`, CRUD mutators, relationship graph derivation, and simulated audit logging.
- `/src/components/common/MaatLogo.tsx`: Brand emblem component rendering the official MA'AT geometric insignia asset or SVG fallback.
- `/src/components/common/GlobalSearchModal.tsx`: Keyboard-navigable (⌘K) quick-search dialog querying tasks, brain documents, decisions, and agents across stored entities.
- `/src/components/layout/AppHeader.tsx`: Desktop top bar displaying workspace breadcrumbs, ⌘K trigger, approval count, theme toggle, and Desmond owner profile badge.
- `/src/components/layout/AppSidebar.tsx`: Fixed navigation drawer with grouped workspace links, live count badges, and simulated Cortex Core status.
- `/src/components/layout/MobileNavBar.tsx`: Fixed bottom touch bar designed for mobile and Samsung landscape ergonomic thumb navigation.
- `/src/workspaces/CommandCentreWorkspace.tsx`: Executive dashboard displaying metric counters, pending approval triage, agent presence matrix, active goals, recent tasks, and real audit event stream.
- `/src/workspaces/NexusPrimeWorkspace.tsx`: Coordination workspace with the proposed 4-tier authority hierarchy, SwarmHive directive composer, policy checker simulator, and continuity handover list.
- `/src/workspaces/AgentDirectoryWorkspace.tsx`: Agent roster displaying node cards, proposed 7-level permission matrix, node registration modal, and inspection modal.
- `/src/workspaces/ProjectsWorkspace.tsx`: Project portfolio manager displaying project cards, milestone checklist toggling, and relational links to tasks, goals, and documents.
- `/src/workspaces/TaskManagementWorkspace.tsx`: Task Queue (/Q) board with Kanban (including Pending column) and List views, task creator, status transitions, and blocker management triage drawer.
- `/src/workspaces/GoalsOutcomesWorkspace.tsx`: Goal mandate tracker displaying definitions of done, checkpoints, simulated heartbeat, and interactive Atlas verification sandbox modal.
- `/src/workspaces/CommunicationsWorkspace.tsx`: SwarmHive COMMS message centre with TO/INTENT/SUBJECT envelope composer, message threading, unread toggling, and scope filtering.
- `/src/workspaces/AutonomousOrchestrationWorkspace.tsx`: Step-by-step state machine runner simulating multi-step pipelines with approval gate interruptions, live execution logs, and pipeline designer.
- `/src/workspaces/DecisionsGovernanceWorkspace.tsx`: Formal decision register with proposed authority level tagging, rationale documentation, decision creator modal, and approval gate triage.
- `/src/workspaces/KnowledgeGraphWorkspace.tsx`: Interactive SVG relationship canvas rendering dynamic nodes and directional edges derived from stored tasks, goals, projects, agents, and documents.
- `/src/workspaces/FilesDocumentsWorkspace.tsx`: File upload metadata tracker recording file sizes, SHA-256 hashes, linked entities, and simulated download triggers.
- `/src/workspaces/SystemsIntegrationsWorkspace.tsx`: Integration gateway status board showing connection cards, mock health check probers, and MCP tool boundary specifications.
- `/src/workspaces/ReportsInsightsWorkspace.tsx`: Operational report generator aggregating actual stored task, goal, document, and blocker metrics with Markdown report export.
- `/src/workspaces/SettingsControlWorkspace.tsx`: Owner administrative console with custom emblem URL configuration, theme switcher, clean empty state wipe, template restoration, and full JSON state backup export.
- `/src/assets/images/maat_official_insignia_1793490565676.jpg`: Official geometric insignia asset file used by the brand emblem component.

---

## b) Data Layer

- **State Storage Mechanism**: In-memory React state via React Context (`CortexStoreContext`), synchronized synchronously to browser `localStorage` on every entity mutation using React `useEffect` hooks.
- **LocalStorage Keys (Storage Version prefix: `maat_cortex_os_v2_`)**:
  1. `maat_cortex_os_v2_agents`: JSON array of Agent records.
  2. `maat_cortex_os_v2_scopes`: JSON array of AgentScope records.
  3. `maat_cortex_os_v2_projects`: JSON array of Project records.
  4. `maat_cortex_os_v2_tasks`: JSON array of Task records.
  5. `maat_cortex_os_v2_goals`: JSON array of Goal records.
  6. `maat_cortex_os_v2_comms`: JSON array of CommsMessage records.
  7. `maat_cortex_os_v2_documents`: JSON array of KnowledgeDocument records.
  8. `maat_cortex_os_v2_decisions`: JSON array of DecisionRecord records.
  9. `maat_cortex_os_v2_workflows`: JSON array of WorkflowDefinition records.
  10. `maat_cortex_os_v2_workflowRuns`: JSON array of WorkflowRun execution instances.
  11. `maat_cortex_os_v2_files`: JSON array of FileRecord metadata items.
  12. `maat_cortex_os_v2_integrations`: JSON array of IntegrationRecord status items.
  13. `maat_cortex_os_v2_approvals`: JSON array of ApprovalRequest gates.
  14. `maat_cortex_os_v2_audit`: JSON array of AuditEvent records.
- **Reset Behavior**:
  - All 14 localStorage keys are permanently cleared when a user clears their browser cache or uses incognito mode. On next visit, initial fallback templates from `src/data/initialData.ts` are reloaded.
  - "Clear to Empty Slate" in Settings wipes work entities (tasks, projects, goals, comms, documents, decisions, workflow runs, files, approvals) leaving a clean board with only coordinator Nexus Prime in the roster.
  - "Reload Templates" in Settings re-seeds from `src/data/initialData.ts`.
  - The audit ledger starts completely empty (`[]`) on initial load and only records actions actually taken in the user session. All simulated in-app actions are tagged `[SIMULATED]`.

---

## c) Per Workspace Status (All 15 Workspaces)

1. **Command Centre**: **REAL & SIMULATED**. Displays real stored counts, active projects, and queue workloads. Resolving approval gates commits live audit events to state. Agent presence and heartbeat displays are SIMULATED.
2. **Nexus Prime**: **REAL & SIMULATED**. Composing directives writes real messages to the COMMS store. The 4-tier hierarchy is marked PROPOSED. Node status and interactive governance simulator are SIMULATED state toggles.
3. **Cortex Brain**: **REAL**. Fully functional document authoring, revision incrementing, searching, tag filtering, category classification, and Markdown export backed by localStorage.
4. **Agent Directory**: **REAL & SIMULATED**. Real local CRUD for registering nodes, updating attributes, archiving, and inspecting. SIMULATED for agent intelligence (no LLMs are executing autonomous background tasks).
5. **Projects**: **REAL**. Real creation of projects, interactive milestone checkbox toggling that dynamically re-computes progress percentage, and cross-entity relationship navigation.
6. **Task Management (/Q)**: **REAL**. Real task authoring, Kanban drag/column transitions (including Pending, Queued, In Progress, Blocked, Review, Completed), List view, blocker category triage, and deletion.
7. **Goals & Outcomes**: **REAL & SIMULATED**. Real creation of goal mandates, DoD definition, and manual recording of Atlas verification verdicts. Heartbeat is SIMULATED. Checkpoint testing is manual.
8. **Communications**: **REAL**. Real composition of SwarmHive TO/INTENT/SUBJECT messages, unread/read state toggling, and scope filtering stored in localStorage.
9. **Autonomous Orchestration**: **SIMULATED**. A local state machine runner that advances mock pipeline steps, triggers simulated approval halts, accepts Desmond approvals to resume, and appends log strings. No external tools are called.
10. **Decisions & Governance**: **REAL**. Real recording of formal decision records, options evaluated, rationales, and approval gate sign-offs.
11. **Knowledge Graph**: **REAL**. Dynamically derives SVG graph nodes and relational edges from current tasks, goals, projects, agents, and documents stored in context.
12. **Files & Documents**: **REAL & SIMULATED**. Real tracking of file metadata, category tagging, SHA-256 hashes, and record deletion. SIMULATED for actual file storage (no cloud storage bucket connected).
13. **Systems & Integrations**: **UI ONLY & SIMULATED**. Displays connection cards, mock tool signatures, and simulated timer prober. No live MCP, GitHub, or PostgreSQL connections exist.
14. **Reports & Insights**: **REAL**. Computes actual quantitative statistics across all stored tasks, goals, documents, and blockers, and generates a downloadable Markdown report.
15. **Settings & Control**: **REAL**. Allows live custom logo URL override, light/dark theme toggle, clean empty state wipe, template restore, and complete JSON database backup export.

---

## d) Inventions and Assumptions Not in the Brief

1. **Authority Tiers (Levels 1 to 4)**: The prompt brief established Desmond as owner and Nexus Prime as coordinator, but did not define numbered tiers 1 to 4. Tiers 1 (Execution), 2 (Verification), 3 (Coordination), and 4 (Supreme) were invented as a UX mental model and are labeled **PROPOSED, not approved by Desmond**.
2. **Seven Permission Levels**: The specific permission keywords `observe`, `retrieve`, `propose`, `create`, `update`, `execute`, `administer` were assumed as a standard RBAC model for the prototype and are labeled **PROPOSED, not approved by Desmond**.
3. **Atlas Agent**: Atlas was assumed in the prototype as an independent verification capability for Definition of Done auditing. Atlas was NOT named in the Cortex brief. Atlas is explicitly marked: **UNCONFIRMED: not named in the Cortex brief**.
4. **Added Identities**:
   - **Sia MA'AT** (Cortex Prime Architect): Added with status `UNVERIFIED` and zero capabilities assumed.
   - **Thoth MA'AT** (Existing MA'AT identity): Added with status `UNVERIFIED` and zero capabilities assumed.
5. **Sample Records & IDs**: Specific sample projects (`MAAT-CTX`), tasks (`TSK-101` to `TSK-104`), goal (`GOL-01`), decisions (`DEC-2026-01`, `DEC-2026-02`), and document codes (`DOC-SOT-01`, `DOC-PRT-02`, `DOC-HND-03`) were invented for prototype illustration. All seeded records bear an `isSeed: true` flag and a visible `SAMPLE` badge.

---

## e) Security Check

- **Are any secrets, keys, or credentials hardcoded or stored in client code?**: **NO.**
- **Verification Audit**:
  - No database credentials, API keys, private tokens, OAuth client secrets, or private keys exist in any client file in `src/`.
  - `.env.example` contains only placeholder variable names (`MY_GEMINI_API_KEY`, `MY_APP_URL`).
  - The Credential Gate (`appr_002`) does not accept, prompt for, or store any key in browser localStorage or state. Its description explicitly states: *"Not implemented. Secrets will be stored server-side only (AI Studio Secrets). Nothing is stored here."*

---

## f) Known Gaps and Bugs

1. **Device Viewport Testing**: `TSK-101` ("Verify Samsung Android landscape viewport layout stability") is marked **PENDING** with the note: *"Not verified. Awaiting Desmond's device test."* While CSS grid breakpoints and responsive styling have been implemented, physical verification on a Samsung Android device has not been performed by the developer.
2. **Local Storage Isolation**: Changes made on one browser/device do not synchronize to another device.
3. **Single User Context**: All in-app actions currently execute under Desmond's profile; multi-user authentication is not connected.
4. **File Uploads**: Files added in the Files workspace only register metadata entries; binary content is not stored in a blob store.
5. **Knowledge Graph Canvas**: The graph visualizer uses an algorithmic 2D force layout mapped into an SVG viewport without full gesture zoom/pan controls.
6. **Simulated Actions in Audit**: Because the system has no live background daemons, actions recorded in the audit trail represent in-app UI operations and are explicitly prefixed `[SIMULATED]`.

---

## g) Not Built

The following components were not built and are NOT live in this prototype:

1. **Server Runtime**: There is no custom backend Express or Node.js server running background jobs, API routing, or data ingestion pipelines.
2. **Database**: No PostgreSQL, Supabase, Cloud SQL, SQLite, or relational database is running or connected.
3. **Authentication**: No live auth service (Supabase Auth, Firebase Auth, OAuth 2.0 PKCE, or session cookies) is active.
4. **MCP (Model Context Protocol)**: No live MCP servers (`cortex-core-mcp`, `github-syncer-mcp`, `vault-reader-mcp`) exist; tool boundaries are interface specifications only.
5. **Autonomous Orchestration**: No background worker queue, Celery, Temporal, or LLM agent runner is active; workflows are simulated through local state machine transitions.
6. **GitHub Integration**: No GitHub App or repository synchronization webhooks are configured.
7. **SwarmHive**: No live inter-agent messaging bus or remote agent runtime is connected; COMMS are stored locally.
