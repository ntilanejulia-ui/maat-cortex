/**
 * MA’AT Cortex OS - Minimum Structural Configuration & Initial Templates
 * All collections default to empty arrays. No agents or records are pre-seeded.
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

// Default empty collections
export const INITIAL_AGENTS: Agent[] = [];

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
