/**
 * MA’AT Cortex OS - Minimum Structural Configuration & Schema Templates
 * Default load is EMPTY: Desmond (owner) and 4 roster entries with unverified status and no capabilities assumed.
 * All collections default to empty arrays.
 * Optional demo dataset exported as DEMO_* constants.
 */

import {
  User,
  Agent,
  AgentScope,
  Project,
  Task,
  Goal,
  CommsMessage,
  KnowledgeDocument,
  DecisionRecord,
  WorkflowDefinition,
  WorkflowRun,
  FileRecord,
  IntegrationRecord,
  ApprovalRequest,
  AuditEvent,
} from '../types';

export const CURRENT_USER: User = {
  id: 'usr_desmond_01',
  name: 'Desmond',
  email: 'desmond@maat.org',
  role: 'owner',
  title: 'Founder & Supreme Commander',
  authorityLevel: 4,
};

// Default roster entries: Desmond (owner), Nexus Prime, Sia MA'AT, Thoth MA'AT, Atlas (UNCONFIRMED)
// All unverified with no capabilities assumed
export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'agt_nexus_prime',
    name: 'Nexus Prime',
    handle: '@nexus.prime',
    role: 'Central Leadership & Coordination Intelligence',
    mission: 'Central leadership and coordination intelligence layer under Desmond authority.',
    provider: 'Anthropic',
    modelRuntime: 'Unspecified',
    status: 'unverified',
    capabilities: [],
    assignedScopes: [],
    permissions: [],
    connectedMCPs: [],
    operatingInstructions: 'Awaiting Desmond specification. No capabilities or responsibilities assumed.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
    isSeed: false,
  },
  {
    id: 'agt_sia_prime',
    name: 'Sia MA’AT',
    handle: '@sia',
    role: 'Cortex Prime Architect',
    mission: 'Cortex Prime Architect (identity provided; no responsibilities or capabilities assumed).',
    provider: 'Custom',
    modelRuntime: 'Unspecified',
    status: 'unverified',
    capabilities: [],
    assignedScopes: [],
    permissions: [],
    connectedMCPs: [],
    operatingInstructions: 'No invented instructions or responsibilities assumed. Awaiting Desmond specification.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
    isSeed: false,
  },
  {
    id: 'agt_thoth',
    name: 'Thoth MA’AT',
    handle: '@thoth',
    role: 'Existing MA’AT Identity',
    mission: 'Existing MA’AT organizational identity (identity referenced; no responsibilities or capabilities assumed).',
    provider: 'Custom',
    modelRuntime: 'Unspecified',
    status: 'unverified',
    capabilities: [],
    assignedScopes: [],
    permissions: [],
    connectedMCPs: [],
    operatingInstructions: 'No invented instructions or responsibilities assumed. Awaiting Desmond specification.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
    isSeed: false,
  },
  {
    id: 'agt_atlas_verifier',
    name: 'Atlas',
    handle: '@atlas.verify',
    role: 'UNCONFIRMED: not named in the Cortex brief',
    mission: 'UNCONFIRMED: not named in the Cortex brief.',
    provider: 'Anthropic',
    modelRuntime: 'Unspecified',
    status: 'unverified',
    capabilities: [],
    assignedScopes: [],
    permissions: [],
    connectedMCPs: [],
    operatingInstructions: 'UNCONFIRMED: not named in the Cortex brief. Awaiting Desmond specification.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
    isSeed: false,
  },
];

// Default empty collections
export const INITIAL_SCOPES: AgentScope[] = [];
export const INITIAL_PROJECTS: Project[] = [];
export const INITIAL_TASKS: Task[] = [];
export const INITIAL_GOALS: Goal[] = [];
export const INITIAL_COMMS: CommsMessage[] = [];
export const INITIAL_DOCUMENTS: KnowledgeDocument[] = [];
export const INITIAL_DECISIONS: DecisionRecord[] = [];
export const INITIAL_WORKFLOWS: WorkflowDefinition[] = [];
export const INITIAL_WORKFLOW_RUNS: WorkflowRun[] = [];
export const INITIAL_FILES: FileRecord[] = [];
export const INITIAL_INTEGRATIONS: IntegrationRecord[] = [];
export const INITIAL_APPROVALS: ApprovalRequest[] = [];
export const INITIAL_AUDIT_EVENTS: AuditEvent[] = [];

// ==========================================
// OPTIONAL DEMO DATASET
// Loaded via "Load demo data" button in Settings
// ==========================================

