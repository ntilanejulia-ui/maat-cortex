/**
 * MA’AT Cortex OS - Node Payload Normalizers
 * Ensures externally written cortex_nodes payloads (e.g. from MCP agents)
 * have safe defaults for array, string, and numeric fields without dropping existing values.
 */

import {
  Agent,
  AgentPermission,
  Goal,
  GoalCheckpoint,
  KnowledgeCategory,
  KnowledgeDocument,
  Project,
  ProjectMilestone,
  Task,
} from '../types';

type RawNode = Record<string, any> | null | undefined;

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);

const asString = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;

const asNumber = (value: unknown, fallback: number): number =>
  typeof value === 'number' && !Number.isNaN(value) ? value : fallback;

export type NormalizedProject = Project & {
  linkedAgentIds: string[];
  linkedTaskIds: string[];
  linkedGoalIds: string[];
};

export type NormalizedDocument = KnowledgeDocument & {
  body: string;
};

export type NormalizedAgent = Agent & {
  tags: string[];
};

export function normalizeProject(raw: RawNode): NormalizedProject {
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    ...r,
    title: asString(r.title),
    key: asString(r.key),
    summary: asString(r.summary),
    leadPrime: asString(r.leadPrime),
    progressPct: asNumber(r.progressPct, 0),
    objectives: asArray<string>(r.objectives),
    milestones: asArray<ProjectMilestone>(r.milestones),
    participatingAgentIds: asArray<string>(r.participatingAgentIds),
    linkedAgentIds: asArray<string>(r.linkedAgentIds),
    linkedTaskIds: asArray<string>(r.linkedTaskIds),
    linkedGoalIds: asArray<string>(r.linkedGoalIds),
    tags: asArray<string>(r.tags),
  } as NormalizedProject;
}

export function normalizeDocument(raw: RawNode): NormalizedDocument {
  const r = raw && typeof raw === 'object' ? raw : {};
  const body = asString(r.body);
  const content = typeof r.content === 'string' ? r.content : body;
  const createdAt = asString(r.createdAt);
  const updatedAt = asString(r.updatedAt, createdAt);

  return {
    ...r,
    title: asString(r.title),
    displayCode: asString(r.displayCode),
    summary: asString(r.summary),
    body,
    content,
    category: asString(r.category) as KnowledgeCategory,
    source: asString(r.source),
    status: r.status ?? 'unverified',
    version: asNumber(r.version, 1),
    tags: asArray<string>(r.tags),
    linkedProjectIds: asArray<string>(r.linkedProjectIds),
    linkedAgentIds: asArray<string>(r.linkedAgentIds),
    linkedGoalIds: asArray<string>(r.linkedGoalIds),
    linkedTaskIds: asArray<string>(r.linkedTaskIds),
    createdAt,
    updatedAt,
  } as NormalizedDocument;
}

export function normalizeAgent(raw: RawNode): NormalizedAgent {
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    ...r,
    name: asString(r.name),
    handle: asString(r.handle),
    role: asString(r.role),
    mission: asString(r.mission),
    operatingInstructions: asString(r.operatingInstructions),
    status: r.status ?? 'unverified',
    capabilities: asArray<string>(r.capabilities),
    assignedScopes: asArray<string>(r.assignedScopes),
    connectedMCPs: asArray<string>(r.connectedMCPs),
    permissions: asArray<AgentPermission>(r.permissions),
    tags: asArray<string>(r.tags),
  } as NormalizedAgent;
}

export function normalizeTask(raw: RawNode): Task {
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    ...r,
    displayId: asString(r.displayId),
    title: asString(r.title),
    description: asString(r.description),
    status: r.status ?? 'pending',
    priority: r.priority ?? 'medium',
    type: r.type ?? 'manual',
  } as Task;
}

export function normalizeGoal(raw: RawNode): Goal {
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    ...r,
    displayId: asString(r.displayId),
    objective: asString(r.objective),
    definitionOfDone: asString(r.definitionOfDone),
    assignedAgentIds: asArray<string>(r.assignedAgentIds),
    checkpoints: asArray<GoalCheckpoint>(r.checkpoints),
    verificationStatus: r.verificationStatus ?? 'unverified',
    progressPct: asNumber(r.progressPct, 0),
  } as Goal;
}
