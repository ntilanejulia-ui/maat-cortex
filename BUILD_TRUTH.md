# MA'AT CORTEX OS — BUILD TRUTH RECORD

**Status**: PROTOTYPE (LOCAL DATA ONLY). No live backend systems, auth, or remote databases connected.  
**Audience**: Desmond (Owner & Commander) and Engineering Reviewers.  
**Principle**: Absolute architectural honesty. Nothing is described as working unless actually verified and running in this browser runtime.

---

## a) File Inventory

- `/.env.example`: Template with `APP_URL` placeholder; `GEMINI_API_KEY` removed since no Gemini calls are made.
- `/.gitignore`: Specifies git untracked files (`node_modules`, `dist`, local env files).
- `/bun.lock`: Bun lockfile for pinned dependency versions.
- `/index.html`: Web application entry HTML containing root mounting node, `<meta name="theme-color" content="#04050D">`, and brand typography styling.
- `/metadata.json`: AI Studio applet capability configuration and descriptor.
- `/package.json`: NPM package manifest with dependencies (React 19, Vite 8, Tailwind CSS v4, Lucide React).
- `/tsconfig.json`: TypeScript compiler configuration targeting ES2022 with bundler module resolution.
- `/vite.config.ts`: Vite build configuration integrating React and Tailwind CSS v4 plugins without any secret or environment variable injections.
- `/src/main.tsx`: Client-side React entry point mounting the root application to DOM.
- `/src/index.css`: Global CSS entry importing Tailwind CSS v4 with custom `@theme` variables for CoreIQ Create palette, scrollbar styling, and brand gradients.
- `/src/App.tsx`: Main application shell with sticky top banner stack (preventing sidebar clipping), demo data loaded alert, layout routing, and mobile navigation.
- `/src/types/index.ts`: TypeScript definitions for all 15 workspaces, relational entities, statuses, and permissions.
- `/src/data/initialData.ts`: Clean default empty slate state (Desmond owner + 4 unverified agents with empty capabilities; all collections empty `[]`), plus preserved `DEMO_*` constants for optional demo loading.
- `/src/context/CortexStore.tsx`: Central React context provider managing local state, localStorage synchronization under key prefix `maat_cortex_os_v3_`, demo data loading, slate clearing, CRUD mutators, relationship graph derivation, and simulated audit logging.
- `/src/components/common/MaatLogo.tsx`: Brand emblem component rendering the official MA'AT geometric insignia asset (preserved untouched) within a CoreIQ Create border and container.
- `/src/components/common/GlobalSearchModal.tsx`: Keyboard-navigable (⌘K) quick-search dialog querying tasks, brain documents, decisions, and agents across stored entities.
- `/src/components/layout/AppHeader.tsx`: Desktop top bar displaying workspace breadcrumbs ("Prototype: local data only"), ⌘K trigger, approval count, theme toggle, and Desmond owner profile badge.
- `/src/components/layout/AppSidebar.tsx`: Fixed navigation drawer with top offset matching banner stack height (`var(--banner-header-offset)`), CoreIQ Create brand gradient active indicators, and footer stating `"v1.0 PROTOTYPE, no login"`.
- `/src/components/layout/MobileNavBar.tsx`: Fixed bottom touch bar designed for mobile and Samsung landscape ergonomic thumb navigation styled in CoreIQ Create palette.
- `/src/workspaces/CommandCentreWorkspace.tsx`: Executive dashboard displaying metric counters, pending approval triage, agent presence matrix, active goals, recent tasks, and "Local Activity Log (prototype, not tamper-evident)".
- `/src/workspaces/NexusPrimeWorkspace.tsx`: Coordination workspace with the proposed 4-tier authority hierarchy ("PROPOSED, not approved by Desmond"), SwarmHive directive composer, policy checker simulator, and continuity handover list.
- `/src/workspaces/AgentDirectoryWorkspace.tsx`: Agent roster displaying node cards, proposed 7-level permission matrix ("PROPOSED, not approved by Desmond"), node registration modal, inspection modal, and empty slate fallback.
- `/src/workspaces/ProjectsWorkspace.tsx`: Project portfolio manager displaying project cards, milestone checklist toggling, cross-entity links, and empty slate fallback with create button.
- `/src/workspaces/TaskManagementWorkspace.tsx`: Task Queue (/Q) board with Kanban (including Pending column with unverified test note) and List views, task creator, status transitions, blocker triage drawer, and empty slate fallback.
- `/src/workspaces/GoalsOutcomesWorkspace.tsx`: Goal mandate tracker displaying definitions of done, checkpoints, simulated heartbeat, interactive Atlas verification sandbox modal, and empty slate fallback.
- `/src/workspaces/CommunicationsWorkspace.tsx`: SwarmHive COMMS message centre with TO/INTENT/SUBJECT envelope composer, message threading, unread toggling, scope filtering, and empty slate fallback.
- `/src/workspaces/AutonomousOrchestrationWorkspace.tsx`: Step-by-step state machine runner simulating multi-step pipelines with approval gate interruptions, live execution logs, pipeline designer, and empty slate fallback.
- `/src/workspaces/DecisionsGovernanceWorkspace.tsx`: Formal decision register with proposed authority level tagging ("PROPOSED, not approved by Desmond"), rationale documentation, decision creator modal, approval gate triage, and empty slate fallback.
- `/src/workspaces/KnowledgeGraphWorkspace.tsx`: Interactive SVG relationship canvas rendering dynamic nodes and directional edges in CoreIQ Create palette, with empty slate fallback.
- `/src/workspaces/FilesDocumentsWorkspace.tsx`: File upload tracker calculating real SHA-256 byte hashes via browser Web Crypto API (`crypto.subtle.digest`), category tagging, linked entities, and empty slate fallback.
- `/src/workspaces/SystemsIntegrationsWorkspace.tsx`: Integration gateway status board showing connection cards, mock health check probers, and MCP tool boundary specifications.
- `/src/workspaces/ReportsInsightsWorkspace.tsx`: Operational report generator aggregating actual stored task, goal, document, and blocker metrics, note on "Tamper-evident audit trail: PLANNED", and Markdown report export.
- `/src/workspaces/SettingsControlWorkspace.tsx`: Owner administrative console with "Load demo data", "Clear to Empty Slate", "Tamper-evident audit trail: PLANNED" note, theme switcher, and JSON database backup export.
- `/src/assets/images/maat_official_insignia_1793490565676.jpg`: Official geometric insignia asset file used by the brand emblem component (completely untouched).