export const DEMO_SCOPES: AgentScope[] = [
  {
    id: 'scope_exec_01',
    name: 'Executive Command & Strategy',
    domain: 'Governance & Alignment',
    description: 'Supreme oversight, strategic priorities, and organizational doctrine.',
    leadPrimeId: 'agt_nexus_prime',
    activeAgentsCount: 1,
  },
  {
    id: 'scope_cortex_02',
    name: 'Cortex Institutional Brain',
    domain: 'Knowledge, SOT & Continuity',
    description: 'Authoritative state records, protocols, handovers, and semantic retrieval.',
    leadPrimeId: 'agt_nexus_prime',
    activeAgentsCount: 1,
  },
  {
    id: 'scope_auto_03',
    name: 'Autonomous Operations & Execution',
    domain: 'Workflows & Orchestration',
    description: 'Goal decomposition, task dispatching, and independent Atlas verification.',
    leadPrimeId: 'agt_nexus_prime',
    activeAgentsCount: 1,
  },
  {
    id: 'scope_infra_04',
    name: 'Systems & MCP Integrations',
    domain: 'Infrastructure & Gateways',
    description: 'Tool servers, runtime environments, repository sync, and external APIs.',
    leadPrimeId: 'agt_nexus_prime',
    activeAgentsCount: 0,
  },
];

export const DEMO_AGENTS: Agent[] = [
  {
    id: 'agt_nexus_prime',
    name: 'Nexus Prime',
    handle: '@nexus.prime',
    role: 'Central Leadership & Coordination Intelligence',
    mission: 'Coordinate the MA’AT organisation, orchestrate multi-agent workflows, synthesize intelligence, and uphold doctrine under Desmond’s authority.',
    provider: 'Anthropic',
    modelRuntime: 'Claude 3.7 Sonnet / Direct MCP Gateway',
    status: 'simulated',
    capabilities: [
      'Goal Decomposition',
      'Orchestration Dispatch',
      'Strategic Synthesis',
      'COMMS Routing',
      'Vault SOT Curation',
    ],
    assignedScopes: ['scope_exec_01', 'scope_cortex_02', 'scope_auto_03'],
    permissions: ['observe', 'retrieve', 'propose', 'create', 'update', 'execute', 'administer'],
    connectedMCPs: ['cortex-core-mcp', 'github-syncer-mcp', 'vault-reader-mcp'],
    operatingInstructions: 'Operate strictly within delegated authority. Refer all consequential, credential, or spending actions to Desmond. Maintain institutional continuity through Vault handovers.',
    handoversCount: 3,
    health: 'healthy',
    lastActive: 'Simulated',
    createdAt: '2026-10-15T08:00:00Z',
    isSeed: true,
  },
  {
    id: 'agt_sia_prime',
    name: 'Sia MA’AT',
    handle: '@sia',
    role: 'Cortex Prime Architect',
    mission: 'Cortex Prime Architect (identity provided; no responsibilities or capabilities assumed).',
    provider: 'Custom',
    modelRuntime: 'Unspecified',
    status: 'unverified',
    capabilities: [],
    assignedScopes: [],
    permissions: [],
    connectedMCPs: [],
    operatingInstructions: 'No invented instructions or responsibilities assumed. Awaiting Desmond specification.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
    isSeed: true,
  },
  {
    id: 'agt_thoth',
    name: 'Thoth MA’AT',
    handle: '@thoth',
    role: 'Existing MA’AT Identity',
    mission: 'Existing MA’AT organizational identity (identity referenced; no responsibilities or capabilities assumed).',
    provider: 'Custom',
    modelRuntime: 'Unspecified',
    status: 'unverified',
    capabilities: [],
    assignedScopes: [],
    permissions: [],
    connectedMCPs: [],
    operatingInstructions: 'No invented instructions or responsibilities assumed. Awaiting Desmond specification.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
    isSeed: true,
  },
  {
    id: 'agt_atlas_verifier',
    name: 'Atlas',
    handle: '@atlas.verify',
    role: 'UNCONFIRMED: not named in the Cortex brief',
    mission: 'UNCONFIRMED: not named in the Cortex brief. Assumed as independent verification capability in initial prototype.',
    provider: 'Anthropic',
    modelRuntime: 'Claude 3.5 Sonnet / Verification Sandbox',
    status: 'unconfirmed',
    capabilities: ['Evidence Inspection', 'Definition of Done Audit'],
    assignedScopes: ['scope_auto_03'],
    permissions: ['observe', 'retrieve', 'propose', 'execute'],
    connectedMCPs: ['cortex-core-mcp', 'atlas-verifier-mcp'],
    parentAgentId: 'agt_nexus_prime',
    operatingInstructions: 'UNCONFIRMED: not named in the Cortex brief.',
    handoversCount: 1,
    health: 'degraded',
    lastActive: 'Simulated',
    createdAt: '2026-10-18T10:30:00Z',
    isSeed: true,
  },
];

