/**
 * MA’AT Cortex OS - Core Domain Types and Relational Entities
 */

export type WorkspaceId =
  | 'command_centre'
  | 'nexus_prime'
  | 'cortex_brain'
  | 'agent_directory'
  | 'projects'
  | 'tasks'
  | 'goals'
  | 'comms'
  | 'orchestration'
  | 'decisions'
  | 'knowledge_graph'
  | 'files'
  | 'integrations'
  | 'reports'
  | 'settings';

export type UserRole = 'owner' | 'prime_lead' | 'operator' | 'auditor' | 'guest';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatarUrl?: string;
  authorityLevel: number; // 4 = Desmond (Owner), 3 = Nexus Prime, 2 = Domain Lead, 1 = Operator
}

export type CloudSyncStatus = 'connected' | 'syncing' | 'offline' | 'error';

export type AgentStatus = 'simulated' | 'unverified' | 'unconfirmed' | 'online' | 'working' | 'idle' | 'offline';

export type AgentPermission =
  | 'observe'
  | 'retrieve'
  | 'propose'
  | 'create'
  | 'update'
  | 'execute'
  | 'administer';

export interface AgentScope {
  id: string;
  name: string;
  domain: string;
  description: string;
  leadPrimeId?: string;
  activeAgentsCount?: number;
}

export interface Agent {
  id: string;
  name: string;
  handle: string;
  role: string;
  mission: string;
  provider: 'Anthropic' | 'OpenAI' | 'Google' | 'Local/Ollama' | 'Custom';
  modelRuntime: string;
  status: AgentStatus;
  capabilities: string[];
  assignedScopes: string[];
  permissions: AgentPermission[];
  connectedMCPs: string[];
  parentAgentId?: string;
  operatingInstructions: string;
  handoversCount: number;
  health: 'healthy' | 'degraded' | 'offline';
  lastActive: string;
  createdAt: string;
  presenceSetAt?: string;
}

export type ProjectStatus = 'active' | 'planning' | 'paused' | 'completed' | 'archived';
export type ProjectPriority = 'critical' | 'high' | 'medium' | 'low';

export interface ProjectMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface Project {
  id: string;
  key: string;
  title: string;
  summary: string;
  objectives: string[];
  status: ProjectStatus;
  priority: ProjectPriority;
  ownerId: string;
  leadPrime: string;
  participatingAgentIds: string[];
  milestones: ProjectMilestone[];
  progressPct: number;
  startDate: string;
  targetDate: string;
  blockerNotes?: string;
  tags: string[];
}

export type TaskStatus = 'pending' | 'backlog' | 'queued' | 'in_progress' | 'blocked' | 'review' | 'completed';
export type TaskPriority = 'critical' | 'high' | 'medium' | 'low';
export type TaskType = 'manual' | 'agent' | 'system' | 'autonomous_step';
export type BlockerCategory = 'dependency' | 'permission' | 'credential' | 'resource' | 'external' | 'technical' | null;

export interface Task {
  id: string;
  displayId: string; // e.g. TSK-104
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  type: TaskType;
  creatorId: string;
  creatorType: 'human' | 'prime' | 'agent' | 'system';
  assigneeAgentId?: string;
  assigneeUserId?: string;
  projectId?: string;
  goalId?: string;
  blockerCategory: BlockerCategory;
  blockerNote?: string;
  evidence?: string;
  approvalsRequired: boolean;
  isApproved?: boolean;
  approvedBy?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type GoalHeartbeat = 'simulated' | 'healthy' | 'degraded' | 'stale';
export type AtlasVerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';

export interface GoalCheckpoint {
  id: string;
  title: string;
  status: 'passed' | 'pending' | 'failed';
  timestamp?: string;
  evidenceNote?: string;
}

export interface Goal {
  id: string;
  displayId: string; // e.g. GOL-04
  objective: string;
  definitionOfDone: string;
  ownerId: string;
  assignedAgentIds: string[];
  scopeId: string;
  projectId?: string;
  checkpoints: GoalCheckpoint[];
  heartbeat: GoalHeartbeat;
  lastHeartbeatTime: string;
  progressPct: number;
  finalReportSummary?: string;
  verificationStatus: AtlasVerificationStatus;
  verificationNotes?: string;
  verifiedAt?: string;
  createdAt: string;
  status: 'active' | 'completed' | 'paused' | 'failed';
}

export type CommsIntent = 'INSTRUCT' | 'ASK' | 'CONSULT' | 'INFORM';
export type CommsMessageType = 'prime_to_prime' | 'agent' | 'project' | 'task_linked' | 'system';

export interface CommsMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderType: 'human' | 'prime' | 'agent' | 'system';
  recipientId: string;
  recipientName: string;
  recipientType: 'human' | 'prime' | 'agent' | 'all';
  intent: CommsIntent;
  subject: string;
  body: string;
  scope: string;
  messageType: CommsMessageType;
  relatedProjectId?: string;
  relatedTaskId?: string;
  relatedGoalId?: string;
  timestamp: string;
  read: boolean;
  deliveryStatus: 'delivered' | 'pending' | 'failed';
}

export type KnowledgeCategory =
  | 'SOT'
  | 'Handover'
  | 'Protocol'
  | 'Prompt'
  | 'Brief'
  | 'Research'
  | 'Decision'
  | 'LessonsLearned';

