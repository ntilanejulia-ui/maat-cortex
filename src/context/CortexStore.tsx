/**
 * MA’AT Cortex OS - Central Unified Store & Relational State Manager
 * Persists to localStorage, provides reactive updates across all 15 workspaces,
 * supports entity cross-linking, audit logging, and safe workflow simulation.
 */

import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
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
} from '../types';
import {
  CURRENT_USER,
  INITIAL_AGENTS,
  INITIAL_SCOPES,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_GOALS,
  INITIAL_COMMS,
  INITIAL_DOCUMENTS,
  INITIAL_DECISIONS,
  INITIAL_WORKFLOWS,
  INITIAL_WORKFLOW_RUNS,
  INITIAL_INTEGRATIONS,
  INITIAL_FILES,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_EVENTS,
  DEMO_AGENTS,
  DEMO_SCOPES,
  DEMO_PROJECTS,
  DEMO_TASKS,
  DEMO_GOALS,
  DEMO_COMMS,
  DEMO_DOCUMENTS,
  DEMO_DECISIONS,
  DEMO_WORKFLOWS,
  DEMO_WORKFLOW_RUNS,
  DEMO_FILES,
  DEMO_INTEGRATIONS,
  DEMO_APPROVALS,
} from '../data/initialData';

interface CortexStoreContextType {
  currentUser: User;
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
  isDemoDataLoaded: boolean;
  loadDemoData: () => void;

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

  // Mutators & Operations
  addAgent: (agent: Omit<Agent, 'id' | 'createdAt' | 'lastActive'>) => Agent;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  archiveAgent: (id: string) => void;

  addScope: (scope: Omit<AgentScope, 'id'>) => AgentScope;
  updateScope: (id: string, updates: Partial<AgentScope>) => void;

  addProject: (project: Omit<Project, 'id' | 'key'>) => Project;
  updateProject: (id: string, updates: Partial<Project>) => void;
  deleteProject: (id: string) => void;

  addTask: (task: Omit<Task, 'id' | 'displayId' | 'createdAt' | 'updatedAt'>) => Task;
  updateTask: (id: string, updates: Partial<Task>) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  setTaskBlocker: (id: string, category: BlockerCategory, note?: string) => void;
  deleteTask: (id: string) => void;

  addGoal: (goal: Omit<Goal, 'id' | 'displayId' | 'createdAt'>) => Goal;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  verifyGoalWithAtlas: (id: string, status: AtlasVerificationStatus, notes: string) => void;

  sendCommsMessage: (msg: Omit<CommsMessage, 'id' | 'timestamp' | 'read' | 'deliveryStatus'>) => CommsMessage;
  markCommsRead: (id: string) => void;

  addDocument: (doc: Omit<KnowledgeDocument, 'id' | 'displayCode' | 'createdAt' | 'updatedAt'>) => KnowledgeDocument;
  updateDocument: (id: string, updates: Partial<KnowledgeDocument>) => void;
  archiveDocument: (id: string) => void;

  addDecision: (decision: Omit<DecisionRecord, 'id' | 'displayId' | 'createdAt'>) => DecisionRecord;
  updateDecision: (id: string, updates: Partial<DecisionRecord>) => void;
  approveDecision: (id: string, approvedBy: string) => void;

  createWorkflow: (wf: Omit<WorkflowDefinition, 'id' | 'createdAt'>) => WorkflowDefinition;
  startWorkflowRun: (workflowId: string, isSimulation?: boolean) => WorkflowRun;
  advanceWorkflowStep: (runId: string) => void;
  resolveWorkflowApproval: (runId: string, approved: boolean, approverName: string) => void;
  cancelWorkflowRun: (runId: string) => void;

  resolveApprovalRequest: (id: string, status: 'approved' | 'rejected', rationale?: string) => void;
  testIntegration: (id: string) => void;
  addFileRecord: (file: Omit<FileRecord, 'id' | 'uploadedAt'>) => FileRecord;
  deleteFileRecord: (id: string) => void;

  // Relationship Graph
  graphNodes: GraphNode[];
  graphEdges: GraphEdge[];

  // Data management
  resetToSampleData: () => void;
  clearToEmptyState: () => void;
  exportDatabaseJson: () => string;
}

const STORAGE_KEY = 'maat_cortex_os_v3';

const CortexStoreContext = createContext<CortexStoreContextType | null>(null);

