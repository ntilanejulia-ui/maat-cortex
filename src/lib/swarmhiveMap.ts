/**
 * SwarmHive Compatibility Mapper
 * Pure in-memory schema translation between Cortex nodes/collections and SwarmHive JSON shapes.
 * Cortex never writes directly to SwarmHive and makes no external network requests.
 */

export interface SwarmHiveAgent {
  agent_key: string;
  name: string;
  role: string;
  description: string;
  capabilities: string[];
  emoji?: string;
  presence: 'online' | 'offline';
  last_seen_at?: string;
}

export interface SwarmHiveMessage {
  sender_key: string;
  recipient_key: string;
  body: string;
  read_at?: string | null;
  related_goal_id?: string | null;
  related_task_id?: string | null;
  created_at: string;
}

export interface SwarmHiveTask {
  id?: string;
  creator_key: string | null;
  assignee_key: string;
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'normal' | 'low';
  status: 'queued' | 'in_progress' | 'blocked' | 'completed';
  started_at?: string | null;
  completed_at?: string | null;
  completion_notes?: string | null;
  blocker_note?: string | null;
  blocker_category?: string | null;
  evidence?: string[];
  created_at: string | null;
}

export interface SwarmHiveGoal {
  id?: string;
  agent_key: string;
  title: string;
  objective: string;
  status: 'in_progress' | 'completed';
  started_at?: string | null;
  completed_at?: string | null;
  reported_at?: string | null;
  report?: string | null;
  blockers?: string | null;
  blocker_category?: string | null;
  refs?: string[];
  evidence?: string[];
  source?: string;
}

export interface SwarmHiveVerification {
  goal_id: string;
  result: 'pass' | 'fail';
  rating: number; // threshold: 7
  notes?: string;
  evidence_refs?: string[];
  blocker_category?: string | null;
  recommendations?: string;
  verified_by: string;
  verified_at: string;
}

export interface SwarmHiveExportBundle {
  agents: SwarmHiveAgent[];
  messages: SwarmHiveMessage[];
  tasks: SwarmHiveTask[];
  goals: SwarmHiveGoal[];
  verifications: SwarmHiveVerification[];
}

export interface CortexNodeInput {
  id: string;
  type: string;
  title: string;
  status: string;
  data: Record<string, any>;
}

export interface CortexEdgeInput {
  src: string;
  rel: string;
  dst: string;
  data?: Record<string, any>;
}

/**
 * Maps Cortex nodes & edges into the SwarmHive JSON bundle shape for export.
 */
export function toSwarmHive(nodes: CortexNodeInput[]): SwarmHiveExportBundle {
  const agents: SwarmHiveAgent[] = [];
  const messages: SwarmHiveMessage[] = [];
  const tasks: SwarmHiveTask[] = [];
  const goals: SwarmHiveGoal[] = [];
  const verifications: SwarmHiveVerification[] = [];

  nodes.forEach((n) => {
    const d = n.data || {};
    if (n.type === 'agent') {
      agents.push({
        agent_key: d.handle || n.id,
        name: d.name || n.title,
        role: d.role || '',
        description: d.mission || '',
        capabilities: Array.isArray(d.capabilities) ? d.capabilities : [],
        presence: d.status === 'online' || d.status === 'working' ? 'online' : 'offline',
        last_seen_at: d.lastActive || d.presenceSetAt || undefined,
      });
    } else if (n.type === 'comms') {
      // Ensure exact SwarmHive envelope body
      const envelopeBody =
        d.body?.startsWith('TO:') ? d.body : `TO: ${d.recipientName || 'all'}\nINTENT: ${d.intent || 'INFORM'}\nSUBJECT: ${d.subject || n.title}\nMESSAGE: ${d.body || ''}`;
      messages.push({
        sender_key: d.senderName || d.senderId || 'unknown',
        recipient_key: d.recipientName || d.recipientId || 'all',
        body: envelopeBody,
        read_at: d.read ? d.timestamp : null,
        related_goal_id: d.relatedGoalId || null,
        related_task_id: d.relatedTaskId || null,
        created_at: d.timestamp || new Date().toISOString(),
      });
    } else if (n.type === 'task') {
      const priorityMap: Record<string, 'critical' | 'high' | 'normal' | 'low'> = {
        critical: 'critical',
        high: 'high',
        medium: 'normal',
        normal: 'normal',
        low: 'low',
      };
      const statusMap: Record<string, 'queued' | 'in_progress' | 'blocked' | 'completed'> = {
        queued: 'queued',
        in_progress: 'in_progress',
        blocked: 'blocked',
        completed: 'completed',
        pending: 'queued',
        backlog: 'queued',
        review: 'in_progress',
      };
      const rawTitle =
        typeof d.title === 'string' && d.title.trim()
          ? d.title
          : typeof n.title === 'string'
          ? n.title.replace(/^undefined:\s*/, '')
          : '';
      const rawPriority = typeof d.priority === 'string' ? d.priority.toLowerCase() : '';
      const rawStatus = typeof d.status === 'string' ? d.status.toLowerCase() : '';
      const createdAt = typeof d.createdAt === 'string' && d.createdAt.trim() ? d.createdAt : null;
      const creatorKey = typeof d.creatorId === 'string' && d.creatorId.trim() ? d.creatorId : null;

      tasks.push({
        id: n.id,
        creator_key: creatorKey,
        assignee_key: d.assigneeAgentId || d.assigneeUserId || 'unassigned',
        title: rawTitle,
        description: typeof d.description === 'string' ? d.description : '',
        priority: priorityMap[rawPriority] || 'normal',
        status: statusMap[rawStatus] || 'queued',
        started_at: createdAt,
        completed_at: d.status === 'completed' ? d.updatedAt || null : null,
        completion_notes: d.evidence || null,
        blocker_note: d.blockerNote || null,
        blocker_category: d.blockerCategory || null,
        evidence: d.evidence ? [d.evidence] : [],
        created_at: createdAt,
      });
    } else if (n.type === 'goal') {
      goals.push({
        id: n.id,
        agent_key: Array.isArray(d.assignedAgentIds) && d.assignedAgentIds[0] ? d.assignedAgentIds[0] : '',
        title: d.displayId || 'Goal',
        objective: d.objective || n.title,
        status: d.status === 'completed' ? 'completed' : 'in_progress',
        started_at: d.createdAt,
        completed_at: d.status === 'completed' ? d.verifiedAt || d.createdAt : null,
        reported_at: d.verifiedAt || null,
        report: d.finalReportSummary || null,
        blockers: null,
        blocker_category: null,
        refs: Array.isArray(d.checkpoints) ? d.checkpoints.map((c: any) => c.title) : [],
        evidence: [],
        source: 'cortex',
      });

      if (d.verificationStatus && d.verificationStatus !== 'unverified') {
        verifications.push({
          goal_id: n.id,
          result: d.verificationStatus === 'verified' ? 'pass' : 'fail',
          rating: d.verificationStatus === 'verified' ? 9 : 5,
          notes: d.verificationNotes || '',
          verified_by: 'Atlas',
          verified_at: d.verifiedAt || d.createdAt || new Date().toISOString(),
        });
      }
    }
  });

  return { agents, messages, tasks, goals, verifications };
}