export const DEMO_PROJECTS: Project[] = [
  {
    id: 'prj_cortex_os',
    key: 'MAAT-CTX',
    title: 'MA’AT Cortex OS Architecture & Deployment',
    summary: 'Establish the unified organizational brain, command center, and autonomous execution runtime for MA’AT.',
    objectives: [
      'Deploy full-stack responsive command environment with 15 workspaces',
      'Implement structured knowledge vault with SOT and Handover schemas',
      'Establish permission-gated autonomous orchestration engine with Atlas verification',
    ],
    status: 'active',
    priority: 'critical',
    ownerId: 'usr_desmond_01',
    leadPrime: 'Nexus Prime',
    participatingAgentIds: ['agt_nexus_prime', 'agt_atlas_verifier'],
    milestones: [
      { id: 'm1', title: 'Phase 1: Brand & Core Workspace Shells', dueDate: '2026-11-05', completed: true },
      { id: 'm2', title: 'Phase 2: Relational Store & COMMS Messaging', dueDate: '2026-11-15', completed: true },
      { id: 'm3', title: 'Phase 3: Autonomous Orchestration & Simulation Engine', dueDate: '2026-11-25', completed: false },
      { id: 'm4', title: 'Phase 4: Remote MCP Gateway & NAM Environment Connect', dueDate: '2026-12-10', completed: false },
    ],
    progressPct: 65,
    startDate: '2026-10-20',
    targetDate: '2026-12-15',
    blockerNotes: '',
    tags: ['Core OS', 'Autonomous Runtime', 'Infrastructure'],
    isSeed: true,
  },
];

export const DEMO_TASKS: Task[] = [
  {
    id: 'tsk_001',
    displayId: 'TSK-101',
    title: 'Verify Samsung Android landscape viewport layout stability',
    description: 'Ensure split-screen operational panels and touch hitboxes (min 44px) perform with zero horizontal scroll on mobile & tablet.',
    status: 'pending',
    priority: 'high',
    type: 'manual',
    creatorId: 'usr_desmond_01',
    creatorType: 'human',
    assigneeUserId: 'usr_desmond_01',
    projectId: 'prj_cortex_os',
    blockerCategory: null,
    blockerNote: "Not verified. Awaiting Desmond's device test.",
    evidence: "Not verified. Awaiting Desmond's device test.",
    approvalsRequired: false,
    createdAt: '2026-10-31T09:00:00Z',
    updatedAt: '2026-10-31T11:00:00Z',
    isSeed: true,
  },
  {
    id: 'tsk_002',
    displayId: 'TSK-102',
    title: 'Formalise SOT schema for organizational doctrine & agent protocols',
    description: 'Establish versioning, provenance, author ownership, and multi-record linking in Cortex Brain.',
    status: 'in_progress',
    priority: 'critical',
    type: 'agent',
    creatorId: 'usr_desmond_01',
    creatorType: 'human',
    assigneeAgentId: 'agt_nexus_prime',
    projectId: 'prj_cortex_os',
    blockerCategory: null,
    approvalsRequired: true,
    isApproved: true,
    approvedBy: 'Desmond',
    dueDate: '2026-11-04',
    createdAt: '2026-10-31T12:00:00Z',
    updatedAt: '2026-10-31T14:30:00Z',
    isSeed: true,
  },
  {
    id: 'tsk_003',
    displayId: 'TSK-103',
    title: 'Configure Cortex MCP gateway tool schema & scope filters',
    description: 'Define explicit read/write boundary specifications for remote tool callers and agent runtimes.',
    status: 'queued',
    priority: 'high',
    type: 'autonomous_step',
    creatorId: 'agt_nexus_prime',
    creatorType: 'prime',
    assigneeAgentId: 'agt_nexus_prime',
    projectId: 'prj_cortex_os',
    blockerCategory: null,
    approvalsRequired: true,
    isApproved: false,
    dueDate: '2026-11-08',
    createdAt: '2026-10-31T15:00:00Z',
    updatedAt: '2026-10-31T15:00:00Z',
    isSeed: true,
  },
  {
    id: 'tsk_004',
    displayId: 'TSK-104',
    title: 'Provision remote PostgreSQL / Supabase persistence adapter',
    description: 'Awaiting credential configuration and database URL from infrastructure administrator.',
    status: 'blocked',
    priority: 'medium',
    type: 'system',
    creatorId: 'usr_desmond_01',
    creatorType: 'human',
    projectId: 'prj_cortex_os',
    blockerCategory: 'credential',
    blockerNote: 'Requires Supabase project reference and authenticated service role key in secure environment.',
    approvalsRequired: false,
    createdAt: '2026-10-31T16:00:00Z',
    updatedAt: '2026-10-31T16:15:00Z',
    isSeed: true,
  },
];