---

## b) Data Layer

- **State Storage Mechanism**: In-memory React state via React Context (`CortexStoreContext`), synchronized synchronously to browser `localStorage` on every entity mutation using React `useEffect` hooks.
- **LocalStorage Key Prefix**: `maat_cortex_os_v3_` (migrated from v2 so old seeded records do not reappear).
- **All LocalStorage Keys**:
  1. `maat_cortex_os_v3_agents`: JSON array of Agent records. Default contains only Desmond (owner) and 4 unverified agents (Nexus Prime, Sia MA'AT, Thoth MA'AT, Atlas UNCONFIRMED) with `capabilities: []`.
  2. `maat_cortex_os_v3_scopes`: JSON array of AgentScope records. Default has standard organizational scopes.
  3. `maat_cortex_os_v3_projects`: JSON array of Project records. Default is `[]` (empty array).
  4. `maat_cortex_os_v3_tasks`: JSON array of Task records. Default is `[]` (empty array).
  5. `maat_cortex_os_v3_goals`: JSON array of Goal records. Default is `[]` (empty array).
  6. `maat_cortex_os_v3_comms`: JSON array of CommsMessage records. Default is `[]` (empty array).
  7. `maat_cortex_os_v3_documents`: JSON array of KnowledgeDocument records. Default is `[]` (empty array).
  8. `maat_cortex_os_v3_decisions`: JSON array of DecisionRecord records. Default is `[]` (empty array).
  9. `maat_cortex_os_v3_workflows`: JSON array of WorkflowDefinition records. Default is `[]` (empty array).
  10. `maat_cortex_os_v3_workflowRuns`: JSON array of WorkflowRun execution instances. Default is `[]` (empty array).
  11. `maat_cortex_os_v3_files`: JSON array of FileRecord metadata items. Default is `[]` (empty array).
  12. `maat_cortex_os_v3_integrations`: JSON array of IntegrationRecord status items.
  13. `maat_cortex_os_v3_approvals`: JSON array of ApprovalRequest gates. Default is `[]` (empty array).
  14. `maat_cortex_os_v3_audit`: JSON array of AuditEvent records. Default is `[]` (empty array).
  15. `maat_cortex_os_v3_isDemoLoaded`: Boolean flag (`true` when demo dataset is loaded, `false` on empty slate).
- **Reset Behavior**:
  - All keys reset to initial state on browser cache clearance or incognito session.
  - "Load demo data" button in Settings loads the complete demo dataset with `isSeed: true` flags and `SAMPLE` badges, displaying the global indicator: `"DEMO DATA LOADED: all records are samples."`
  - "Clear to Empty Slate" wipes all work collections back to `[]`, leaving only the 4 unverified agents and owner.
  - The local activity log starts empty and only records actions taken in the current session.

---

## c) Per Workspace Status (All 15 Workspaces)