export interface KnowledgeDocument {
  id: string;
  displayCode: string; // e.g. DOC-SOT-01
  title: string;
  summary: string;
  content: string;
  category: KnowledgeCategory;
  status: 'draft' | 'authoritative' | 'review' | 'archived' | 'current' | 'superseded' | 'unverified';
  ownerId: string;
  tags: string[];
  version: number;
  source: string;
  docType?: string;
  docDate?: string;
  supersededBy?: string;
  supersedesId?: string;
  correctsId?: string;
  relatesToId?: string;
  linkedProjectIds: string[];
  linkedAgentIds: string[];
  linkedTaskIds: string[];
  linkedGoalIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type DecisionAuthorityLevel = 'desmond_only' | 'prime_nexus' | 'delegated_agent';
export type DecisionStatus = 'proposed' | 'under_review' | 'approved' | 'rejected' | 'implemented';

export interface DecisionRecord {
  id: string;
  displayId: string; // e.g. DEC-2026-03
  title: string;
  context: string;
  optionsConsidered: string[];
  rationale: string;
  authorityRequired: DecisionAuthorityLevel;
  status: DecisionStatus;
  ownerId: string;
  affectedProjectIds: string[];
  affectedAgentIds: string[];
  reviewConditions: string;
  approvedBy?: string;
  approvedAt?: string;
  evidenceLink?: string;
  createdAt: string;
}

export type WorkflowTriggerType = 'manual' | 'schedule' | 'goal_mandate' | 'event';
export type WorkflowRunStatus =
  | 'planned'
  | 'queued'
  | 'dispatched'
  | 'running'
  | 'waiting_approval'
  | 'blocked'
  | 'completed'
  | 'verified'
  | 'failed';

export interface WorkflowStepDefinition {
  id: string;
  stepNumber: number;
  name: string;
  targetRole: string;
  action: string;
  toolGroup: string;
  timeoutSec: number;
  requiresHumanApproval: boolean;
  allowedPermissions: AgentPermission[];
}

export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  triggerType: WorkflowTriggerType;
  steps: WorkflowStepDefinition[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  maxRetries: number;
  isActive: boolean;
  createdAt: string;
}

export interface WorkflowStepRun {
  id: string;
  stepId: string;
  name: string;
  targetRole: string;
  assignedAgentId?: string;
  status: 'pending' | 'running' | 'waiting_approval' | 'completed' | 'failed' | 'skipped';
  output?: string;
  evidence?: string;
  approvalGate?: {
    required: boolean;
    approved: boolean;
    approvedBy?: string;
    decidedAt?: string;
  };
  retryCount: number;
  startedAt?: string;
  completedAt?: string;
}

export interface WorkflowRun {
  id: string;
  workflowId: string;
  name: string;
  status: WorkflowRunStatus;
  initiatedBy: string;
  currentStepIndex: number;
  steps: WorkflowStepRun[];
  logs: { timestamp: string; level: 'info' | 'warn' | 'error' | 'approval'; message: string }[];
  isSimulation: boolean;
  goalMandateId?: string;
  startedAt: string;
  completedAt?: string;
}

export interface GraphNode {
  id: string;
  label: string;
  type: string;
  status?: string;
  category?: string;
  data?: Record<string, any>;
}

export type EdgeRelName =
  | 'belongs_to'
  | 'assigned_to'
  | 'owned_by'
  | 'verifies'
  | 'depends_on'
  | 'mentions'
  | 'supersedes'
  | 'corrects'
  | 'derived_from'
  | 'relates_to'
  | 'coordinates'
  | 'governs'
  | 'implements'
  | 'references';

export interface GraphEdge {
  id?: string;
  src: string;
  rel: EdgeRelName | string;
  dst: string;
  source: string;
  target: string;
  predicate: string;
  data?: Record<string, any>;
}

export interface FileRecord {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  category: 'SOT' | 'Protocol' | 'Handover' | 'Architecture' | 'Asset' | 'Data';
  ownerId: string;
  version: number;
  hashSha256: string;
  path?: string;
  docType?: string;
  docDate?: string;
  note?: string;
  extraction?: string;
  status?: string;
  linkedEntityType?: string;
  linkedEntityId?: string;
  uploadedAt: string;
}

export type IntegrationType =
  | 'mcp_server'
  | 'database'
  | 'model_gateway'
  | 'ide'
  | 'repository'
  | 'storage'
  | 'agent_runtime';

export interface IntegrationRecord {
  id: string;
  name: string;
  type: IntegrationType;
  endpoint: string;
  status: 'connected' | 'unconfigured' | 'degraded' | 'simulated';
  authMethod: 'Bearer Token' | 'OAuth 2.0 (PKCE)' | 'Mutual TLS' | 'None';
  capabilities: string[];
  lastHealthCheck: string;
  notes: string;
  isSimulated: boolean;
}

export interface ApprovalRequest {
  id: string;
  title: string;
  description: string;
  category: 'spending' | 'credential' | 'workflow_dispatch' | 'permission_escalation' | 'production_action';
  requesterId: string;
  requesterName: string;
  requesterType: 'prime' | 'agent' | 'human';
  status: 'pending' | 'approved' | 'rejected';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  requestedAt: string;
  decidedAt?: string;
  decidedBy?: string;
  rationale?: string;
}

export interface AuditEvent {
  id: string;
  seq?: number;
  timestamp: string;
  actorId: string;
  actorName: string;
  actorType: 'human' | 'prime' | 'agent' | 'system';
  action: string;
  entityType?: string;
  entityId?: string;
  payloadSummary?: string;
  severity?: 'info' | 'warning' | 'security' | 'critical';
  detail?: Record<string, any>;
}