export const DEMO_GOALS: Goal[] = [
  {
    id: 'gol_001',
    displayId: 'GOL-01',
    objective: 'Establish Autonomous Goal Decomposition with Atlas Verification',
    definitionOfDone: 'Autonomous orchestration engine executes multi-step plans with verified step transitions and Atlas inspection ledger without human intervention on non-critical steps.',
    ownerId: 'usr_desmond_01',
    assignedAgentIds: ['agt_nexus_prime', 'agt_atlas_verifier'],
    scopeId: 'scope_auto_03',
    projectId: 'prj_cortex_os',
    checkpoints: [
      { id: 'cp1', title: 'Workflow definition schema validated', status: 'passed', timestamp: '2026-10-28', evidenceNote: 'JSON Schema conforms to ISO state machine standards' },
      { id: 'cp2', title: 'Approval gate trigger on high-risk operations', status: 'passed', timestamp: '2026-10-30', evidenceNote: 'Tested approval interruption on spending / permissions' },
      { id: 'cp3', title: 'Independent verification by Atlas node', status: 'pending', evidenceNote: 'Sandbox prober awaiting mock verification run' },
    ],
    heartbeat: 'simulated',
    lastHeartbeatTime: 'Simulated',
    progressPct: 66,
    finalReportSummary: '',
    verificationStatus: 'pending',
    verificationNotes: 'Atlas is awaiting completion of Checkpoint 3 to run test suite assertions.',
    createdAt: '2026-10-25T10:00:00Z',
    status: 'active',
    isSeed: true,
  },
];

export const DEMO_COMMS: CommsMessage[] = [
  {
    id: 'comms_001',
    senderId: 'usr_desmond_01',
    senderName: 'Desmond',
    senderType: 'human',
    recipientId: 'agt_nexus_prime',
    recipientName: 'Nexus Prime',
    recipientType: 'prime',
    intent: 'INSTRUCT',
    subject: 'Establish operational doctrine for Cortex OS initial build',
    body: 'Nexus Prime: Ensure all workspaces reflect real stored data models. Autonomy must be graduated under strict permission gates. Do not allow silent elevation of privilege.',
    scope: 'Executive Command & Strategy',
    messageType: 'prime_to_prime',
    relatedProjectId: 'prj_cortex_os',
    timestamp: '2026-10-31T14:15:00Z',
    read: true,
    deliveryStatus: 'delivered',
  },
  {
    id: 'comms_002',
    senderId: 'agt_nexus_prime',
    senderName: 'Nexus Prime',
    senderType: 'prime',
    recipientId: 'usr_desmond_01',
    recipientName: 'Desmond',
    recipientType: 'human',
    intent: 'INFORM',
    subject: 'Operational readiness: Cortex OS foundation initialized',
    body: 'Commander Desmond: The Cortex OS shell is online with 15 unified workspaces, normalized relational schemas, and real-time state synchronization. Approval gates for consequential actions are active.',
    scope: 'Executive Command & Strategy',
    messageType: 'prime_to_prime',
    relatedProjectId: 'prj_cortex_os',
    timestamp: '2026-10-31T15:20:00Z',
    read: false,
    deliveryStatus: 'delivered',
  },
  {
    id: 'comms_003',
    senderId: 'agt_atlas_verifier',
    senderName: 'Atlas',
    senderType: 'agent',
    recipientId: 'agt_nexus_prime',
    recipientName: 'Nexus Prime',
    recipientType: 'prime',
    intent: 'CONSULT',
    subject: 'Goal verification criteria for GOL-01',
    body: 'Atlas reporting: Requesting confirmation of measurable threshold metrics for autonomous step completion prior to closing GOL-01.',
    scope: 'Autonomous Operations & Execution',
    messageType: 'agent',
    relatedGoalId: 'gol_001',
    timestamp: '2026-10-31T16:05:00Z',
    read: false,
    deliveryStatus: 'delivered',
  },
];