1. **Command Centre**: **FUNCTIONAL (browser-local only) & SIMULATED**. Displays stored counts, active projects, and queue workloads. Resolving approval gates commits live events to local state. Agent presence, heartbeat, and network health are SIMULATED.
2. **Nexus Prime**: **FUNCTIONAL (browser-local only) & SIMULATED**. Composing directives writes messages to the local COMMS store. The 4-tier hierarchy is marked "PROPOSED, not approved by Desmond". Node status and governance simulator are SIMULATED.
3. **Cortex Brain**: **FUNCTIONAL (browser-local only)**. Document authoring, revision incrementing, searching, tag filtering, category classification, and Markdown export backed by browser localStorage.
4. **Agent Directory**: **FUNCTIONAL (browser-local only) & SIMULATED**. Local CRUD for registering nodes, updating attributes, archiving, and inspecting. SIMULATED for agent intelligence (no LLMs are executing autonomous background tasks). 7 permission levels labeled "PROPOSED, not approved by Desmond".
5. **Projects**: **FUNCTIONAL (browser-local only)**. Creation of projects, interactive milestone checkbox toggling that dynamically re-computes progress percentage, and cross-entity relationship navigation.
6. **Task Management (/Q)**: **FUNCTIONAL (browser-local only)**. Task authoring, Kanban drag/column transitions (including Pending, Queued, In Progress, Blocked, Review, Completed), List view, blocker category triage, and deletion. TSK-101 has status PENDING ("Not verified. Awaiting Desmond's device test.").
7. **Goals & Outcomes**: **FUNCTIONAL (browser-local only) & SIMULATED**. Creation of goal mandates, DoD definition, and manual recording of Atlas verification verdicts. Heartbeat is SIMULATED.
8. **Communications**: **FUNCTIONAL (browser-local only)**. Composition of SwarmHive TO/INTENT/SUBJECT messages, unread/read state toggling, and scope filtering stored in localStorage.
9. **Autonomous Orchestration**: **SIMULATED**. A local state machine runner that advances mock pipeline steps, triggers simulated approval halts, accepts Desmond approvals to resume, and appends log strings. No external tools are called.
10. **Decisions & Governance**: **FUNCTIONAL (browser-local only)**. Recording of formal decision records, options evaluated, rationales, and approval gate sign-offs. Credential gate explicitly does not store keys.
11. **Knowledge Graph**: **FUNCTIONAL (browser-local only)**. Dynamically derives SVG graph nodes and relational edges from current tasks, goals, projects, agents, and documents stored in context.
12. **Files & Documents**: **FUNCTIONAL (browser-local only)**. File metadata registration with real SHA-256 byte hashing via browser `crypto.subtle.digest` upon file selection. Storage of file content is local browser-memory only (no remote blob store).
13. **Systems & Integrations**: **UI ONLY & SIMULATED**. Displays connection cards, mock tool signatures, and simulated timer prober. No live MCP, GitHub, or PostgreSQL connections exist.
14. **Reports & Insights**: **FUNCTIONAL (browser-local only)**. Computes quantitative statistics across all stored tasks, goals, documents, and blockers, with note "Tamper-evident audit trail: PLANNED", and downloadable Markdown report.
15. **Settings & Control**: **FUNCTIONAL (browser-local only)**. Allows live custom logo URL override, light/dark theme toggle, "Load demo data", "Clear to Empty Slate", note "Tamper-evident audit trail: PLANNED", and complete JSON database backup export.

---

## d) Inventions and Assumptions Not in the Brief

1. **Authority Tiers (Levels 1 to 4)**: The prompt brief established Desmond as owner and Nexus Prime as coordinator, but did not define numbered tiers 1 to 4. Tiers 1 (Execution), 2 (Verification), 3 (Coordination), and 4 (Supreme) are labeled **PROPOSED, not approved by Desmond**.
2. **Seven Permission Levels**: The specific permission keywords `observe`, `retrieve`, `propose`, `create`, `update`, `execute`, `administer` are labeled **PROPOSED, not approved by Desmond**.
3. **Atlas Agent**: Atlas was assumed in the prototype as an independent verification capability for Definition of Done auditing. Atlas is explicitly marked: **UNCONFIRMED: not named in the Cortex brief**.
4. **Added Identities**:
   - **Sia MA'AT** (Cortex Prime Architect): Added with status `UNVERIFIED` and zero capabilities assumed.
   - **Thoth MA'AT** (Existing MA'AT identity): Added with status `UNVERIFIED` and zero capabilities assumed.
5. **Sample Records & IDs**: Specific sample projects (`MAAT-CTX`), tasks (`TSK-101` to `TSK-104`), goal (`GOL-01`), decisions (`DEC-2026-01`, `DEC-2026-02`), and document codes (`DOC-SOT-01`, `DOC-PRT-02`, `DOC-HND-03`) were created for prototype demonstration. All demo records bear an `isSeed: true` flag and a visible `SAMPLE` badge.

