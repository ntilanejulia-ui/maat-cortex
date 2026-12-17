/**
 * MA’AT Cortex OS - Unified Graph Store & Supabase Relational State Manager
 * Replaces localStorage with Supabase graph nodes and edges.
 * Only theme preference and Supabase session are persisted locally.
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from 'react';
import {
  WorkspaceId,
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
  GraphNode,
  GraphEdge,
  TaskStatus,
  BlockerCategory,
  AtlasVerificationStatus,
  CloudSyncStatus,
  EdgeRelName,
} from '../types';
import { INITIAL_AGENTS } from '../data/initialData';
import {
  supabase,
  isSupabaseConfigured,
  fetchAllNodes,
  fetchAllEdges,
  upsertNode as dbUpsertNode,
  deleteNode as dbDeleteNode,
  upsertEdge as dbUpsertEdge,
  deleteEdge as dbDeleteEdge,
  insertAuditEntry,
  fetchAuditEntries,
  signOutUser,
  refreshCurrentSession,
  isTrustedDeviceEnabled,
  setTrustedDeviceEnabled,
  setRememberedCommanderEmail,
  CortexDbNode,
  CortexDbEdge,
} from '../lib/supabase';
import { Session } from '@supabase/supabase-js';

export type AuthPromptReason = 'initial' | 'expired' | 'signed_out';

interface CortexStoreContextType {
  // Session & User
  session: Session | null;
  authInitializing: boolean;
  authReason: AuthPromptReason;
  trustedDevice: boolean;
  setTrustedDevice: (enabled: boolean) => void;
  currentUser: User;
  signOut: (forgetDevice?: boolean) => Promise<void>;

  // Cloud status
  cloudStatus: CloudSyncStatus;
  cloudError: string | null;
  lastSyncTime: string | null;
  testCloudConnection: () => Promise<{ success: boolean; latencyMs: number; error?: string }>;

  // UI state
  activeWorkspace: WorkspaceId;
  setActiveWorkspace: (id: WorkspaceId) => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  globalSearchOpen: boolean;
  setGlobalSearchOpen: (open: boolean) => void;
  customLogoUrl: string | null;
  setCustomLogoUrl: (url: string | null) => void;
  globalCaptureOpen: boolean;
  setGlobalCaptureOpen: (open: boolean) => void;

  // Domain Collections
  agents: Agent[];
  scopes: AgentScope[];
  projects: Project[];
  tasks: Task[];
  goals: Goal[];
  comms: CommsMessage[];
  documents: KnowledgeDocument[];
  decisions: DecisionRecord[];
  workflows: WorkflowDefinition[];
  workflowRuns: WorkflowRun[];
  files: FileRecord[];
  integrations: IntegrationRecord[];
  approvals: ApprovalRequest[];
  auditEvents: AuditEvent[];

  // Graph state & mutators
  graphNodes: GraphNode[];
  graphEdges: GraphEdge[];
  linkNodes: (src: string, rel: EdgeRelName | string, dst: string, data?: Record<string, any>) => Promise<void>;
  unlinkNodes: (src: string, rel: string, dst: string) => Promise<void>;

  // Agent Operations
  addAgent: (agent: Omit<Agent, 'id' | 'createdAt' | 'lastActive'>) => Promise<Agent>;
  updateAgent: (id: string, updates: Partial<Agent>) => Promise<void>;
  archiveAgent: (id: string) => Promise<void>;
  setAgentPresence: (id: string, status: Agent['status']) => Promise<void>;

  // Scope Operations
  addScope: (scope: Omit<AgentScope, 'id'>) => Promise<AgentScope>;
  updateScope: (id: string, updates: Partial<AgentScope>) => Promise<void>;

  // Project Operations
  addProject: (project: Omit<Project, 'id' | 'key'>) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;

  // Task Operations
  addTask: (task: Omit<Task, 'id' | 'displayId' | 'createdAt' | 'updatedAt'>) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>;
  updateTaskStatus: (id: string, status: TaskStatus) => Promise<void>;
  setTaskBlocker: (id: string, category: BlockerCategory, note?: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;

  // Goal Operations
  addGoal: (goal: Omit<Goal, 'id' | 'displayId' | 'createdAt'>) => Promise<Goal>;
  updateGoal: (id: string, updates: Partial<Goal>) => Promise<void>;
  verifyGoalWithAtlas: (id: string, status: AtlasVerificationStatus, notes: string) => Promise<void>;

  // COMMS Operations
  sendCommsMessage: (msg: Omit<CommsMessage, 'id' | 'timestamp' | 'read' | 'deliveryStatus'>) => Promise<CommsMessage>;
  markCommsRead: (id: string) => Promise<void>;

  // Brain Document Operations
  addDocument: (doc: Omit<KnowledgeDocument, 'id' | 'displayCode' | 'createdAt' | 'updatedAt'>) => Promise<KnowledgeDocument>;
  updateDocument: (id: string, updates: Partial<KnowledgeDocument>) => Promise<void>;
  archiveDocument: (id: string) => Promise<void>;

  // Decisions Operations
  addDecision: (decision: Omit<DecisionRecord, 'id' | 'displayId' | 'createdAt'>) => Promise<DecisionRecord>;
  updateDecision: (id: string, updates: Partial<DecisionRecord>) => Promise<void>;
  approveDecision: (id: string, approvedBy: string) => Promise<void>;

  // Workflow Operations
  createWorkflow: (wf: Omit<WorkflowDefinition, 'id' | 'createdAt'>) => Promise<WorkflowDefinition>;
  startWorkflowRun: (workflowId: string, isSimulation?: boolean) => Promise<WorkflowRun>;
  advanceWorkflowStep: (runId: string) => Promise<void>;
  resolveWorkflowApproval: (runId: string, approved: boolean, approverName: string) => Promise<void>;
  cancelWorkflowRun: (runId: string) => Promise<void>;

  // Approvals & Integrations & Files
  resolveApprovalRequest: (id: string, status: 'approved' | 'rejected', rationale?: string) => Promise<void>;
  testIntegration: (id: string) => Promise<void>;
  addFileRecord: (file: Omit<FileRecord, 'id' | 'uploadedAt'>) => Promise<FileRecord>;
  deleteFileRecord: (id: string) => Promise<void>;

  // Batch import & exports
  importRawNodesAndEdges: (
    importedNodes: { id: string; type: string; title: string; status: string; data: Record<string, any> }[],
    importedEdges?: { src: string; rel: string; dst: string; data?: Record<string, any> }[]
  ) => Promise<{ importedCount: number; error?: string }>;
  refreshData: () => Promise<void>;
  exportDatabaseJson: () => string;
}

const CortexStoreContext = createContext<CortexStoreContextType | null>(null);

// Helper to derive edges from an entity
function extractEdgesFromEntity(type: string, entity: any): { src: string; rel: EdgeRelName; dst: string }[] {
  const edges: { src: string; rel: EdgeRelName; dst: string }[] = [];
  if (!entity || !entity.id) return edges;
  const id = entity.id;

  if (type === 'task') {
    if (entity.projectId) edges.push({ src: id, rel: 'belongs_to', dst: entity.projectId });
    if (entity.assigneeAgentId) edges.push({ src: id, rel: 'assigned_to', dst: entity.assigneeAgentId });
    if (entity.assigneeUserId) edges.push({ src: id, rel: 'assigned_to', dst: entity.assigneeUserId });
    if (entity.creatorId) edges.push({ src: id, rel: 'owned_by', dst: entity.creatorId });
    if (entity.goalId) edges.push({ src: id, rel: 'depends_on', dst: entity.goalId });
  } else if (type === 'goal') {
    if (entity.projectId) edges.push({ src: id, rel: 'belongs_to', dst: entity.projectId });
    if (entity.ownerId) edges.push({ src: id, rel: 'owned_by', dst: entity.ownerId });
    if (Array.isArray(entity.assignedAgentIds)) {
      entity.assignedAgentIds.forEach((agId: string) => {
        edges.push({ src: id, rel: 'assigned_to', dst: agId });
      });
    }
  } else if (type === 'project') {
    if (entity.ownerId) edges.push({ src: id, rel: 'owned_by', dst: entity.ownerId });
    if (Array.isArray(entity.participatingAgentIds)) {
      entity.participatingAgentIds.forEach((agId: string) => {
        edges.push({ src: agId, rel: 'relates_to', dst: id });
      });
    }
  } else if (type === 'document') {
    if (entity.ownerId) edges.push({ src: id, rel: 'owned_by', dst: entity.ownerId });
    if (entity.supersedesId) edges.push({ src: id, rel: 'supersedes', dst: entity.supersedesId });
    if (entity.correctsId) edges.push({ src: id, rel: 'corrects', dst: entity.correctsId });
    if (entity.relatesToId) edges.push({ src: id, rel: 'relates_to', dst: entity.relatesToId });
    if (Array.isArray(entity.linkedProjectIds)) {
      entity.linkedProjectIds.forEach((pId: string) => edges.push({ src: id, rel: 'relates_to', dst: pId }));
    }
    if (Array.isArray(entity.linkedAgentIds)) {
      entity.linkedAgentIds.forEach((aId: string) => edges.push({ src: id, rel: 'relates_to', dst: aId }));
    }
    if (Array.isArray(entity.linkedTaskIds)) {
      entity.linkedTaskIds.forEach((tId: string) => edges.push({ src: id, rel: 'relates_to', dst: tId }));
    }
    if (Array.isArray(entity.linkedGoalIds)) {
      entity.linkedGoalIds.forEach((gId: string) => edges.push({ src: id, rel: 'relates_to', dst: gId }));
    }
  } else if (type === 'decision') {
    if (entity.ownerId) edges.push({ src: id, rel: 'owned_by', dst: entity.ownerId });
    if (Array.isArray(entity.affectedProjectIds)) {
      entity.affectedProjectIds.forEach((pId: string) => edges.push({ src: id, rel: 'relates_to', dst: pId }));
    }
    if (Array.isArray(entity.affectedAgentIds)) {
      entity.affectedAgentIds.forEach((aId: string) => edges.push({ src: id, rel: 'relates_to', dst: aId }));
    }
  } else if (type === 'comms') {
    if (entity.senderId) edges.push({ src: id, rel: 'owned_by', dst: entity.senderId });
    if (entity.recipientId) edges.push({ src: id, rel: 'mentions', dst: entity.recipientId });
    if (entity.relatedProjectId) edges.push({ src: id, rel: 'relates_to', dst: entity.relatedProjectId });
    if (entity.relatedTaskId) edges.push({ src: id, rel: 'relates_to', dst: entity.relatedTaskId });
    if (entity.relatedGoalId) edges.push({ src: id, rel: 'relates_to', dst: entity.relatedGoalId });
  } else if (type === 'file') {
    if (entity.ownerId) edges.push({ src: id, rel: 'owned_by', dst: entity.ownerId });
    if (entity.linkedEntityId) edges.push({ src: id, rel: 'relates_to', dst: entity.linkedEntityId });
  } else if (type === 'approval') {
    if (entity.requesterId) edges.push({ src: id, rel: 'owned_by', dst: entity.requesterId });
  } else if (type === 'agent') {
    if (entity.parentAgentId) edges.push({ src: id, rel: 'derived_from', dst: entity.parentAgentId });
    if (Array.isArray(entity.assignedScopes)) {
      entity.assignedScopes.forEach((sId: string) => edges.push({ src: id, rel: 'belongs_to', dst: sId }));
    }
  }

  return edges;
}

export const CortexStoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Session & User
  const [session, setSession] = useState<Session | null>(null);
  const [authInitializing, setAuthInitializing] = useState<boolean>(() => Boolean(supabase));
  const [authReason, setAuthReason] = useState<AuthPromptReason>('initial');
  const [trustedDevice, setTrustedDeviceState] = useState<boolean>(() => isTrustedDeviceEnabled());
  const sessionRef = useRef<Session | null>(null);
  const loadedUserIdRef = useRef<string | null>(null);
  const explicitSignOutRef = useRef<boolean>(false);

  const setTrustedDevice = useCallback((enabled: boolean) => {
    setTrustedDeviceEnabled(enabled);
    setTrustedDeviceState(enabled);
  }, []);

  const [currentUser, setCurrentUser] = useState<User>({
    id: 'owner',
    name: 'Commander',
    email: 'commander@maat.org',
    role: 'owner',
    title: 'Founder & Supreme Commander',
    authorityLevel: 4,
  });

  // Cloud Sync Status
  const [cloudStatus, setCloudStatus] = useState<CloudSyncStatus>('offline');
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // UI state (theme preference is stored in localStorage)
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceId>('command_centre');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('theme') !== 'light';
  });
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState<boolean>(false);
  const [globalCaptureOpen, setGlobalCaptureOpen] = useState<boolean>(false);
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(null);

  // In-memory domain collections
  const [agents, setAgents] = useState<Agent[]>([]);
  const [scopes, setScopes] = useState<AgentScope[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [comms, setComms] = useState<CommsMessage[]>([]);
  const [documents, setDocuments] = useState<KnowledgeDocument[]>([]);
  const [decisions, setDecisions] = useState<DecisionRecord[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>([]);
  const [workflowRuns, setWorkflowRuns] = useState<WorkflowRun[]>([]);
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationRecord[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>([]);

  // Raw Graph edges from database
  const [storedEdges, setStoredEdges] = useState<CortexDbEdge[]>([]);

  // Theme effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  // ============================================================================
  // SUPABASE SESSION RESTORATION & PERSISTENT LISTENER
  // ============================================================================
  useEffect(() => {
    if (!supabase) {
      setAuthInitializing(false);
      setCloudStatus('offline');
      return;
    }

    const client = supabase;
    let mounted = true;

    const applySession = (nextSession: Session | null) => {
      if (!mounted) return;
      sessionRef.current = nextSession;
      setSession(nextSession);
      if (nextSession?.user) {
        const userEmail = nextSession.user.email || 'commander@maat.org';
        if (isTrustedDeviceEnabled()) {
          setRememberedCommanderEmail(userEmail);
        }
        setCurrentUser({
          id: nextSession.user.id,
          name: userEmail.split('@')[0],
          email: userEmail,
          role: 'owner',
          title: 'Founder & Supreme Commander',
          authorityLevel: 4,
        });
        setCloudStatus('connected');
      } else {
        loadedUserIdRef.current = null;
        setCloudStatus('offline');
      }
    };

    const restoreSession = async () => {
      try {
        const {
          data: { session: existingSession },
          error,
        } = await client.auth.getSession();

        if (existingSession) {
          const nowSec = Math.floor(Date.now() / 1000);
          const expiresAt = existingSession.expires_at ?? 0;

          // If access token is expired or within 60s of expiring, refresh using persisted refresh token
          if (expiresAt > 0 && expiresAt <= nowSec + 60) {
            const { session: refreshedSession, error: refreshError } = await refreshCurrentSession();
            if (refreshedSession) {
              applySession(refreshedSession);
              setAuthReason('initial');
            } else if (refreshError) {
              applySession(null);
              setAuthReason('expired');
            }
          } else {
            applySession(existingSession);
            setAuthReason('initial');
          }
        } else {
          if (error) {
            setAuthReason('expired');
          }
          applySession(null);
        }
      } catch {
        applySession(null);
      } finally {
        if (mounted) {
          setAuthInitializing(false);
        }
      }
    };

    restoreSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;

      if (event === 'SIGNED_OUT') {
        applySession(null);
        setAuthReason(explicitSignOutRef.current ? 'signed_out' : 'expired');
        explicitSignOutRef.current = false;
      } else if (event === 'TOKEN_REFRESHED' || event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        if (newSession) {
          applySession(newSession);
          setAuthReason('initial');
        }
      } else if (event === 'INITIAL_SESSION' && newSession) {
        applySession(newSession);
        setAuthReason('initial');
      }

      setAuthInitializing(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // ============================================================================
  // LOAD ALL NODES & EDGES ON SESSION RESTORATION / SIGN-IN
  // ============================================================================
  const refreshData = useCallback(async () => {
    const activeSession = sessionRef.current;
    if (!supabase || !activeSession) return;

    setCloudStatus('syncing');
    setCloudError(null);

    try {
      let [nodesResult, edgesResult, auditResult] = await Promise.all([
        fetchAllNodes(),
        fetchAllEdges(),
        fetchAuditEntries(100),
      ]);

      // If an auth/JWT error occurred transiently, attempt one session refresh and retry
      const rawErrMsg = nodesResult.error?.message || edgesResult.error?.message || '';
      if (
        rawErrMsg.toLowerCase().includes('jwt') ||
        rawErrMsg.toLowerCase().includes('expired') ||
        rawErrMsg.toLowerCase().includes('unauthorized')
      ) {
        const { session: refreshed, error: refreshErr } = await refreshCurrentSession();
        if (refreshed && !refreshErr) {
          sessionRef.current = refreshed;
          setSession(refreshed);
          [nodesResult, edgesResult, auditResult] = await Promise.all([
            fetchAllNodes(),
            fetchAllEdges(),
            fetchAuditEntries(100),
          ]);
        } else if (refreshErr) {
          setAuthReason('expired');
          await signOutUser(false);
          sessionRef.current = null;
          setSession(null);
          setCloudStatus('offline');
          return;
        }
      }

      if (nodesResult.error) {
        setCloudStatus('error');
        setCloudError(nodesResult.error.message);
        return;
      }
      if (edgesResult.error) {
        setCloudStatus('error');
        setCloudError(edgesResult.error.message);
        return;
      }

      setStoredEdges(edgesResult.edges || []);

      // Group nodes into domain arrays
      const loadedAgents: Agent[] = [];
      const loadedScopes: AgentScope[] = [];
      const loadedProjects: Project[] = [];
      const loadedTasks: Task[] = [];
      const loadedGoals: Goal[] = [];
      const loadedComms: CommsMessage[] = [];
      const loadedDocs: KnowledgeDocument[] = [];
      const loadedDecisions: DecisionRecord[] = [];
      const loadedWorkflows: WorkflowDefinition[] = [];
      const loadedWorkflowRuns: WorkflowRun[] = [];
      const loadedFiles: FileRecord[] = [];
      const loadedIntegrations: IntegrationRecord[] = [];
      const loadedApprovals: ApprovalRequest[] = [];

      nodesResult.nodes.forEach((n) => {
        const payload = n.data || {};
        switch (n.type) {
          case 'agent':
            loadedAgents.push(payload as Agent);
            break;
          case 'scope':
            loadedScopes.push(payload as AgentScope);
            break;
          case 'project':
            loadedProjects.push(payload as Project);
            break;
          case 'task':
            loadedTasks.push(payload as Task);
            break;
          case 'goal':
            loadedGoals.push(payload as Goal);
            break;
          case 'comms':
            loadedComms.push(payload as CommsMessage);
            break;
          case 'document':
            loadedDocs.push(payload as KnowledgeDocument);
            break;
          case 'decision':
            loadedDecisions.push(payload as DecisionRecord);
            break;
          case 'workflow':
            loadedWorkflows.push(payload as WorkflowDefinition);
            break;
          case 'workflow_run':
            loadedWorkflowRuns.push(payload as WorkflowRun);
            break;
          case 'file':
            loadedFiles.push(payload as FileRecord);
            break;
          case 'integration':
            loadedIntegrations.push(payload as IntegrationRecord);
            break;
          case 'approval':
            loadedApprovals.push(payload as ApprovalRequest);
            break;
        }
      });

      const activeEmail = activeSession.user.email || 'commander@maat.org';

      // First sign-in seeding: only if user has zero agent nodes
      if (loadedAgents.length === 0) {
        for (const defaultAg of INITIAL_AGENTS) {
          await dbUpsertNode({
            id: defaultAg.id,
            type: 'agent',
            title: defaultAg.name,
            status: defaultAg.status,
            data: defaultAg,
          });
          loadedAgents.push(defaultAg);
        }
        await insertAuditEntry({
          actor: activeEmail,
          action: 'SEED_INITIAL_AGENTS',
          detail: { count: INITIAL_AGENTS.length, note: 'Seeded initial unverified agent nodes' },
        });
      }

      setAgents(loadedAgents);
      setScopes(loadedScopes);
      setProjects(loadedProjects);
      setTasks(loadedTasks);
      setGoals(loadedGoals);
      setComms(loadedComms);
      setDocuments(loadedDocs);
      setDecisions(loadedDecisions);
      setWorkflows(loadedWorkflows);
      setWorkflowRuns(loadedWorkflowRuns);
      setFiles(loadedFiles);
      setIntegrations(loadedIntegrations);
      setApprovals(loadedApprovals);

      if (!auditResult.error) {
        const formattedAudit: AuditEvent[] = auditResult.entries.map((a) => ({
          id: `aud_${a.seq || Date.now()}`,
          seq: a.seq,
          timestamp: a.at || new Date().toISOString(),
          actorId: a.actor,
          actorName: a.actor,
          actorType: 'human',
          action: a.action,
          payloadSummary: a.detail ? JSON.stringify(a.detail) : '',
          detail: a.detail,
        }));
        setAuditEvents(formattedAudit);
      }

      loadedUserIdRef.current = activeSession.user.id;
      setCloudStatus('connected');
      setLastSyncTime(new Date().toLocaleTimeString());
    } catch (err: any) {
      setCloudStatus('error');
      setCloudError(err?.message || 'Sync failed');
    }
  }, []);

  // Load graph data once per authenticated user session (do not re-fetch on silent background token refresh)
  const sessionUserId = session?.user?.id ?? null;
  useEffect(() => {
    if (sessionUserId && loadedUserIdRef.current !== sessionUserId) {
      refreshData();
    }
  }, [sessionUserId, refreshData]);

  // Sign out
  const signOut = async (forgetDevice = false) => {
    explicitSignOutRef.current = true;
    if (currentUser.email && sessionRef.current) {
      await insertAuditEntry({
        actor: currentUser.email,
        action: 'SIGN_OUT',
        detail: { timestamp: new Date().toISOString(), forgetDevice },
      });
    }
    await signOutUser(forgetDevice);
    if (forgetDevice) {
      setTrustedDevice(false);
    }
    sessionRef.current = null;
    loadedUserIdRef.current = null;
    setAuthReason('signed_out');
    setSession(null);
    setCloudStatus('offline');
    setAgents([]);
    setScopes([]);
    setProjects([]);
    setTasks([]);
    setGoals([]);
    setComms([]);
    setDocuments([]);
    setDecisions([]);
    setWorkflows([]);
    setWorkflowRuns([]);
    setFiles([]);
    setIntegrations([]);
    setApprovals([]);
    setAuditEvents([]);
    setStoredEdges([]);
  };

  // Cloud connection test
  const testCloudConnection = async (): Promise<{
    success: boolean;
    latencyMs: number;
    error?: string;
  }> => {
    if (!supabase) {
      return { success: false, latencyMs: 0, error: 'Supabase is not configured' };
    }
    const t0 = performance.now();
    const { count, error } = await supabase
      .from('cortex_nodes')
      .select('id', { count: 'exact', head: true });
    const latencyMs = Math.round(performance.now() - t0);

    if (error) {
      setCloudStatus('error');
      setCloudError(error.message);
      return { success: false, latencyMs, error: error.message };
    }
    setCloudStatus('connected');
    setLastSyncTime(new Date().toLocaleTimeString());
    return { success: true, latencyMs };
  };

  // Helper for write-through upsert of node + edges
  const writeThroughNode = async (
    type: string,
    id: string,
    title: string,
    status: string,
    data: Record<string, any>,
    auditAction?: string
  ) => {
    setCloudStatus('syncing');
    setCloudError(null);

    // 1. Write node first
    const { error: nodeError } = await dbUpsertNode({
      id,
      type,
      title,
      status,
      data,
    });

    if (nodeError) {
      setCloudStatus('error');
      setCloudError(nodeError.message);
      throw new Error(`Cloud write failed: ${nodeError.message}`);
    }

    // 2. Extract and write edges
    const edges = extractEdgesFromEntity(type, data);
    for (const edge of edges) {
      await dbUpsertEdge({
        src: edge.src,
        rel: edge.rel,
        dst: edge.dst,
      });
    }

    // 3. Write audit row if requested
    if (auditAction && currentUser.email) {
      await insertAuditEntry({
        actor: currentUser.email,
        action: auditAction,
        detail: { id, type, title },
      });
    }

    setCloudStatus('connected');
    setLastSyncTime(new Date().toLocaleTimeString());
  };

  // Helper for write-through delete
  const writeThroughDelete = async (id: string, type: string, auditAction?: string) => {
    setCloudStatus('syncing');
    setCloudError(null);

    const { error } = await dbDeleteNode(id);
    if (error) {
      setCloudStatus('error');
      setCloudError(error.message);
      throw new Error(`Cloud delete failed: ${error.message}`);
    }

    if (auditAction && currentUser.email) {
      await insertAuditEntry({
        actor: currentUser.email,
        action: auditAction,
        detail: { id, type },
      });
    }

    setCloudStatus('connected');
    setLastSyncTime(new Date().toLocaleTimeString());
  };

  // ============================================================================
  // GRAPH EDGES & LINKING
  // ============================================================================
  const linkNodes = async (
    src: string,
    rel: EdgeRelName | string,
    dst: string,
    data?: Record<string, any>
  ) => {
    setCloudStatus('syncing');
    const { error } = await dbUpsertEdge({ src, rel, dst, data });
    if (error) {
      setCloudStatus('error');
      setCloudError(error.message);
      throw new Error(error.message);
    }
    setStoredEdges((prev) => [
      ...prev.filter((e) => !(e.src === src && e.rel === rel && e.dst === dst)),
      { src, rel, dst, data },
    ]);
    if (currentUser.email) {
      await insertAuditEntry({
        actor: currentUser.email,
        action: 'LINK_NODES',
        detail: { src, rel, dst },
      });
    }
    setCloudStatus('connected');
  };

  const unlinkNodes = async (src: string, rel: string, dst: string) => {
    setCloudStatus('syncing');
    const { error } = await dbDeleteEdge(src, rel, dst);
    if (error) {
      setCloudStatus('error');
      setCloudError(error.message);
      throw new Error(error.message);
    }
    setStoredEdges((prev) => prev.filter((e) => !(e.src === src && e.rel === rel && e.dst === dst)));
    if (currentUser.email) {
      await insertAuditEntry({
        actor: currentUser.email,
        action: 'UNLINK_NODES',
        detail: { src, rel, dst },
      });
    }
    setCloudStatus('connected');
  };

  // Derive GraphNodes and GraphEdges for Knowledge Graph workspace
  const graphNodes: GraphNode[] = [
    { id: currentUser.id, label: currentUser.email, type: 'owner', status: 'online' },
    ...agents.map((a) => ({ id: a.id, label: a.name, type: 'agent', status: a.status })),
    ...projects.map((p) => ({ id: p.id, label: p.title, type: 'project', status: p.status })),
    ...tasks.map((t) => ({ id: t.id, label: `${t.displayId}: ${t.title}`, type: 'task', status: t.status })),
    ...goals.map((g) => ({ id: g.id, label: `${g.displayId}: ${g.objective}`, type: 'goal', status: g.status })),
    ...documents.map((d) => ({ id: d.id, label: d.title, type: 'document', status: d.status, category: d.category })),
    ...decisions.map((dec) => ({ id: dec.id, label: dec.title, type: 'decision', status: dec.status })),
    ...files.map((f) => ({ id: f.id, label: f.name, type: 'file', status: f.status })),
  ];

  const graphEdges: GraphEdge[] = storedEdges.map((e, idx) => ({
    id: `e_${idx}_${e.src}_${e.rel}_${e.dst}`,
    src: e.src,
    rel: e.rel,
    dst: e.dst,
    source: e.src,
    target: e.dst,
    predicate: e.rel,
    data: e.data,
  }));

  // ============================================================================
  // DOMAIN MUTATORS (WRITE-THROUGH)
  // ============================================================================

  // Agents
  const addAgent = async (agentData: Omit<Agent, 'id' | 'createdAt' | 'lastActive'>): Promise<Agent> => {
    const newAgent: Agent = {
      ...agentData,
      id: `agt_${Date.now()}`,
      createdAt: new Date().toISOString(),
      lastActive: 'Just registered',
    };
    setAgents((prev) => [...prev, newAgent]);
    try {
      await writeThroughNode('agent', newAgent.id, newAgent.name, newAgent.status, newAgent, 'CREATE_AGENT');
    } catch (e) {
      setAgents((prev) => prev.filter((a) => a.id !== newAgent.id));
      throw e;
    }
    return newAgent;
  };

  const updateAgent = async (id: string, updates: Partial<Agent>) => {
    const prevAgents = [...agents];
    const target = agents.find((a) => a.id === id);
    if (!target) return;
    const updated = { ...target, ...updates };

    setAgents((prev) => prev.map((a) => (a.id === id ? updated : a)));
    try {
      await writeThroughNode('agent', id, updated.name, updated.status, updated, 'UPDATE_AGENT');
    } catch (e) {
      setAgents(prevAgents);
      throw e;
    }
  };

  const archiveAgent = async (id: string) => {
    const prevAgents = [...agents];
    setAgents((prev) => prev.filter((a) => a.id !== id));
    try {
      await writeThroughDelete(id, 'agent', 'ARCHIVE_AGENT');
    } catch (e) {
      setAgents(prevAgents);
      throw e;
    }
  };

  const setAgentPresence = async (id: string, status: Agent['status']) => {
    const target = agents.find((a) => a.id === id);
    if (!target) return;
    await updateAgent(id, {
      status,
      presenceSetAt: new Date().toISOString(),
    });
  };

  // Scopes
  const addScope = async (scopeData: Omit<AgentScope, 'id'>): Promise<AgentScope> => {
    const newScope: AgentScope = {
      ...scopeData,
      id: `scope_${Date.now()}`,
    };
    setScopes((prev) => [...prev, newScope]);
    try {
      await writeThroughNode('scope', newScope.id, newScope.name, 'active', newScope, 'CREATE_SCOPE');
    } catch (e) {
      setScopes((prev) => prev.filter((s) => s.id !== newScope.id));
      throw e;
    }
    return newScope;
  };

  const updateScope = async (id: string, updates: Partial<AgentScope>) => {
    const prev = [...scopes];
    const target = scopes.find((s) => s.id === id);
    if (!target) return;
    const updated = { ...target, ...updates };
    setScopes((p) => p.map((s) => (s.id === id ? updated : s)));
    try {
      await writeThroughNode('scope', id, updated.name, 'active', updated, 'UPDATE_SCOPE');
    } catch (e) {
      setScopes(prev);
      throw e;
    }
  };

  // Projects
  const addProject = async (projectData: Omit<Project, 'id' | 'key'>): Promise<Project> => {
    const key = `PRJ-${Math.floor(100 + Math.random() * 900)}`;
    const newProject: Project = {
      ...projectData,
      id: `prj_${Date.now()}`,
      key,
    };
    setProjects((prev) => [newProject, ...prev]);
    try {
      await writeThroughNode('project', newProject.id, newProject.title, newProject.status, newProject, 'CREATE_PROJECT');
    } catch (e) {
      setProjects((prev) => prev.filter((p) => p.id !== newProject.id));
      throw e;
    }
    return newProject;
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    const prev = [...projects];
    const target = projects.find((p) => p.id === id);
    if (!target) return;
    const updated = { ...target, ...updates };
    setProjects((p) => p.map((x) => (x.id === id ? updated : x)));
    try {
      await writeThroughNode('project', id, updated.title, updated.status, updated, 'UPDATE_PROJECT');
    } catch (e) {
      setProjects(prev);
      throw e;
    }
  };

  const deleteProject = async (id: string) => {
    const prev = [...projects];
    setProjects((p) => p.filter((x) => x.id !== id));
    try {
      await writeThroughDelete(id, 'project', 'DELETE_PROJECT');
    } catch (e) {
      setProjects(prev);
      throw e;
    }
  };

  // Tasks
  const addTask = async (taskData: Omit<Task, 'id' | 'displayId' | 'createdAt' | 'updatedAt'>): Promise<Task> => {
    const displayId = `TSK-${tasks.length + 101}`;
    const now = new Date().toISOString();
    const newTask: Task = {
      ...taskData,
      id: `tsk_${Date.now()}`,
      displayId,
      createdAt: now,
      updatedAt: now,
    };
    setTasks((prev) => [newTask, ...prev]);
    try {
      await writeThroughNode('task', newTask.id, newTask.title, newTask.status, newTask, 'CREATE_TASK');
    } catch (e) {
      setTasks((prev) => prev.filter((t) => t.id !== newTask.id));
      throw e;
    }
    return newTask;
  };

  const updateTask = async (id: string, updates: Partial<Task>) => {
    const prev = [...tasks];
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    const updated = { ...target, ...updates, updatedAt: new Date().toISOString() };
    setTasks((p) => p.map((t) => (t.id === id ? updated : t)));
    try {
      await writeThroughNode('task', id, updated.title, updated.status, updated, 'UPDATE_TASK');
    } catch (e) {
      setTasks(prev);
      throw e;
    }
  };

  const updateTaskStatus = async (id: string, status: TaskStatus) => {
    await updateTask(id, { status });
  };

  const setTaskBlocker = async (id: string, category: BlockerCategory, note?: string) => {
    await updateTask(id, {
      status: category ? 'blocked' : 'in_progress',
      blockerCategory: category,
      blockerNote: note || '',
    });
  };

  const deleteTask = async (id: string) => {
    const prev = [...tasks];
    setTasks((p) => p.filter((t) => t.id !== id));
    try {
      await writeThroughDelete(id, 'task', 'DELETE_TASK');
    } catch (e) {
      setTasks(prev);
      throw e;
    }
  };

  // Goals
  const addGoal = async (goalData: Omit<Goal, 'id' | 'displayId' | 'createdAt'>): Promise<Goal> => {
    const displayId = `GOL-0${goals.length + 1}`;
    const newGoal: Goal = {
      ...goalData,
      id: `gol_${Date.now()}`,
      displayId,
      createdAt: new Date().toISOString(),
    };
    setGoals((prev) => [newGoal, ...prev]);
    try {
      await writeThroughNode('goal', newGoal.id, newGoal.objective, newGoal.status, newGoal, 'CREATE_GOAL');
    } catch (e) {
      setGoals((prev) => prev.filter((g) => g.id !== newGoal.id));
      throw e;
    }
    return newGoal;
  };

  const updateGoal = async (id: string, updates: Partial<Goal>) => {
    const prev = [...goals];
    const target = goals.find((g) => g.id === id);
    if (!target) return;
    const updated = { ...target, ...updates };
    setGoals((p) => p.map((g) => (g.id === id ? updated : g)));
    try {
      await writeThroughNode('goal', id, updated.objective, updated.status, updated, 'UPDATE_GOAL');
    } catch (e) {
      setGoals(prev);
      throw e;
    }
  };

  const verifyGoalWithAtlas = async (id: string, status: AtlasVerificationStatus, notes: string) => {
    const target = goals.find((g) => g.id === id);
    if (!target) return;
    const updated = {
      ...target,
      verificationStatus: status,
      verificationNotes: notes,
      verifiedAt: new Date().toISOString(),
      status: status === 'verified' ? ('completed' as const) : target.status,
    };
    await updateGoal(id, updated);
  };

  // COMMS
  const sendCommsMessage = async (
    msgData: Omit<CommsMessage, 'id' | 'timestamp' | 'read' | 'deliveryStatus'>
  ): Promise<CommsMessage> => {
    const newMsg: CommsMessage = {
      ...msgData,
      id: `comms_${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
      deliveryStatus: 'delivered',
    };
    setComms((prev) => [newMsg, ...prev]);
    try {
      await writeThroughNode('comms', newMsg.id, newMsg.subject, 'delivered', newMsg, 'SEND_COMMS');
    } catch (e) {
      setComms((prev) => prev.filter((m) => m.id !== newMsg.id));
      throw e;
    }
    return newMsg;
  };

  const markCommsRead = async (id: string) => {
    const target = comms.find((m) => m.id === id);
    if (!target) return;
    const updated = { ...target, read: true };
    setComms((prev) => prev.map((m) => (m.id === id ? updated : m)));
    try {
      await writeThroughNode('comms', id, updated.subject, 'delivered', updated);
    } catch {
      // Non-fatal
    }
  };

  // Documents
  const addDocument = async (
    docData: Omit<KnowledgeDocument, 'id' | 'displayCode' | 'createdAt' | 'updatedAt'>
  ): Promise<KnowledgeDocument> => {
    const code = `DOC-${docData.category.toUpperCase().slice(0, 3)}-${Math.floor(10 + Math.random() * 90)}`;
    const now = new Date().toISOString();
    const newDoc: KnowledgeDocument = {
      ...docData,
      id: `doc_${Date.now()}`,
      displayCode: code,
      createdAt: now,
      updatedAt: now,
    };
    setDocuments((prev) => [newDoc, ...prev]);
    try {
      await writeThroughNode('document', newDoc.id, newDoc.title, newDoc.status, newDoc, 'CREATE_DOCUMENT');
    } catch (e) {
      setDocuments((prev) => prev.filter((d) => d.id !== newDoc.id));
      throw e;
    }
    return newDoc;
  };

  const updateDocument = async (id: string, updates: Partial<KnowledgeDocument>) => {
    const prev = [...documents];
    const target = documents.find((d) => d.id === id);
    if (!target) return;
    const updated = {
      ...target,
      ...updates,
      version: target.version + 1,
      updatedAt: new Date().toISOString(),
    };
    setDocuments((p) => p.map((d) => (d.id === id ? updated : d)));
    try {
      await writeThroughNode('document', id, updated.title, updated.status, updated, 'UPDATE_DOCUMENT');
    } catch (e) {
      setDocuments(prev);
      throw e;
    }
  };

  const archiveDocument = async (id: string) => {
    await updateDocument(id, { status: 'archived' });
  };

  // Decisions
  const addDecision = async (
    decData: Omit<DecisionRecord, 'id' | 'displayId' | 'createdAt'>
  ): Promise<DecisionRecord> => {
    const displayId = `DEC-${new Date().getFullYear()}-0${decisions.length + 1}`;
    const newDecision: DecisionRecord = {
      ...decData,
      id: `dec_${Date.now()}`,
      displayId,
      createdAt: new Date().toISOString(),
    };
    setDecisions((prev) => [newDecision, ...prev]);
    try {
      await writeThroughNode('decision', newDecision.id, newDecision.title, newDecision.status, newDecision, 'CREATE_DECISION');
    } catch (e) {
      setDecisions((prev) => prev.filter((d) => d.id !== newDecision.id));
      throw e;
    }
    return newDecision;
  };

  const updateDecision = async (id: string, updates: Partial<DecisionRecord>) => {
    const prev = [...decisions];
    const target = decisions.find((d) => d.id === id);
    if (!target) return;
    const updated = { ...target, ...updates };
    setDecisions((p) => p.map((d) => (d.id === id ? updated : d)));
    try {
      await writeThroughNode('decision', id, updated.title, updated.status, updated, 'UPDATE_DECISION');
    } catch (e) {
      setDecisions(prev);
      throw e;
    }
  };

  const approveDecision = async (id: string, approvedBy: string) => {
    await updateDecision(id, {
      status: 'approved',
      approvedBy,
      approvedAt: new Date().toISOString(),
    });
  };

  // Workflows
  const createWorkflow = async (wfData: Omit<WorkflowDefinition, 'id' | 'createdAt'>): Promise<WorkflowDefinition> => {
    const newWf: WorkflowDefinition = {
      ...wfData,
      id: `wf_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setWorkflows((prev) => [...prev, newWf]);
    try {
      await writeThroughNode('workflow', newWf.id, newWf.name, 'active', newWf, 'CREATE_WORKFLOW');
    } catch (e) {
      setWorkflows((prev) => prev.filter((w) => w.id !== newWf.id));
      throw e;
    }
    return newWf;
  };

  const startWorkflowRun = async (workflowId: string, isSimulation = true): Promise<WorkflowRun> => {
    const def = workflows.find((w) => w.id === workflowId) || workflows[0];
    const runId = `run_${Date.now()}`;
    const initialSteps = (def?.steps || []).map((st, idx) => ({
      id: `srun_${runId}_${idx}`,
      stepId: st.id,
      name: st.name,
      targetRole: st.targetRole,
      status: (idx === 0 ? 'running' : 'pending') as WorkflowRun['steps'][0]['status'],
      retryCount: 0,
      startedAt: idx === 0 ? new Date().toISOString() : undefined,
      approvalGate: st.requiresHumanApproval ? { required: true, approved: false } : undefined,
    }));

    const newRun: WorkflowRun = {
      id: runId,
      workflowId,
      name: `Run #${Math.floor(100 + Math.random() * 900)}: ${def?.name || 'Pipeline'}`,
      status: 'running',
      initiatedBy: currentUser.email,
      currentStepIndex: 0,
      steps: initialSteps,
      isSimulation,
      startedAt: new Date().toISOString(),
      logs: [
        {
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `Workflow started by ${currentUser.email} [Simulation: ${isSimulation ? 'YES' : 'NO'}]`,
        },
      ],
    };

    setWorkflowRuns((prev) => [newRun, ...prev]);
    try {
      await writeThroughNode('workflow_run', newRun.id, newRun.name, newRun.status, newRun, 'START_WORKFLOW_RUN');
    } catch (e) {
      setWorkflowRuns((prev) => prev.filter((r) => r.id !== newRun.id));
      throw e;
    }
    return newRun;
  };

  const advanceWorkflowStep = async (runId: string) => {
    const run = workflowRuns.find((r) => r.id === runId);
    if (!run) return;
    const currentIdx = run.currentStepIndex;
    const currentStep = run.steps[currentIdx];
    if (!currentStep) return;

    if (currentStep.approvalGate?.required && !currentStep.approvalGate.approved) {
      const updatedRun: WorkflowRun = {
        ...run,
        status: 'waiting_approval',
        logs: [
          ...run.logs,
          {
            timestamp: new Date().toLocaleTimeString(),
            level: 'approval',
            message: `Approval Gate halted step "${currentStep.name}". Awaiting commander sign-off.`,
          },
        ],
      };
      setWorkflowRuns((prev) => prev.map((r) => (r.id === runId ? updatedRun : r)));
      await writeThroughNode('workflow_run', runId, updatedRun.name, updatedRun.status, updatedRun);
      return;
    }

    const updatedSteps = [...run.steps];
    updatedSteps[currentIdx] = {
      ...currentStep,
      status: 'completed',
      output: `Simulated output generated. Verification token #v${Math.floor(Math.random() * 999999)}`,
      completedAt: new Date().toISOString(),
    };

    const nextIdx = currentIdx + 1;
    const isFinished = nextIdx >= updatedSteps.length;

    let updatedRun: WorkflowRun;
    if (!isFinished) {
      const nextStep = updatedSteps[nextIdx];
      const nextRequiresApproval = nextStep.approvalGate?.required;
      updatedSteps[nextIdx] = {
        ...nextStep,
        status: nextRequiresApproval ? 'waiting_approval' : 'running',
        startedAt: new Date().toISOString(),
      };
      updatedRun = {
        ...run,
        currentStepIndex: nextIdx,
        status: nextRequiresApproval ? 'waiting_approval' : 'running',
        steps: updatedSteps,
        logs: [
          ...run.logs,
          {
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: `Completed step "${currentStep.name}". Progressed to "${nextStep.name}".`,
          },
        ],
      };
    } else {
      updatedRun = {
        ...run,
        currentStepIndex: nextIdx,
        status: 'completed',
        completedAt: new Date().toISOString(),
        steps: updatedSteps,
        logs: [
          ...run.logs,
          {
            timestamp: new Date().toLocaleTimeString(),
            level: 'info',
            message: `Workflow completed successfully.`,
          },
        ],
      };
    }

    setWorkflowRuns((prev) => prev.map((r) => (r.id === runId ? updatedRun : r)));
    await writeThroughNode('workflow_run', runId, updatedRun.name, updatedRun.status, updatedRun);
  };

  const resolveWorkflowApproval = async (runId: string, approved: boolean, approverName: string) => {
    const run = workflowRuns.find((r) => r.id === runId);
    if (!run) return;
    const currentIdx = run.currentStepIndex;
    const currentStep = run.steps[currentIdx];
    if (!currentStep) return;

    const updatedSteps = [...run.steps];
    updatedSteps[currentIdx] = {
      ...currentStep,
      status: approved ? 'running' : 'failed',
      approvalGate: currentStep.approvalGate
        ? {
            ...currentStep.approvalGate,
            approved,
            approvedBy: approverName,
            decidedAt: new Date().toISOString(),
          }
        : undefined,
    };

    const updatedRun: WorkflowRun = {
      ...run,
      status: approved ? 'running' : 'failed',
      steps: updatedSteps,
      logs: [
        ...run.logs,
        {
          timestamp: new Date().toLocaleTimeString(),
          level: approved ? 'info' : 'error',
          message: `Approval Gate ${approved ? 'APPROVED' : 'REJECTED'} by ${approverName} for "${currentStep.name}".`,
        },
      ],
    };

    setWorkflowRuns((prev) => prev.map((r) => (r.id === runId ? updatedRun : r)));
    await writeThroughNode('workflow_run', runId, updatedRun.name, updatedRun.status, updatedRun, 'RESOLVE_WORKFLOW_APPROVAL');
  };

  const cancelWorkflowRun = async (runId: string) => {
    const run = workflowRuns.find((r) => r.id === runId);
    if (!run) return;
    const updatedRun: WorkflowRun = {
      ...run,
      status: 'failed',
      logs: [
        ...run.logs,
        { timestamp: new Date().toLocaleTimeString(), level: 'warn', message: 'Workflow aborted manually.' },
      ],
    };
    setWorkflowRuns((prev) => prev.map((r) => (r.id === runId ? updatedRun : r)));
    await writeThroughNode('workflow_run', runId, updatedRun.name, updatedRun.status, updatedRun, 'CANCEL_WORKFLOW');
  };

  // Approvals
  const resolveApprovalRequest = async (id: string, status: 'approved' | 'rejected', rationale?: string) => {
    const target = approvals.find((a) => a.id === id);
    if (!target) return;
    const isCredentialGate = id === 'appr_002';
    const effectiveRationale = isCredentialGate
      ? 'Not implemented. Secrets will be stored server-side only (AI Studio Secrets). Nothing is stored here.'
      : rationale;

    const updated: ApprovalRequest = {
      ...target,
      status,
      decidedAt: new Date().toISOString(),
      decidedBy: currentUser.email,
      rationale: effectiveRationale,
    };

    setApprovals((prev) => prev.map((a) => (a.id === id ? updated : a)));
    await writeThroughNode('approval', id, updated.title, updated.status, updated, 'RESOLVE_APPROVAL');
  };

  // Integrations
  const testIntegration = async (id: string) => {
    const target = integrations.find((i) => i.id === id);
    if (!target) return;
    const updated: IntegrationRecord = {
      ...target,
      status: target.status === 'unconfigured' ? 'unconfigured' : 'connected',
      lastHealthCheck: new Date().toISOString(),
    };
    setIntegrations((prev) => prev.map((i) => (i.id === id ? updated : i)));
    await writeThroughNode('integration', id, updated.name, updated.status, updated, 'TEST_INTEGRATION');
  };

  // Files
  const addFileRecord = async (fileData: Omit<FileRecord, 'id' | 'uploadedAt'>): Promise<FileRecord> => {
    const newFile: FileRecord = {
      ...fileData,
      id: `fil_${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    setFiles((prev) => [newFile, ...prev]);
    try {
      await writeThroughNode('file', newFile.id, newFile.name, 'uploaded', newFile, 'UPLOAD_FILE');
    } catch (e) {
      setFiles((prev) => prev.filter((f) => f.id !== newFile.id));
      throw e;
    }
    return newFile;
  };

  const deleteFileRecord = async (id: string) => {
    const prev = [...files];
    setFiles((p) => p.filter((f) => f.id !== id));
    try {
      await writeThroughDelete(id, 'file', 'DELETE_FILE');
    } catch (e) {
      setFiles(prev);
      throw e;
    }
  };

  // Batch Import Raw Nodes
  const importRawNodesAndEdges = async (
    importedNodes: { id: string; type: string; title: string; status: string; data: Record<string, any> }[],
    importedEdges: { src: string; rel: string; dst: string; data?: Record<string, any> }[] = []
  ): Promise<{ importedCount: number; error?: string }> => {
    setCloudStatus('syncing');
    let count = 0;
    try {
      for (const node of importedNodes) {
        await dbUpsertNode(node);
        count++;
      }
      for (const edge of importedEdges) {
        await dbUpsertEdge(edge);
      }
      if (currentUser.email) {
        await insertAuditEntry({
          actor: currentUser.email,
          action: 'BATCH_IMPORT',
          detail: { importedNodesCount: count, importedEdgesCount: importedEdges.length },
        });
      }
      await refreshData();
      return { importedCount: count };
    } catch (err: any) {
      setCloudStatus('error');
      setCloudError(err?.message || 'Import failed');
      return { importedCount: count, error: err?.message || 'Import failed' };
    }
  };

  // Full backup JSON export
  const exportDatabaseJson = () => {
    if (currentUser.email) {
      insertAuditEntry({
        actor: currentUser.email,
        action: 'EXPORT_DATABASE_JSON',
        detail: { timestamp: new Date().toISOString() },
      });
    }
    const fullState = {
      exportedAt: new Date().toISOString(),
      organization: 'MA’AT Cortex OS',
      version: '1.1.0',
      owner: currentUser.email,
      nodes: graphNodes,
      edges: storedEdges,
      collections: {
        agents,
        scopes,
        projects,
        tasks,
        goals,
        comms,
        documents,
        decisions,
        workflows,
        workflowRuns,
        files,
        integrations,
        approvals,
      },
    };
    return JSON.stringify(fullState, null, 2);
  };

  return (
    <CortexStoreContext.Provider
      value={{
        session,
        authInitializing,
        authReason,
        trustedDevice,
        setTrustedDevice,
        currentUser,
        signOut,
        cloudStatus,
        cloudError,
        lastSyncTime,
        testCloudConnection,
        activeWorkspace,
        setActiveWorkspace,
        isDarkMode,
        toggleDarkMode,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        globalSearchOpen,
        setGlobalSearchOpen,
        globalCaptureOpen,
        setGlobalCaptureOpen,
        customLogoUrl,
        setCustomLogoUrl,
        agents,
        scopes,
        projects,
        tasks,
        goals,
        comms,
        documents,
        decisions,
        workflows,
        workflowRuns,
        files,
        integrations,
        approvals,
        auditEvents,
        graphNodes,
        graphEdges,
        linkNodes,
        unlinkNodes,
        addAgent,
        updateAgent,
        archiveAgent,
        setAgentPresence,
        addScope,
        updateScope,
        addProject,
        updateProject,
        deleteProject,
        addTask,
        updateTask,
        updateTaskStatus,
        setTaskBlocker,
        deleteTask,
        addGoal,
        updateGoal,
        verifyGoalWithAtlas,
        sendCommsMessage,
        markCommsRead,
        addDocument,
        updateDocument,
        archiveDocument,
        addDecision,
        updateDecision,
        approveDecision,
        createWorkflow,
        startWorkflowRun,
        advanceWorkflowStep,
        resolveWorkflowApproval,
        cancelWorkflowRun,
        resolveApprovalRequest,
        testIntegration,
        addFileRecord,
        deleteFileRecord,
        importRawNodesAndEdges,
        refreshData,
        exportDatabaseJson,
      }}
    >
      {children}
    </CortexStoreContext.Provider>
  );
};

export const useCortex = (): CortexStoreContextType => {
  const ctx = useContext(CortexStoreContext);
  if (!ctx) {
    throw new Error('useCortex must be used within CortexStoreProvider');
  }
  return ctx;
};