export const DEMO_DOCUMENTS: KnowledgeDocument[] = [
  {
    id: 'doc_sot_01',
    displayCode: 'DOC-SOT-01',
    title: 'Source of Truth: Organizational Authority & Decision Doctrine',
    summary: 'Authoritative specification of authority tiers, owner sovereignty, and agent delegation boundaries.',
    content: `# MA’AT Organizational Authority & Decision Doctrine

## 1. Principle of Human Sovereignty
Desmond is the founder, owner, and final human authority across the MA’AT organisation. No automated system, agent, or coordinator may override, bypass, or alter decisions made by Desmond.

## 2. Nexus Prime Leadership Role
Nexus Prime operates as the chief coordinator under delegated authority. Nexus Prime:
- Decomposes high-level strategic objectives into structured workflows.
- Coordinates domain agents and evaluates progress.
- Enforces policy compliance and escalates critical decisions to Desmond.

## 3. Seven Permission Tiers (PROPOSED, not approved by Desmond)
1. **Observe**: Read public state and event streams.
2. **Retrieve**: Query specific records from Cortex Brain and databases.
3. **Propose**: Generate candidate plans, task drafts, and documents.
4. **Create**: Author approved entities within assigned scope.
5. **Update**: Modify existing non-sensitive work records.
6. **Execute**: Dispatch approved tools and run autonomous pipelines.
7. **Administer**: Grant scopes, alter system configurations (Desmond only).

## 4. Atlas Independent Verification Mandate (UNCONFIRMED: not named in the Cortex brief)
A task being marked complete is not proof of success. Atlas independently validates outcomes against explicit Definitions of Done before state transitions are sealed into institutional memory.`,
    category: 'SOT',
    status: 'authoritative',
    ownerId: 'usr_desmond_01',
    tags: ['Governance', 'Doctrine', 'Authority', 'SOT'],
    version: 1,
    source: 'Executive Directives',
    linkedProjectIds: ['prj_cortex_os'],
    linkedAgentIds: ['agt_nexus_prime', 'agt_atlas_verifier'],
    linkedTaskIds: [],
    linkedGoalIds: ['gol_001'],
    createdAt: '2026-10-20T08:00:00Z',
    updatedAt: '2026-10-30T10:00:00Z',
    isSeed: true,
  },
  {
    id: 'doc_proto_02',
    displayCode: 'DOC-PRT-02',
    title: 'Protocol: SwarmHive COMMS Messaging Standards',
    summary: 'Standardized format for inter-agent and human-agent communications across the MA’AT network.',
    content: `# SwarmHive COMMS Messaging Protocol

All official communications across MA’AT must adhere to the structured COMMS standard:

### 1. Mandatory Envelope Fields
- **TO**: Target agent handle, human commander, or scope broadcast
- **INTENT**: Supported values:
  - **INSTRUCT**: Directive requiring compliance and feedback
  - **ASK**: Direct query requiring structured answer
  - **CONSULT**: Advisory request seeking technical/strategic input
  - **INFORM**: Asynchronous status update or intelligence notice
- **SUBJECT**: Single-line concise headline
- **MESSAGE**: Structured markdown body with evidence or references

### 2. Context Linkage
Whenever relevant, messages must link to a valid Task ID, Goal ID, or Project Key.`,
    category: 'Protocol',
    status: 'authoritative',
    ownerId: 'usr_desmond_01',
    tags: ['COMMS', 'Protocols', 'Standards'],
    version: 1,
    source: 'SwarmHive Foundation',
    linkedProjectIds: ['prj_cortex_os'],
    linkedAgentIds: ['agt_nexus_prime'],
    linkedTaskIds: [],
    linkedGoalIds: [],
    createdAt: '2026-10-22T09:00:00Z',
    updatedAt: '2026-10-22T09:00:00Z',
    isSeed: true,
  },
  {
    id: 'doc_hnd_03',
    displayCode: 'DOC-HND-03',
    title: 'Handover: Phase 1 Operating State & Unresolved Items',
    summary: 'Continuity record detailing current deployment status, active blockers, and immediate next steps.',
    content: `# Handover: Cortex OS Foundation

## Completed Items
- Application shell established with 15 first-class workspaces.
- Color system anchored in CoreIQ Create brand palette.
- Responsive mobile layout with Samsung Android landscape optimization.
- Relational schema defined across all operational entities.

## Unresolved Items & Blockers
- Remote Supabase instance unconfigured; currently operating in reactive local-first mode.
- Remote MCP gateway service boundary defined; awaiting authentication endpoints.

## Immediate Next Actions
1. Conduct user acceptance run with Desmond.
2. Simulate autonomous workflow with approval gate trigger.
3. Import historical vault documents when ready.`,
    category: 'Handover',
    status: 'authoritative',
    ownerId: 'agt_nexus_prime',
    tags: ['Handover', 'Continuity', 'Operations'],
    version: 1,
    source: 'Nexus Prime Session 04',
    linkedProjectIds: ['prj_cortex_os'],
    linkedAgentIds: ['agt_nexus_prime'],
    linkedTaskIds: ['tsk_002'],
    linkedGoalIds: [],
    createdAt: '2026-10-31T15:30:00Z',
    updatedAt: '2026-10-31T15:30:00Z',
    isSeed: true,
  },
];