export const CortexStoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser] = useState<User>(CURRENT_USER);
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceId>('command_centre');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [globalSearchOpen, setGlobalSearchOpen] = useState<boolean>(false);
  const [customLogoUrl, setCustomLogoUrl] = useState<string | null>(null);
  const [isDemoDataLoaded, setIsDemoDataLoaded] = useState<boolean>(() => {
    return localStorage.getItem(`${STORAGE_KEY}_isDemoLoaded`) === 'true';
  });

  // Core Data
  const [agents, setAgents] = useState<Agent[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_agents`);
    return saved ? JSON.parse(saved) : INITIAL_AGENTS;
  });

  const [scopes, setScopes] = useState<AgentScope[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_scopes`);
    return saved ? JSON.parse(saved) : INITIAL_SCOPES;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_projects`);
    return saved ? JSON.parse(saved) : INITIAL_PROJECTS;
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_tasks`);
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_goals`);
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [comms, setComms] = useState<CommsMessage[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_comms`);
    return saved ? JSON.parse(saved) : INITIAL_COMMS;
  });

  const [documents, setDocuments] = useState<KnowledgeDocument[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_documents`);
    return saved ? JSON.parse(saved) : INITIAL_DOCUMENTS;
  });

  const [decisions, setDecisions] = useState<DecisionRecord[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_decisions`);
    return saved ? JSON.parse(saved) : INITIAL_DECISIONS;
  });

  const [workflows, setWorkflows] = useState<WorkflowDefinition[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_workflows`);
    return saved ? JSON.parse(saved) : INITIAL_WORKFLOWS;
  });

  const [workflowRuns, setWorkflowRuns] = useState<WorkflowRun[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_workflowRuns`);
    return saved ? JSON.parse(saved) : INITIAL_WORKFLOW_RUNS;
  });

  const [files, setFiles] = useState<FileRecord[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_files`);
    return saved ? JSON.parse(saved) : INITIAL_FILES;
  });

  const [integrations, setIntegrations] = useState<IntegrationRecord[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_integrations`);
    return saved ? JSON.parse(saved) : INITIAL_INTEGRATIONS;
  });

  const [approvals, setApprovals] = useState<ApprovalRequest[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_approvals`);
    return saved ? JSON.parse(saved) : INITIAL_APPROVALS;
  });

  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_audit`);
    return saved ? JSON.parse(saved) : INITIAL_AUDIT_EVENTS;
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_agents`, JSON.stringify(agents));
  }, [agents]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_scopes`, JSON.stringify(scopes));
  }, [scopes]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_projects`, JSON.stringify(projects));
  }, [projects]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_tasks`, JSON.stringify(tasks));
  }, [tasks]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_goals`, JSON.stringify(goals));
  }, [goals]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_comms`, JSON.stringify(comms));
  }, [comms]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_documents`, JSON.stringify(documents));
  }, [documents]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_decisions`, JSON.stringify(decisions));
  }, [decisions]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_workflows`, JSON.stringify(workflows));
  }, [workflows]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_workflowRuns`, JSON.stringify(workflowRuns));
  }, [workflowRuns]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_files`, JSON.stringify(files));
  }, [files]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_integrations`, JSON.stringify(integrations));
  }, [integrations]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_approvals`, JSON.stringify(approvals));
  }, [approvals]);
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_audit`, JSON.stringify(auditEvents));
  }, [auditEvents]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_isDemoLoaded`, isDemoDataLoaded ? 'true' : 'false');
  }, [isDemoDataLoaded]);

  // Sync dark mode class
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode((prev) => !prev);

  const logAuditEvent = (
    action: string,
    entityType: string,
    entityId: string,
    payloadSummary: string,
    severity: 'info' | 'warning' | 'security' | 'critical' = 'info'
  ) => {
    const formattedAction = action.startsWith('[SIMULATED]') ? action : `[SIMULATED] ${action}`;
    const newEvent: AuditEvent = {
      id: `aud_${Date.now()}`,
      timestamp: new Date().toISOString(),
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorType: 'human',
      action: formattedAction,
      entityType,
      entityId,
      payloadSummary,
      severity,
      isSimulated: true,
    };
    setAuditEvents((prev) => [newEvent, ...prev]);
  };

  // Agent Operations
  const addAgent = (agentData: Omit<Agent, 'id' | 'createdAt' | 'lastActive'>): Agent => {
    const newAgent: Agent = {
      ...agentData,
      id: `agt_${Date.now()}`,
      createdAt: new Date().toISOString(),
      lastActive: 'Just registered',
    };
    setAgents((prev) => [...prev, newAgent]);
    logAuditEvent('CREATE_AGENT', 'Agent', newAgent.id, `Registered node ${newAgent.name} (${newAgent.role})`);
    return newAgent;
  };

  const updateAgent = (id: string, updates: Partial<Agent>) => {
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
    logAuditEvent('UPDATE_AGENT', 'Agent', id, `Updated agent parameters for ${id}`);
  };

  const archiveAgent = (id: string) => {
    setAgents((prev) => prev.filter((a) => a.id !== id));
    logAuditEvent('ARCHIVE_AGENT', 'Agent', id, `Archived node ${id}`, 'warning');
  };

  // Scope Operations
  const addScope = (scopeData: Omit<AgentScope, 'id'>): AgentScope => {
    const newScope: AgentScope = {
      ...scopeData,
      id: `scope_${Date.now()}`,
    };
    setScopes((prev) => [...prev, newScope]);
    logAuditEvent('CREATE_SCOPE', 'AgentScope', newScope.id, `Created scope ${newScope.name}`);
    return newScope;
  };

  const updateScope = (id: string, updates: Partial<AgentScope>) => {
    setScopes((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };

  // Project Operations
  const addProject = (projectData: Omit<Project, 'id' | 'key'>): Project => {
    const key = `PRJ-${Math.floor(100 + Math.random() * 900)}`;
    const newProject: Project = {
      ...projectData,
      id: `prj_${Date.now()}`,
      key,
    };
    setProjects((prev) => [newProject, ...prev]);
    logAuditEvent('CREATE_PROJECT', 'Project', newProject.id, `Created project ${newProject.title} [${key}]`);
    return newProject;
  };

  const updateProject = (id: string, updates: Partial<Project>) => {
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    logAuditEvent('UPDATE_PROJECT', 'Project', id, `Updated project ${id}`);
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    logAuditEvent('DELETE_PROJECT', 'Project', id, `Removed project ${id}`, 'warning');
  };

  // Task Operations
  const addTask = (taskData: Omit<Task, 'id' | 'displayId' | 'createdAt' | 'updatedAt'>): Task => {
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
    logAuditEvent('CREATE_TASK', 'Task', newTask.id, `Created ${newTask.displayId}: ${newTask.title}`);
    return newTask;
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    const now = new Date().toISOString();
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates, updatedAt: now } : t)));
    logAuditEvent('UPDATE_TASK', 'Task', id, `Updated task ${id}`);
  };

  const updateTaskStatus = (id: string, status: TaskStatus) => {
    updateTask(id, { status });
  };

  const setTaskBlocker = (id: string, category: BlockerCategory, note?: string) => {
    updateTask(id, {
      status: category ? 'blocked' : 'in_progress',
      blockerCategory: category,
      blockerNote: note || '',
    });
    logAuditEvent('TASK_BLOCKER_CHANGED', 'Task', id, category ? `Task blocked: ${category}` : 'Task unblocked', category ? 'warning' : 'info');
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    logAuditEvent('DELETE_TASK', 'Task', id, `Deleted task ${id}`);
  };

  // Goal Operations
  const addGoal = (goalData: Omit<Goal, 'id' | 'displayId' | 'createdAt'>): Goal => {
    const displayId = `GOL-0${goals.length + 1}`;
    const newGoal: Goal = {
      ...goalData,
      id: `gol_${Date.now()}`,
      displayId,
      createdAt: new Date().toISOString(),
    };
    setGoals((prev) => [newGoal, ...prev]);
    logAuditEvent('CREATE_GOAL', 'Goal', newGoal.id, `Established execution mandate ${newGoal.displayId}`);
    return newGoal;
  };

  const updateGoal = (id: string, updates: Partial<Goal>) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...updates } : g)));
  };

  const verifyGoalWithAtlas = (id: string, status: AtlasVerificationStatus, notes: string) => {
    const now = new Date().toISOString();
    setGoals((prev) =>
      prev.map((g) =>
        g.id === id
          ? {
              ...g,
              verificationStatus: status,
              verificationNotes: notes,
              verifiedAt: now,
              status: status === 'verified' ? 'completed' : g.status,
            }
          : g
      )
    );
    logAuditEvent(
      'ATLAS_INDEPENDENT_VERIFICATION',
      'Goal',
      id,
      `Atlas verification verdict: ${status.toUpperCase()} - ${notes}`,
      status === 'verified' ? 'info' : 'warning'
    );
  };

  // Communications Operations
  const sendCommsMessage = (
    msgData: Omit<CommsMessage, 'id' | 'timestamp' | 'read' | 'deliveryStatus'>
  ): CommsMessage => {
    const newMsg: CommsMessage = {
      ...msgData,
      id: `comms_${Date.now()}`,
      timestamp: new Date().toISOString(),
      read: false,
      deliveryStatus: 'delivered',
    };
    setComms((prev) => [newMsg, ...prev]);
    logAuditEvent('SEND_COMMS', 'CommsMessage', newMsg.id, `[${newMsg.intent}] ${newMsg.subject} -> ${newMsg.recipientName}`);
    return newMsg;
  };

  const markCommsRead = (id: string) => {
    setComms((prev) => prev.map((m) => (m.id === id ? { ...m, ...readStateFix(m) } : m)));
  };
  const readStateFix = (_m: CommsMessage) => ({ read: true });

  // Knowledge Brain Operations
  const addDocument = (
    docData: Omit<KnowledgeDocument, 'id' | 'displayCode' | 'createdAt' | 'updatedAt'>
  ): KnowledgeDocument => {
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
    logAuditEvent('CREATE_KNOWLEDGE_DOC', 'KnowledgeDocument', newDoc.id, `Added to Brain: ${newDoc.title} [${code}]`);
    return newDoc;
  };

  const updateDocument = (id: string, updates: Partial<KnowledgeDocument>) => {
    const now = new Date().toISOString();
    setDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, ...updates, version: d.version + 1, updatedAt: now } : d))
    );
    logAuditEvent('UPDATE_KNOWLEDGE_DOC', 'KnowledgeDocument', id, `Updated knowledge record ${id}`);
  };

  const archiveDocument = (id: string) => {
    setDocuments((prev) => prev.map((d) => (d.id === id ? { ...d, status: 'archived' } : d)));
    logAuditEvent('ARCHIVE_KNOWLEDGE_DOC', 'KnowledgeDocument', id, `Archived document ${id}`);
  };

  // Decisions Operations
  const addDecision = (
    decData: Omit<DecisionRecord, 'id' | 'displayId' | 'createdAt'>
  ): DecisionRecord => {
    const displayId = `DEC-${new Date().getFullYear()}-0${decisions.length + 1}`;
    const newDecision: DecisionRecord = {
      ...decData,
      id: `dec_${Date.now()}`,
      displayId,
      createdAt: new Date().toISOString(),
    };
    setDecisions((prev) => [newDecision, ...prev]);
    logAuditEvent('RECORD_DECISION', 'DecisionRecord', newDecision.id, `Proposed decision ${newDecision.displayId}: ${newDecision.title}`);
    return newDecision;
  };

  const updateDecision = (id: string, updates: Partial<DecisionRecord>) => {
    setDecisions((prev) => prev.map((d) => (d.id === id ? { ...d, ...updates } : d)));
  };

  const approveDecision = (id: string, approvedBy: string) => {
    const now = new Date().toISOString();
    setDecisions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: 'approved', approvedBy, approvedAt: now } : d))
    );
    logAuditEvent('APPROVE_DECISION', 'DecisionRecord', id, `Decision approved by ${approvedBy}`, 'security');
  };

  // Workflow & Orchestration Engine (with safe simulation)
  const createWorkflow = (
    wfData: Omit<WorkflowDefinition, 'id' | 'createdAt'>
  ): WorkflowDefinition => {
    const newWf: WorkflowDefinition = {
      ...wfData,
      id: `wf_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setWorkflows((prev) => [...prev, newWf]);
    logAuditEvent('CREATE_WORKFLOW', 'WorkflowDefinition', newWf.id, `Created workflow definition: ${newWf.name}`);
    return newWf;
  };

  const startWorkflowRun = (workflowId: string, isSimulation = true): WorkflowRun => {
    const def = workflows.find((w) => w.id === workflowId) || workflows[0];
    const runId = `run_${Date.now()}`;
    const initialSteps = def.steps.map((st, idx) => ({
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
      name: `Run #${Math.floor(100 + Math.random() * 900)}: ${def.name}`,
      status: 'running',
      initiatedBy: currentUser.name,
      currentStepIndex: 0,
      steps: initialSteps,
      isSimulation,
      startedAt: new Date().toISOString(),
      logs: [
        {
          timestamp: new Date().toLocaleTimeString(),
          level: 'info',
          message: `Workflow started by ${currentUser.name} [Simulation: ${isSimulation ? 'YES' : 'NO'}]`,
        },
      ],
    };

    setWorkflowRuns((prev) => [newRun, ...prev]);
    logAuditEvent('START_WORKFLOW_RUN', 'WorkflowRun', newRun.id, `Initiated execution ${newRun.name}`);
    return newRun;
  };

  const advanceWorkflowStep = (runId: string) => {
    setWorkflowRuns((prev) =>
      prev.map((run) => {
        if (run.id !== runId) return run;
        const currentIdx = run.currentStepIndex;
        const currentStep = run.steps[currentIdx];
        if (!currentStep) return run;

        // If step requires approval and not approved, pause
        if (currentStep.approvalGate?.required && !currentStep.approvalGate.approved) {
          return {
            ...run,
            status: 'waiting_approval',
            logs: [
              ...run.logs,
              {
                timestamp: new Date().toLocaleTimeString(),
                level: 'approval',
                message: `Approval Gate halted step "${currentStep.name}". Awaiting Desmond commander sign-off.`,
              },
            ],
          };
        }

        // Mark current completed
        const updatedSteps = [...run.steps];
        updatedSteps[currentIdx] = {
          ...currentStep,
          status: 'completed',
          output: `Simulated output generated successfully. Evidence hash: #h${Math.floor(Math.random() * 999999)}`,
          completedAt: new Date().toISOString(),
        };

        const nextIdx = currentIdx + 1;
        const isFinished = nextIdx >= updatedSteps.length;

        if (!isFinished) {
          const nextStep = updatedSteps[nextIdx];
          const nextRequiresApproval = nextStep.approvalGate?.required;

          updatedSteps[nextIdx] = {
            ...nextStep,
            status: nextRequiresApproval ? 'waiting_approval' : 'running',
            startedAt: new Date().toISOString(),
          };

          return {
            ...run,
            currentStepIndex: nextIdx,
            status: nextRequiresApproval ? 'waiting_approval' : 'running',
            steps: updatedSteps,
            logs: [
              ...run.logs,
              {
                timestamp: new Date().toLocaleTimeString(),
                level: 'info',
                message: `Completed step "${currentStep.name}". Progressed to step "${nextStep.name}".`,
              },
            ],
          };
        } else {
          return {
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
                message: `Workflow completed successfully. Final findings compiled.`,
              },
            ],
          };
        }
      })
    );
  };

  const resolveWorkflowApproval = (runId: string, approved: boolean, approverName: string) => {
    setWorkflowRuns((prev) =>
      prev.map((run) => {
        if (run.id !== runId) return run;
        const currentIdx = run.currentStepIndex;
        const currentStep = run.steps[currentIdx];
        if (!currentStep) return run;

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

        const updatedLogs = [
          ...run.logs,
          {
            timestamp: new Date().toLocaleTimeString(),
            level: (approved ? 'info' : 'error') as 'info' | 'error',
            message: `Approval Gate ${approved ? 'APPROVED' : 'REJECTED'} by ${approverName} for step "${currentStep.name}".`,
          },
        ];

        return {
          ...run,
          status: approved ? 'running' : 'failed',
          steps: updatedSteps,
          logs: updatedLogs,
        };
      })
    );

    logAuditEvent(
      'WORKFLOW_APPROVAL_GATE',
      'WorkflowRun',
      runId,
      `Commander ${approverName} resolved gate: ${approved ? 'APPROVED' : 'REJECTED'}`,
      approved ? 'security' : 'warning'
    );
  };

  const cancelWorkflowRun = (runId: string) => {
    setWorkflowRuns((prev) =>
      prev.map((run) =>
        run.id === runId
          ? {
              ...run,
              status: 'failed',
              logs: [
                ...run.logs,
                { timestamp: new Date().toLocaleTimeString(), level: 'warn', message: 'Workflow aborted by commander.' },
              ],
            }
          : run
      )
    );
    logAuditEvent('CANCEL_WORKFLOW', 'WorkflowRun', runId, 'Halted workflow execution manually', 'warning');
  };

  // Approvals Register
  const resolveApprovalRequest = (id: string, status: 'approved' | 'rejected', rationale?: string) => {
    const now = new Date().toISOString();
    const isCredentialGate = id === 'appr_002';
    const effectiveRationale = isCredentialGate
      ? 'Not implemented. Secrets will be stored server-side only (AI Studio Secrets). Nothing is stored here.'
      : rationale;

    setApprovals((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              decidedAt: now,
              decidedBy: currentUser.name,
              rationale: effectiveRationale,
            }
          : a
      )
    );

    logAuditEvent(
      'RESOLVE_APPROVAL',
      'ApprovalRequest',
      id,
      isCredentialGate
        ? `[SIMULATED] Credential gate marked ${status.toUpperCase()} in UI. Not implemented. Secrets will be stored server-side only (AI Studio Secrets). Nothing is stored here.`
        : `Action ${status.toUpperCase()} by ${currentUser.name}. Rationale: ${rationale || 'N/A'}`,
      'security'
    );
  };

  // Integration Health Test
  const testIntegration = (id: string) => {
    const now = new Date().toISOString();
    setIntegrations((prev) =>
      prev.map((int) => {
        if (int.id !== id) return int;
        const newStatus = int.status === 'unconfigured' ? 'unconfigured' : 'connected';
        return {
          ...int,
          status: newStatus,
          lastHealthCheck: now,
        };
      })
    );
    logAuditEvent('HEALTH_CHECK_INTEGRATION', 'IntegrationRecord', id, `Executed health prober on integration ${id}`);
  };

  // Files
  const addFileRecord = (fileData: Omit<FileRecord, 'id' | 'uploadedAt'>): FileRecord => {
    const newFile: FileRecord = {
      ...fileData,
      id: `fil_${Date.now()}`,
      uploadedAt: new Date().toISOString(),
    };
    setFiles((prev) => [newFile, ...prev]);
    logAuditEvent('UPLOAD_FILE', 'FileRecord', newFile.id, `Uploaded ${newFile.name} (${newFile.category})`);
    return newFile;
  };

  const deleteFileRecord = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    logAuditEvent('DELETE_FILE', 'FileRecord', id, `Removed file record ${id}`);
  };

  // Dynamic Relationship Graph Generator
  const { graphNodes, graphEdges } = useMemo(() => {
    const nodes: GraphNode[] = [];
    const edges: GraphEdge[] = [];

    // User / Desmond node
    nodes.push({ id: currentUser.id, label: `${currentUser.name} (Owner)`, type: 'agent', status: 'online' });

    // Agents
    agents.forEach((ag) => {
      nodes.push({ id: ag.id, label: ag.name, type: 'agent', status: ag.status });
      if (ag.id === 'agt_nexus_prime') {
        edges.push({ id: `e_${currentUser.id}_${ag.id}`, source: currentUser.id, target: ag.id, predicate: 'coordinates' });
      }
      if (ag.parentAgentId) {
        edges.push({ id: `e_${ag.parentAgentId}_${ag.id}`, source: ag.parentAgentId, target: ag.id, predicate: 'coordinates' });
      }
    });

    // Scopes
    scopes.forEach((sc) => {
      nodes.push({ id: sc.id, label: sc.name, type: 'scope' });
      if (sc.leadPrimeId) {
        edges.push({ id: `e_${sc.leadPrimeId}_${sc.id}`, source: sc.leadPrimeId, target: sc.id, predicate: 'governs' });
      }
    });

    // Projects
    projects.forEach((pj) => {
      nodes.push({ id: pj.id, label: `${pj.key}: ${pj.title}`, type: 'project', status: pj.status });
      edges.push({ id: `e_${pj.ownerId}_${pj.id}`, source: pj.ownerId, target: pj.id, predicate: 'owns' });
      pj.participatingAgentIds.forEach((agId) => {
        edges.push({ id: `e_${agId}_${pj.id}`, source: agId, target: pj.id, predicate: 'implements' });
      });
    });

    // Tasks
    tasks.slice(0, 10).forEach((tk) => {
      nodes.push({ id: tk.id, label: `${tk.displayId}: ${tk.title}`, type: 'task', status: tk.status });
      if (tk.projectId) {
        edges.push({ id: `e_${tk.id}_${tk.projectId}`, source: tk.id, target: tk.projectId, predicate: 'depends_on' });
      }
      if (tk.assigneeAgentId) {
        edges.push({ id: `e_${tk.assigneeAgentId}_${tk.id}`, source: tk.assigneeAgentId, target: tk.id, predicate: 'assigned_to' });
      }
    });

    // Goals
    goals.forEach((gl) => {
      nodes.push({ id: gl.id, label: `${gl.displayId}: ${gl.objective}`, type: 'goal', status: gl.status });
      if (gl.projectId) {
        edges.push({ id: `e_${gl.id}_${gl.projectId}`, source: gl.id, target: gl.projectId, predicate: 'references' });
      }
      gl.assignedAgentIds.forEach((agId) => {
        edges.push({ id: `e_${agId}_${gl.id}`, source: agId, target: gl.id, predicate: 'implements' });
      });
    });

    // Documents
    documents.slice(0, 8).forEach((dc) => {
      nodes.push({ id: dc.id, label: `${dc.displayCode}: ${dc.title}`, type: 'document', category: dc.category });
      dc.linkedProjectIds.forEach((pId) => {
        edges.push({ id: `e_${dc.id}_${pId}`, source: dc.id, target: pId, predicate: 'references' });
      });
      dc.linkedAgentIds.forEach((aId) => {
        edges.push({ id: `e_${dc.id}_${aId}`, source: dc.id, target: aId, predicate: 'references' });
      });
    });

    // Decisions
    decisions.forEach((dec) => {
      nodes.push({ id: dec.id, label: `${dec.displayId}: ${dec.title}`, type: 'decision', status: dec.status });
      edges.push({ id: `e_${dec.id}_${dec.ownerId}`, source: dec.id, target: dec.ownerId, predicate: 'governs' });
    });

    return { graphNodes: nodes, graphEdges: edges };
  }, [currentUser, agents, scopes, projects, tasks, goals, documents, decisions]);

  // Load Sample Demo Data
  const loadDemoData = () => {
    setAgents(DEMO_AGENTS);
    setScopes(DEMO_SCOPES);
    setProjects(DEMO_PROJECTS);
    setTasks(DEMO_TASKS);
    setGoals(DEMO_GOALS);
    setComms(DEMO_COMMS);
    setDocuments(DEMO_DOCUMENTS);
    setDecisions(DEMO_DECISIONS);
    setWorkflows(DEMO_WORKFLOWS);
    setWorkflowRuns(DEMO_WORKFLOW_RUNS);
    setFiles(DEMO_FILES);
    setIntegrations(DEMO_INTEGRATIONS);
    setApprovals(DEMO_APPROVALS);
    setAuditEvents([]);
    setIsDemoDataLoaded(true);
    logAuditEvent('LOAD_DEMO_DATA', 'System', 'ALL', 'Loaded sample demo records (all records are samples)', 'warning');
  };

  const resetToSampleData = () => {
    loadDemoData();
  };

  // Clear to Clean Empty State
  const clearToEmptyState = () => {
    setAgents(INITIAL_AGENTS);
    setScopes(INITIAL_SCOPES);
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
    setIsDemoDataLoaded(false);
    logAuditEvent('CLEAR_EMPTY_STATE', 'System', 'ALL', 'Reset to empty slate with unverified agents', 'warning');
  };

  // Export as JSON
  const exportDatabaseJson = () => {
    const fullState = {
      exportedAt: new Date().toISOString(),
      organization: 'MA’AT',
      version: '1.0.0',
      desmond: currentUser,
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
    };
    return JSON.stringify(fullState, null, 2);
  };

  return (
    <CortexStoreContext.Provider
      value={{
        currentUser,
        activeWorkspace,
        setActiveWorkspace,
        isDarkMode,
        toggleDarkMode,
        mobileSidebarOpen,
        setMobileSidebarOpen,
        globalSearchOpen,
        setGlobalSearchOpen,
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
        addAgent,
        updateAgent,
        archiveAgent,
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
        graphNodes,
        graphEdges,
        isDemoDataLoaded,
        loadDemoData,
        resetToSampleData,
        clearToEmptyState,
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