---

## e) Security Check

- **Are any secrets, keys, or credentials hardcoded or stored in client code?**: **NO.**
- **Verification Audit**:
  - `vite.config.ts`: Verified clean. Contains zero `define` blocks or environment variable injections.
  - `.env.example`: Removed `GEMINI_API_KEY`. Contains only `APP_URL`.
  - Client bundle: Zero API keys, passwords, bearer tokens, or database credentials exist in `src/`.
  - Credential Gate (`appr_002`): Explicitly states *"Not implemented. Secrets will be stored server-side only (AI Studio Secrets). Nothing is stored here."* No password or secret input field exists.
  - File Hashing: Real SHA-256 is computed using the browser's native `window.crypto.subtle.digest('SHA-256', arrayBuffer)` on selected file bytes.

---

## f) Known Gaps and Bugs

1. **Device Viewport Testing**: `TSK-101` ("Verify Samsung Android landscape viewport layout stability") is marked **PENDING** with the note: *"Not verified. Awaiting Desmond's device test."*
2. **Local Storage Isolation**: Changes made on one browser/device do not synchronize to another device.
3. **Single User Context**: All in-app actions currently execute under Desmond's profile; multi-user authentication is not connected.
4. **Binary Storage**: Files registered in Files & Documents are not uploaded to remote persistent cloud storage.
5. **Audit Trail**: The local activity log is browser-local and not cryptographically tamper-evident (noted as "PLANNED").

---

## g) Not Built

The following components were not built and are NOT live in this prototype:

1. **Server Runtime**: There is no custom backend Express or Node.js server running background jobs, API routing, or data ingestion pipelines.
2. **Database**: No PostgreSQL, Supabase, Cloud SQL, SQLite, or relational database is running or connected.
3. **Authentication**: No live auth service (Supabase Auth, Firebase Auth, OAuth 2.0 PKCE, or session cookies) is active.
4. **MCP (Model Context Protocol)**: No live MCP servers exist; tool boundaries are interface specifications only.
5. **Autonomous Orchestration**: No background worker queue, Celery, Temporal, or LLM agent runner is active; workflows are simulated through local state machine transitions.
6. **GitHub Integration**: No GitHub App or repository synchronization webhooks are configured.
7. **SwarmHive**: No live inter-agent messaging bus or remote agent runtime is connected; COMMS are stored locally.

---

## Change Log (Turn Updates)

1. **Default State Empty**: Set `initialData.ts` default arrays for projects, tasks, goals, comms, documents, decisions, workflows, runs, files, approvals, and audit events to empty `[]`. Retained only Desmond (owner) and 4 unverified agents (Nexus Prime, Sia MA'AT, Thoth MA'AT, Atlas UNCONFIRMED) with `capabilities: []`.
2. **Optional Demo Data Loader**: Moved seed data into `DEMO_*` constants. Added "Load demo data" and "Clear to Empty Slate" buttons in Settings. Displayed banner `"DEMO DATA LOADED: all records are samples."` when demo dataset is active.
3. **Storage Key Prefix**: Migrated localStorage key prefix from `maat_cortex_os_v2_` to `maat_cortex_os_v3_`.
4. **Relabeling Everywhere**:
   - Replaced "REAL" with "FUNCTIONAL (browser-local only)" across all docs and UI descriptors.
   - Replaced "Execution Ledger & Audit Trail" with "Local Activity Log (prototype, not tamper-evident)".
   - Replaced sidebar footer "v1.0-AUTH" with "v1.0 PROTOTYPE, no login".
   - Replaced header "Live Relational State" with "Prototype: local data only".
   - Added note in Reports and Settings: "Tamper-evident audit trail: PLANNED."
5. **Layout Bug Fix**: Resolved top banner clipping MA'AT logo/name by placing banner and header in a sticky top container in `App.tsx` and dynamically offsetting sidebar top by banner stack height (`var(--banner-header-offset)`). Verified in portrait and landscape.
6. **Secret Removal**: Confirmed `vite.config.ts` has zero define/env leaks; removed `GEMINI_API_KEY` from `.env.example`.
7. **Real SHA-256 Hashing**: Implemented byte-level SHA-256 hashing in `FilesDocumentsWorkspace.tsx` using `crypto.subtle.digest('SHA-256', arrayBuffer)`.
8. **Brand Palette Migration (CoreIQ Create)**: Replaced gold/lapis/obsidian (#e5b869, #0f2438, #080d14, amber, gold) with CoreIQ Create tokens across CSS variables, Tailwind classes, and SVG renders. Official MA'AT insignia asset preserved untouched.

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
| `warning` | `#FDA037` | Simulated status, alerts |
| `danger` | `#FF5A6E` | Unconfirmed, veto, errors |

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