export const DEMO_DECISIONS: DecisionRecord[] = [
  {
    id: 'dec_001',
    displayId: 'DEC-2026-01',
    title: 'Unified React & TypeScript Architecture for Cortex OS',
    context: 'Selection of application framework capable of running dense desktop command layouts and responsive touch views simultaneously.',
    optionsConsidered: [
      'Split dashboard vs mobile app codebase',
      'Unified React + Tailwind CSS single-page architecture with responsive operational panels',
    ],
    rationale: 'A single unified reactive store maintains synchronization between mobile field updates and command center oversight with zero drift.',
    authorityRequired: 'desmond_only',
    status: 'approved',
    ownerId: 'usr_desmond_01',
    affectedProjectIds: ['prj_cortex_os'],
    affectedAgentIds: ['agt_nexus_prime'],
    reviewConditions: 'Re-evaluate if real-time WebGL spatial view requires dedicated canvas thread.',
    approvedBy: 'Desmond',
    approvedAt: '2026-10-21T11:00:00Z',
    createdAt: '2026-10-20T14:00:00Z',
    isSeed: true,
  },
  {
    id: 'dec_002',
    displayId: 'DEC-2026-02',
    title: 'Graduated Autonomy & Mandatory Approval Gates',
    context: 'Setting the boundary between automated execution and human sign-off.',
    optionsConsidered: [
      'Unrestricted autonomous execution by Prime agents',
      'Strict human approval on every individual tool call',
      'Graduated autonomy: routine reads/proposals automated; spending, credentials, and destructive actions hard-gated by Desmond',
    ],
    rationale: 'Graduated autonomy provides operational velocity while safeguarding organizational sovereignty and security.',
    authorityRequired: 'desmond_only',
    status: 'approved',
    ownerId: 'usr_desmond_01',
    affectedProjectIds: ['prj_cortex_os'],
    affectedAgentIds: ['agt_nexus_prime', 'agt_atlas_verifier'],
    reviewConditions: 'Quarterly review of approval frequency and blocker latency.',
    approvedBy: 'Desmond',
    approvedAt: '2026-10-24T16:00:00Z',
    createdAt: '2026-10-23T10:00:00Z',
    isSeed: true,
  },
];

export const DEMO_WORKFLOWS: WorkflowDefinition[] = [
  {
    id: 'wf_def_01',
    name: 'Goal Mandate Decomposition & Verification Pipeline',
    description: 'Decompose a strategic goal into executable queue tasks, assign agents, monitor execution, and verify via Atlas before vault ingestion.',
    triggerType: 'goal_mandate',
    riskLevel: 'medium',
    maxRetries: 2,
    isActive: true,
    createdAt: '2026-10-25T11:00:00Z',
    steps: [
      {
        id: 'st_1',
        stepNumber: 1,
        name: 'Objective Analysis & Task Decomposition',
        targetRole: 'Coordinator Intelligence (Nexus Prime)',
        action: 'Analyze goal definition of done and generate dependency-ordered task specifications.',
        toolGroup: 'cortex_task_engine',
        timeoutSec: 120,
        requiresHumanApproval: false,
        allowedPermissions: ['observe', 'retrieve', 'propose'],
      },
      {
        id: 'st_2',
        stepNumber: 2,
        name: 'Human Commander Sign-off (Approval Gate)',
        targetRole: 'Human Authority (Desmond)',
        action: 'Review decomposed plan, agent assignments, and budget allocation.',
        toolGroup: 'governance_approvals',
        timeoutSec: 86400,
        requiresHumanApproval: true,
        allowedPermissions: ['administer'],
      },
      {
        id: 'st_3',
        stepNumber: 3,
        name: 'Parallel Task Queue Dispatch',
        targetRole: 'Execution Agents',
        action: 'Dispatch approved tasks to assigned agents with scoped permissions.',
        toolGroup: 'task_dispatcher',
        timeoutSec: 3600,
        requiresHumanApproval: false,
        allowedPermissions: ['execute', 'create', 'update'],
      },
      {
        id: 'st_4',
        stepNumber: 4,
        name: 'Atlas Independent Outcome Verification',
        targetRole: 'Independent Verifier (Atlas)',
        action: 'Inspect produced artifacts and evidence against definition of done.',
        toolGroup: 'atlas_verifier',
        timeoutSec: 600,
        requiresHumanApproval: false,
        allowedPermissions: ['observe', 'retrieve'],
      },
      {
        id: 'st_5',
        stepNumber: 5,
        name: 'Cortex Brain Handover Ingestion',
        targetRole: 'Knowledge Custodian',
        action: 'Archive findings, execution ledger, and updated SOT records into Cortex Brain.',
        toolGroup: 'cortex_vault',
        timeoutSec: 180,
        requiresHumanApproval: false,
        allowedPermissions: ['create', 'update'],
      },
    ],
  },
];