/**
 * Parses and maps a SwarmHive JSON export into Cortex nodes and edges ready for upsert.
 */
export function fromSwarmHive(json: any): {
  nodes: CortexNodeInput[];
  edges: CortexEdgeInput[];
  summary: { agents: number; messages: number; tasks: number; goals: number; verifications: number };
} {
  const nodes: CortexNodeInput[] = [];
  const edges: CortexEdgeInput[] = [];

  const rawAgents: SwarmHiveAgent[] = Array.isArray(json?.agents) ? json.agents : [];
  const rawMessages: SwarmHiveMessage[] = Array.isArray(json?.messages) ? json.messages : [];
  const rawTasks: SwarmHiveTask[] = Array.isArray(json?.tasks) ? json.tasks : [];
  const rawGoals: SwarmHiveGoal[] = Array.isArray(json?.goals) ? json.goals : [];
  const rawVerifications: SwarmHiveVerification[] = Array.isArray(json?.verifications) ? json.verifications : [];

  // 1. Agents
  rawAgents.forEach((ag, idx) => {
    const id = ag.agent_key ? `agt_${ag.agent_key.replace(/[^a-zA-Z0-9_]/g, '_')}` : `agt_sh_${idx}`;
    const agentNode: CortexNodeInput = {
      id,
      type: 'agent',
      title: ag.name || ag.agent_key,
      status: ag.presence === 'online' ? 'online' : 'offline',
      data: {
        id,
        name: ag.name || ag.agent_key,
        handle: ag.agent_key.startsWith('@') ? ag.agent_key : `@${ag.agent_key}`,
        role: ag.role || 'SwarmHive Agent',
        mission: ag.description || '',
        provider: 'Custom',
        modelRuntime: 'SwarmHive Runtime',
        status: ag.presence === 'online' ? 'online' : 'offline',
        capabilities: Array.isArray(ag.capabilities) ? ag.capabilities : [],
        assignedScopes: [],
        permissions: ['observe', 'retrieve', 'propose'],
        connectedMCPs: [],
        operatingInstructions: ag.description || '',
        handoversCount: 0,
        health: 'healthy',
        lastActive: ag.last_seen_at || 'Imported from SwarmHive',
        createdAt: new Date().toISOString(),
      },
    };
    nodes.push(agentNode);
  });

  // 2. Tasks
  rawTasks.forEach((tk, idx) => {
    const id = tk.id || `tsk_sh_${idx}_${Date.now()}`;
    const displayId = `TSK-SH-${100 + idx}`;
    const taskNode: CortexNodeInput = {
      id,
      type: 'task',
      title: tk.title,
      status: tk.status === 'in_progress' ? 'in_progress' : tk.status === 'blocked' ? 'blocked' : tk.status === 'completed' ? 'completed' : 'queued',
      data: {
        id,
        displayId,
        title: tk.title,
        description: tk.description || '',
        status: tk.status === 'in_progress' ? 'in_progress' : tk.status === 'blocked' ? 'blocked' : tk.status === 'completed' ? 'completed' : 'queued',
        priority: tk.priority === 'critical' ? 'critical' : tk.priority === 'high' ? 'high' : tk.priority === 'low' ? 'low' : 'medium',
        type: 'agent',
        creatorId: tk.creator_key || 'commander',
        creatorType: 'human',
        assigneeAgentId: tk.assignee_key,
        blockerCategory: tk.blocker_category as any,
        blockerNote: tk.blocker_note || undefined,
        evidence: Array.isArray(tk.evidence) ? tk.evidence.join('\n') : undefined,
        approvalsRequired: false,
        createdAt: tk.created_at || new Date().toISOString(),
        updatedAt: tk.completed_at || tk.created_at || new Date().toISOString(),
      },
    };
    nodes.push(taskNode);

    if (tk.assignee_key) {
      edges.push({
        src: id,
        rel: 'assigned_to',
        dst: tk.assignee_key,
      });
    }
  });

  // 3. Goals
  rawGoals.forEach((gl, idx) => {
    const id = gl.id || `gol_sh_${idx}_${Date.now()}`;
    const displayId = `GOL-SH-${10 + idx}`;
    const matchingVerification = rawVerifications.find((v) => v.goal_id === gl.id);

    const goalNode: CortexNodeInput = {
      id,
      type: 'goal',
      title: gl.objective || gl.title,
      status: gl.status === 'completed' ? 'completed' : 'active',
      data: {
        id,
        displayId,
        objective: gl.objective || gl.title,
        definitionOfDone: gl.objective || gl.title,
        ownerId: 'owner',
        assignedAgentIds: gl.agent_key ? [gl.agent_key] : [],
        scopeId: 'imported',
        checkpoints: Array.isArray(gl.refs)
          ? gl.refs.map((r, i) => ({ id: `cp_${i}`, title: r, status: 'passed' as const }))
          : [],
        heartbeat: 'healthy',
        lastHeartbeatTime: gl.reported_at || new Date().toISOString(),
        progressPct: gl.status === 'completed' ? 100 : 50,
        finalReportSummary: gl.report || undefined,
        verificationStatus: matchingVerification
          ? matchingVerification.result === 'pass' && matchingVerification.rating >= 7
            ? 'verified'
            : 'rejected'
          : 'pending',
        verificationNotes: matchingVerification?.notes,
        verifiedAt: matchingVerification?.verified_at,
        createdAt: gl.started_at || new Date().toISOString(),
        status: gl.status === 'completed' ? 'completed' : 'active',
      },
    };
    nodes.push(goalNode);

    if (gl.agent_key) {
      edges.push({
        src: id,
        rel: 'assigned_to',
        dst: gl.agent_key,
      });
    }
  });

  // 4. Messages / COMMS
  rawMessages.forEach((msg, idx) => {
    const id = `comms_sh_${idx}_${Date.now()}`;
    let parsedIntent: 'INSTRUCT' | 'ASK' | 'CONSULT' | 'INFORM' = 'INFORM';
    let parsedSubject = 'SwarmHive Message';
    let parsedBody = msg.body || '';

    // Parse envelope if present
    const intentMatch = msg.body?.match(/INTENT:\s*([A-Z]+)/);
    if (intentMatch && ['INSTRUCT', 'ASK', 'CONSULT', 'INFORM'].includes(intentMatch[1])) {
      parsedIntent = intentMatch[1] as any;
    }
    const subjectMatch = msg.body?.match(/SUBJECT:\s*([^\n]+)/);
    if (subjectMatch) {
      parsedSubject = subjectMatch[1].trim();
    }
    const messageMatch = msg.body?.match(/MESSAGE:\s*([\s\S]+)/);
    if (messageMatch) {
      parsedBody = messageMatch[1].trim();
    }

    const commsNode: CortexNodeInput = {
      id,
      type: 'comms',
      title: parsedSubject,
      status: 'delivered',
      data: {
        id,
        senderId: msg.sender_key,
        senderName: msg.sender_key,
        senderType: 'agent',
        recipientId: msg.recipient_key,
        recipientName: msg.recipient_key,
        recipientType: 'all',
        intent: parsedIntent,
        subject: parsedSubject,
        body: msg.body, // Store full envelope
        scope: 'SwarmHive Comms',
        messageType: 'agent',
        relatedTaskId: msg.related_task_id || undefined,
        relatedGoalId: msg.related_goal_id || undefined,
        timestamp: msg.created_at || new Date().toISOString(),
        read: Boolean(msg.read_at),
        deliveryStatus: 'delivered',
      },
    };
    nodes.push(commsNode);

    if (msg.related_task_id) {
      edges.push({ src: id, rel: 'relates_to', dst: msg.related_task_id });
    }
    if (msg.related_goal_id) {
      edges.push({ src: id, rel: 'relates_to', dst: msg.related_goal_id });
    }
  });

  return {
    nodes,
    edges,
    summary: {
      agents: rawAgents.length,
      messages: rawMessages.length,
      tasks: rawTasks.length,
      goals: rawGoals.length,
      verifications: rawVerifications.length,
    },
  };
}
