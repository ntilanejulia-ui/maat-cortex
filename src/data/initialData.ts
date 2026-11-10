/**
 * MA’AT Cortex OS - Minimum Structural Configuration & Initial Templates
 * All collections default to empty arrays.
 * Initial agent seeding contains only 4 unverified agents with no capabilities assumed.
 */

import {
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

// Default initial agent roster seeded once if database has zero agents:
// Nexus Prime, Sia MA'AT, Thoth MA'AT, Atlas (UNCONFIRMED)
// All status unverified, no capabilities assumed, presence manually set
export const INITIAL_AGENTS: Agent[] = [
  {
    id: 'agt_nexus_prime',
    name: 'Nexus Prime',
    handle: '@nexus.prime',
    role: 'Central Leadership & Coordination Intelligence',
    mission: 'Central leadership and coordination intelligence layer under commander authority.',
    provider: 'Anthropic',
    modelRuntime: 'Unspecified',
    status: 'unverified',
    capabilities: [],
    assignedScopes: [],
    permissions: [],
    connectedMCPs: [],
    operatingInstructions: 'Awaiting specification. No capabilities or responsibilities assumed.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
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
    operatingInstructions: 'No invented instructions or responsibilities assumed.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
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
    operatingInstructions: 'No invented instructions or responsibilities assumed.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
  },
  {
    id: 'agt_atlas_verifier',
    name: 'Atlas (UNCONFIRMED)',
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
    operatingInstructions: 'UNCONFIRMED: not named in the Cortex brief.',
    handoversCount: 0,
    health: 'offline',
    lastActive: 'Unverified',
    createdAt: '2026-11-01T00:00:00Z',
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