export const DEMO_WORKFLOW_RUNS: WorkflowRun[] = [
  {
    id: 'run_sim_01',
    workflowId: 'wf_def_01',
    name: 'Run #101: Cortex OS Architecture Verification',
    status: 'running',
    initiatedBy: 'usr_desmond_01',
    currentStepIndex: 1,
    isSimulation: true,
    goalMandateId: 'gol_001',
    startedAt: '2026-10-31T15:45:00Z',
    steps: [
      {
        id: 'srun_1',
        stepId: 'st_1',
        name: 'Objective Analysis & Task Decomposition',
        targetRole: 'Coordinator Intelligence (Nexus Prime)',
        assignedAgentId: 'agt_nexus_prime',
        status: 'completed',
        output: 'Decomposed 3 sub-tasks: TSK-101, TSK-102, TSK-103. Dependencies mapped.',
        evidence: 'Plan hash: a7f8c9... verified valid JSON.',
        retryCount: 0,
        startedAt: '2026-10-31T15:45:00Z',
        completedAt: '2026-10-31T15:46:30Z',
      },
      {
        id: 'srun_2',
        stepId: 'st_2',
        name: 'Human Commander Sign-off (Approval Gate)',
        targetRole: 'Human Authority (Desmond)',
        status: 'waiting_approval',
        approvalGate: {
          required: true,
          approved: false,
        },
        retryCount: 0,
        startedAt: '2026-10-31T15:46:30Z',
      },
      {
        id: 'srun_3',
        stepId: 'st_3',
        name: 'Parallel Task Queue Dispatch',
        targetRole: 'Execution Agents',
        status: 'pending',
        retryCount: 0,
      },
      {
        id: 'srun_4',
        stepId: 'st_4',
        name: 'Atlas Independent Outcome Verification',
        targetRole: 'Independent Verifier (Atlas)',
        status: 'pending',
        retryCount: 0,
      },
      {
        id: 'srun_5',
        stepId: 'st_5',
        name: 'Cortex Brain Handover Ingestion',
        targetRole: 'Knowledge Custodian',
        status: 'pending',
        retryCount: 0,
      },
    ],
    logs: [
      { timestamp: '15:45:00', level: 'info', message: 'Workflow initiated by Desmond [Simulation Mode]' },
      { timestamp: '15:45:02', level: 'info', message: 'Nexus Prime acquired task decomposition lock' },
      { timestamp: '15:46:30', level: 'info', message: 'Step 1 complete: 3 sub-tasks synthesized' },
      { timestamp: '15:46:31', level: 'approval', message: 'Step 2: Awaiting Desmond human commander sign-off at Approval Gate' },
    ],
  },
];

