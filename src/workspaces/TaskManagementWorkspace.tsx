import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import { Task, TaskPriority, TaskStatus, TaskType, BlockerCategory } from '../types';
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  Kanban,
  List,
  ShieldCheck,
  Calendar,
  X,
  Check,
  ArrowRight,
  Bot,
  UserCheck,
} from 'lucide-react';

export const TaskManagementWorkspace: React.FC = () => {
  const {
    currentUser,
    tasks,
    projects,
    agents,
    addTask,
    updateTask,
    updateTaskStatus,
    setTaskBlocker,
    deleteTask,
  } = useCortex();

  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [isCreating, setIsCreating] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // New Task Form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [type, setType] = useState<TaskType>('agent');
  const [assigneeAgentId, setAssigneeAgentId] = useState<string>(agents[0]?.id || '');
  const [assigneeUserId, setAssigneeUserId] = useState<string>('');
  const [projectId, setProjectId] = useState<string>(projects[0]?.id || '');
  const [approvalsRequired, setApprovalsRequired] = useState(false);
  const [dueDate, setDueDate] = useState('');

  // Blocker form state for selected task
  const [blockerCategory, setBlockerCategory] = useState<BlockerCategory>('technical');
  const [blockerNote, setBlockerNote] = useState('');

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        searchQuery === '' ||
        t.title.toLowerCase().includes(q) ||
        t.displayId.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q);
      const matchesPriority = priorityFilter === 'all' || t.priority === priorityFilter;
      const matchesType = typeFilter === 'all' || t.type === typeFilter;
      return matchesQuery && matchesPriority && matchesType;
    });
  }, [tasks, searchQuery, priorityFilter, typeFilter]);

  const kanbanColumns: { id: TaskStatus; label: string; count: number }[] = [
    { id: 'pending', label: 'Pending', count: filteredTasks.filter((t) => t.status === 'pending').length },
    { id: 'queued', label: 'Queued (/Q)', count: filteredTasks.filter((t) => t.status === 'queued').length },
    { id: 'in_progress', label: 'In Progress', count: filteredTasks.filter((t) => t.status === 'in_progress').length },
    { id: 'blocked', label: 'Blocked', count: filteredTasks.filter((t) => t.status === 'blocked').length },
    { id: 'review', label: 'Review / Gate', count: filteredTasks.filter((t) => t.status === 'review').length },
    { id: 'completed', label: 'Completed', count: filteredTasks.filter((t) => t.status === 'completed').length },
  ];

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addTask({
      title,
      description,
      status: 'queued',
      priority,
      type,
      creatorId: currentUser.id,
      creatorType: 'human',
      assigneeAgentId: type === 'agent' || type === 'autonomous_step' ? assigneeAgentId : undefined,
      assigneeUserId: type === 'manual' ? (assigneeUserId || currentUser.id) : undefined,
      projectId: projectId || undefined,
      blockerCategory: null,
      approvalsRequired,
      dueDate: dueDate || undefined,
    });

    setIsCreating(false);
    setTitle('');
    setDescription('');
  };

  const handleApplyBlocker = (taskId: string) => {
    setTaskBlocker(taskId, blockerCategory, blockerNote);
    setSelectedTask(null);
  };

  const handleClearBlocker = (taskId: string) => {
    setTaskBlocker(taskId, null);
    setSelectedTask(null);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Execution Platform</span>
            <span aria-hidden="true">·</span>
            <span>Task Management & Queue (/Q)</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">SwarmHive Compatible</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-primary" />
            Task Management & Queue Board (/Q)
          </h1>
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-surface-2 border border-border rounded-lg p-0.5 text-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-colors ${
                viewMode === 'kanban'
                  ? 'bg-primary/20 text-primary font-medium'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Board</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-primary/20 text-primary font-medium'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            onClick={() => setIsCreating(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors min-h-[38px]"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Priority filter */}
          <div className="flex items-center gap-1">
            <span className="text-text-muted">Priority:</span>
            {['all', 'critical', 'high', 'medium', 'low'].map((p) => (
              <button
                key={p}
                onClick={() => setPriorityFilter(p)}
                className={`px-2 py-1 rounded capitalize transition-colors ${
                  priorityFilter === p
                    ? 'bg-surface-2 text-primary font-medium border border-border'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Type filter */}
          <div className="flex items-center gap-1 pl-2 border-l border-border">
            <span className="text-text-muted">Type:</span>
            {['all', 'manual', 'agent', 'autonomous_step'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-2 py-1 rounded capitalize transition-colors ${
                  typeFilter === t
                    ? 'bg-surface-2 text-primary font-medium border border-border'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-60">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search /Q items..."
            className="w-full bg-surface-2 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-text placeholder-text-muted focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Main View: Empty State vs Kanban vs List */}
      {tasks.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center text-xs text-text-muted space-y-3">
          <p>No work items in task queue (/Q). Initialize a new task.</p>
          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Task</span>
          </button>
        </div>
      ) : viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3 overflow-x-auto pb-4">
          {kanbanColumns.map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                className="rounded-xl bg-surface/60 border border-border p-3 flex flex-col min-w-[210px]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-border text-xs">
                  <span className="font-semibold text-text">{col.label}</span>
                  <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-surface-2 text-text-muted">
                    {col.count}
                  </span>
                </div>

                {/* Task Cards */}
                <div className="space-y-2.5 flex-1">
                  {colTasks.length === 0 ? (
                    <div className="py-8 text-center text-[11px] text-text-muted">
                      Empty column
                    </div>
                  ) : (
                    colTasks.map((task) => {
                      const priorityColor = {
                        critical: 'text-danger bg-danger/10 border-danger/20',
                        high: 'text-warning bg-warning/10 border-warning/20',
                        medium: 'text-brand-blue bg-brand-blue/10 border-brand-blue/20',
                        low: 'text-text-muted bg-surface-2 border-border',
                      }[task.priority];

                      const assignee = task.assigneeAgentId
                        ? agents.find((a) => a.id === task.assigneeAgentId)?.name
                        : task.assigneeUserId
                        ? 'Desmond'
                        : 'Unassigned';

                      return (
                        <div
                          key={task.id}
                          onClick={() => setSelectedTask(task)}
                          className="p-3 rounded-lg bg-surface border border-border hover:border-primary/40 cursor-pointer transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between text-[11px]">
                            <div className="flex items-center gap-1.5">
                              {task.isSeed && (
                                <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                                  SAMPLE
                                </span>
                              )}
                              <span className="font-mono text-primary font-medium">
                                {task.displayId}
                              </span>
                            </div>
                            <span className={`text-[10px] font-mono uppercase px-1.5 py-0.2 rounded border ${priorityColor}`}>
                              {task.priority}
                            </span>
                          </div>

                          <h3 className="text-xs font-semibold text-text leading-snug">
                            {task.title}
                          </h3>

                          {task.blockerNote && (
                            <div className="p-1.5 rounded bg-danger/10 border border-danger/20 text-[10px] text-danger flex items-start gap-1">
                              <AlertTriangle className="w-3 h-3 text-danger shrink-0 mt-0.5" />
                              <span className="truncate">{task.blockerNote}</span>
                            </div>
                          )}

                          <div className="pt-2 border-t border-border flex items-center justify-between text-[10px] text-text-muted">
                            <span className="truncate flex items-center gap-1">
                              {task.type === 'agent' ? <Bot className="w-3 h-3 text-primary" /> : <UserCheck className="w-3 h-3 text-primary" />}
                              <span>{assignee}</span>
                            </span>
                            <span className="font-mono text-text-muted">{task.type}</span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="rounded-xl bg-surface border border-border overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-2 border-b border-border text-text-muted font-mono text-[11px]">
              <tr>
                <th className="py-2.5 px-4">ID</th>
                <th className="py-2.5 px-4">Title</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Priority</th>
                <th className="py-2.5 px-4">Assignee</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredTasks.map((task) => (
                <tr
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className="hover:bg-surface-2/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-primary font-semibold">
                    <div className="flex items-center gap-1.5">
                      {task.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                          SAMPLE
                        </span>
                      )}
                      <span>{task.displayId}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-text font-medium">
                    {task.title}
                    {task.blockerNote && (
                      <span className="block text-[10px] text-danger mt-0.5">
                        [Blocked: {task.blockerNote}]
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono uppercase text-[10px]">
                    <span className="px-2 py-0.5 rounded bg-surface-2 border border-border text-text-muted">
                      {task.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono uppercase text-[10px] text-text-muted">
                    {task.priority}
                  </td>
                  <td className="py-3 px-4 text-text-muted">
                    {task.assigneeAgentId ? 'Nexus Prime' : 'Desmond'}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-text-muted capitalize">
                    {task.type.replace('_', ' ')}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedTask(task);
                      }}
                      className="text-primary hover:underline text-xs"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Task Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <CheckSquare className="w-4 h-4 text-primary" />
                Create New Work Queue Task (/Q)
              </h2>
              <button onClick={() => setIsCreating(false)} className="text-text-muted hover:text-text">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  TASK TITLE
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Implement schema validation for remote tool caller"
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  DESCRIPTION & DEFINITION OF DONE
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explicit execution details, verifiable outcomes, and test criteria..."
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    PRIORITY
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    EXECUTION TYPE
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as TaskType)}
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                  >
                    <option value="agent">Agent Handover</option>
                    <option value="manual">Human Direct (Desmond)</option>
                    <option value="autonomous_step">Autonomous Step</option>
                    <option value="system">System Routine</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    ASSIGNEE AGENT
                  </label>
                  <select
                    value={assigneeAgentId}
                    onChange={(e) => setAssigneeAgentId(e.target.value)}
                    className="w-full bg-surface-2 border border-border rounded-lg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  >
                    {agents.map((ag) => (
                      <option key={ag.id} value={ag.id}>
                        {ag.name} ({ag.handle})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    LINKED PROJECT
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full bg-surface-2 border border-border rounded-lg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  >
                    <option value="">None (Independent /Q)</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.key}: {p.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="approvals"
                  checked={approvalsRequired}
                  onChange={(e) => setApprovalsRequired(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary"
                />
                <label htmlFor="approvals" className="text-text-muted">
                  Require human commander sign-off at completion gate
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-primary-fg font-medium rounded-lg"
                >
                  Queue Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Detail & Blocker Triage Drawer */}
      {selectedTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4 max-h-[85vh] overflow-y-auto text-xs">
            <div className="flex items-start justify-between pb-3 border-b border-border">
              <div>
                <div className="flex items-center gap-2">
                  {selectedTask.isSeed && (
                    <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                      SAMPLE
                    </span>
                  )}
                  <span className="font-mono text-primary font-bold">{selectedTask.displayId}</span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-surface-2 text-text-muted">
                    {selectedTask.status}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-text mt-1">{selectedTask.title}</h2>
              </div>
              <button onClick={() => setSelectedTask(null)} className="text-text-muted hover:text-text">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-[11px] font-mono text-text-muted block mb-0.5">DESCRIPTION</span>
                <p className="text-text leading-relaxed">{selectedTask.description}</p>
              </div>

              {selectedTask.evidence && (
                <div>
                  <span className="text-[11px] font-mono text-text-muted block mb-0.5">PRODUCED EVIDENCE</span>
                  <div className="p-2.5 rounded bg-surface-2 border border-border font-mono text-[11px] text-success">
                    {selectedTask.evidence}
                  </div>
                </div>
              )}

              {/* Status Transition Buttons */}
              <div>
                <span className="text-[11px] font-mono text-text-muted block mb-1">TRANSITION STATUS</span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(['pending', 'queued', 'in_progress', 'review', 'completed'] as TaskStatus[]).map((st) => (
                    <button
                      key={st}
                      onClick={() => {
                        updateTaskStatus(selectedTask.id, st);
                        setSelectedTask({ ...selectedTask, status: st });
                      }}
                      className={`px-2.5 py-1 rounded text-xs capitalize transition-colors ${
                        selectedTask.status === st
                          ? 'bg-primary text-primary-fg font-medium'
                          : 'bg-surface-2 text-text border border-border hover:bg-surface'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Blocker Triage Box */}
              <div className="p-3 rounded-lg bg-surface-2 border border-border space-y-2">
                <span className="text-[11px] font-mono text-danger font-semibold block">
                  BLOCKER MANAGEMENT
                </span>
                {selectedTask.status === 'blocked' ? (
                  <div className="space-y-2">
                    <p className="text-xs text-danger">
                      Blocked Category: <strong>{selectedTask.blockerCategory}</strong>
                      <br />
                      Reason: {selectedTask.blockerNote}
                    </p>
                    <button
                      onClick={() => handleClearBlocker(selectedTask.id)}
                      className="px-3 py-1 bg-success/20 text-success border border-success/30 rounded font-medium hover:bg-success/30"
                    >
                      Resolve & Unblock Task
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={blockerCategory || 'technical'}
                        onChange={(e) => setBlockerCategory(e.target.value as BlockerCategory)}
                        className="bg-surface border border-border rounded p-1.5 text-xs text-text"
                      >
                        <option value="dependency">Dependency</option>
                        <option value="permission">Permission Gate</option>
                        <option value="resource">Resource</option>
                        <option value="credential">Credential</option>
                        <option value="technical">Technical</option>
                      </select>
                      <input
                        type="text"
                        value={blockerNote}
                        onChange={(e) => setBlockerNote(e.target.value)}
                        placeholder="State blocker note..."
                        className="bg-surface border border-border rounded p-1.5 text-xs text-text"
                      />
                    </div>
                    <button
                      onClick={() => handleApplyBlocker(selectedTask.id)}
                      className="px-3 py-1 bg-danger/20 text-danger border border-danger/30 rounded font-medium hover:bg-danger/30"
                    >
                      Mark as Blocked
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between">
              <button
                onClick={() => {
                  deleteTask(selectedTask.id);
                  setSelectedTask(null);
                }}
                className="text-danger hover:underline"
              >
                Delete Task
              </button>
              <button
                onClick={() => setSelectedTask(null)}
                className="px-3 py-1.5 bg-surface-2 text-text rounded-lg hover:bg-surface border border-border"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