export const DEMO_INTEGRATIONS: IntegrationRecord[] = [
  {
    id: 'int_001',
    name: 'Cortex Core MCP Gateway',
    type: 'mcp_server',
    endpoint: 'mcp://cortex-internal.maat.org:8443/v1',
    status: 'simulated',
    authMethod: 'OAuth 2.0 (PKCE)',
    capabilities: [
      'cortex_get_overview',
      'cortex_search_brain',
      'cortex_create_task',
      'cortex_dispatch_workflow',
      'cortex_record_handover',
    ],
    lastHealthCheck: '2026-10-31T16:00:00Z',
    notes: 'Configured for scoped agent discovery. Simulated adapter active until remote deployment.',
    isSimulated: true,
  },
  {
    id: 'int_002',
    name: 'Supabase PostgreSQL Enterprise Store',
    type: 'database',
    endpoint: 'https://db.maat.internal.supabase.co',
    status: 'unconfigured',
    authMethod: 'Bearer Token',
    capabilities: ['relational_storage', 'row_level_security', 'vector_search_pgvector', 'realtime_events'],
    lastHealthCheck: 'Never',
    notes: 'Awaiting SUPABASE_URL and SUPABASE_ANON_KEY. Browser fallback running on reactive local-first store.',
    isSimulated: false,
  },
  {
    id: 'int_003',
    name: 'GitHub Organization Repository Sync',
    type: 'repository',
    endpoint: 'https://api.github.com/orgs/maat-cortex',
    status: 'unconfigured',
    authMethod: 'OAuth 2.0 (PKCE)',
    capabilities: ['repo_inspect', 'commit_audit', 'pr_review_dispatch'],
    lastHealthCheck: 'Never',
    notes: 'Awaiting GitHub App integration permissions.',
    isSimulated: false,
  },
  {
    id: 'int_004',
    name: 'VS Code & NAM Environment Remote Bridge',
    type: 'ide',
    endpoint: 'vscode://maat.cortex-bridge/connect',
    status: 'simulated',
    authMethod: 'Mutual TLS',
    capabilities: ['workspace_sync', 'agent_prompt_injection', 'local_diff_review'],
    lastHealthCheck: '2026-10-31T16:30:00Z',
    notes: 'Configurable integration boundary prepared for remote NAM environment.',
    isSimulated: true,
  },
  {
    id: 'int_005',
    name: 'Anthropic Claude Model Gateway',
    type: 'model_gateway',
    endpoint: 'https://api.anthropic.com/v1',
    status: 'simulated',
    authMethod: 'Bearer Token',
    capabilities: ['claude-3-7-sonnet', 'claude-3-5-haiku', 'prompt_caching', 'computer_use'],
    lastHealthCheck: '2026-10-31T16:45:00Z',
    notes: 'Server-side proxy pattern enforced. Never expose keys to client.',
    isSimulated: true,
  },
];

export const DEMO_FILES: FileRecord[] = [
  {
    id: 'fil_001',
    name: 'MAAT_CORTEX_OS_ARCHITECTURE_V1.pdf',
    sizeBytes: 2457600,
    mimeType: 'application/pdf',
    category: 'Architecture',
    ownerId: 'usr_desmond_01',
    version: 1,
    hashSha256: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
    linkedEntityType: 'project',
    linkedEntityId: 'prj_cortex_os',
    uploadedAt: '2026-10-25T14:30:00Z',
  },
  {
    id: 'fil_002',
    name: 'SOT_AGENT_OPERATING_DOCTRINE.md',
    sizeBytes: 42100,
    mimeType: 'text/markdown',
    category: 'SOT',
    ownerId: 'usr_desmond_01',
    version: 2,
    hashSha256: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
    linkedEntityType: 'document',
    linkedEntityId: 'doc_sot_01',
    uploadedAt: '2026-10-30T10:00:00Z',
  },
  {
    id: 'fil_003',
    name: 'ATLAS_VERIFICATION_SUITE_SPECS.json',
    sizeBytes: 18400,
    mimeType: 'application/json',
    category: 'Protocol',
    ownerId: 'agt_atlas_verifier',
    version: 1,
    hashSha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    linkedEntityType: 'goal',
    linkedEntityId: 'gol_001',
    uploadedAt: '2026-10-31T11:20:00Z',
  },
];

export const DEMO_APPROVALS: ApprovalRequest[] = [
  {
    id: 'appr_001',
    title: 'Workflow Dispatch Sign-Off: Run #101 Phase 2',
    description: 'Nexus Prime requests authorization to dispatch autonomous sub-tasks TSK-102 and TSK-103 to execution agents.',
    category: 'workflow_dispatch',
    requesterId: 'agt_nexus_prime',
    requesterName: 'Nexus Prime',
    requesterType: 'prime',
    status: 'pending',
    riskLevel: 'medium',
    requestedAt: '2026-10-31T15:46:31Z',
    isSeed: true,
  },
  {
    id: 'appr_002',
    title: 'Credential Access: Provision Production Supabase Instance',
    description: 'Not implemented. Secrets will be stored server-side only (AI Studio Secrets). Nothing is stored here.',
    category: 'credential',
    requesterId: 'usr_desmond_01',
    requesterName: 'Desmond',
    requesterType: 'human',
    status: 'pending',
    riskLevel: 'high',
    requestedAt: '2026-10-31T16:10:00Z',
    isSeed: true,
  },
];
