import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import { Project, ProjectPriority, ProjectStatus } from '../types';
import {
  FolderGit2,
  Plus,
  Target,
  CheckSquare,
  BrainCircuit,
  Calendar,
  CheckCircle2,
  Circle,
  X,
  ArrowLeft,
  Users,
} from 'lucide-react';

export const ProjectsWorkspace: React.FC = () => {
  const {
    currentUser,
    projects,
    tasks,
    goals,
    documents,
    agents,
    addProject,
    updateProject,
    deleteProject,
    setActiveWorkspace,
  } = useCortex();

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(projects[0]?.id || null);
  const [isCreating, setIsCreating] = useState(false);

  // New Project Form
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [priority, setPriority] = useState<ProjectPriority>('high');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [objectivesInput, setObjectivesInput] = useState('');
  const [leadAgentId, setLeadAgentId] = useState<string>('');

  const activeProject = useMemo(() => {
    return projects.find((p) => p.id === selectedProjectId) || projects[0] || null;
  }, [projects, selectedProjectId]);

  const linkedTasks = useMemo(() => {
    if (!activeProject) return [];
    return tasks.filter((t) => t.projectId === activeProject.id);
  }, [tasks, activeProject]);

  const linkedGoals = useMemo(() => {
    if (!activeProject) return [];
    return goals.filter((g) => g.projectId === activeProject.id);
  }, [goals, activeProject]);

  const linkedDocs = useMemo(() => {
    if (!activeProject) return [];
    return documents.filter((d) => (d.linkedProjectIds ?? []).includes(activeProject.id));
  }, [documents, activeProject]);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !leadAgentId) return;
    const leadAgent = agents.find((a) => a.id === leadAgentId);
    if (!leadAgent) return;

    const objectives = objectivesInput
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);

    const created = await addProject({
      title,
      summary,
      objectives,
      status: 'active',
      priority,
      ownerId: currentUser.id,
      leadPrime: leadAgent.name,
      participatingAgentIds: [leadAgent.id],
      milestones: [],
      progressPct: 0,
      startDate: new Date().toISOString().split('T')[0],
      targetDate,
      tags: [],
    });

    setSelectedProjectId(created.id);
    setIsCreating(false);
    setTitle('');
    setSummary('');
    setObjectivesInput('');
    setLeadAgentId('');
  };

  const toggleMilestone = (milestoneId: string) => {
    if (!activeProject) return;
    const updated = (activeProject.milestones ?? []).map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const completedCount = updated.filter((m) => m.completed).length;
    const progressPct = updated.length > 0 ? Math.round((completedCount / updated.length) * 100) : 0;

    updateProject(activeProject.id, {
      milestones: updated,
      progressPct,
    });
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Portfolio Management</span>
            <span aria-hidden="true">·</span>
            <span>Programs & Workstreams</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Relational Anchors</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <FolderGit2 className="w-6 h-6 text-primary" />
            Project Portfolios & Workspaces
          </h1>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors min-h-[38px]"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Main Split Layout or Empty State */}
      {projects.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center text-xs text-text-muted space-y-3">
          <p>No project portfolios found. Initialize a project portfolio to link tasks, goals, and brain documents.</p>
          <button
            onClick={() => setIsCreating(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Project Cards (4 cols) */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-text-muted px-1">
              Active Portfolios ({projects.length})
            </div>

            {projects.map((proj) => {
              const isSelected = activeProject?.id === proj.id;
              const priorityColor = {
                critical: 'text-danger',
                high: 'text-warning',
                medium: 'text-brand-blue',
                low: 'text-text-muted',
              }[proj.priority];

              return (
                <div
                  key={proj.id}
                  onClick={() => setSelectedProjectId(proj.id)}
                  className={`p-3.5 rounded-xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-surface border-primary/40 text-text shadow-sm'
                      : 'bg-surface/60 border-border hover:bg-surface text-text-muted'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-primary font-medium">
                        {proj.key}
                      </span>
                    </div>
                    <span className={`font-mono uppercase text-[10px] ${priorityColor}`}>
                      {proj.priority}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-text leading-snug">
                    {proj.title}
                  </h3>

                  <p className="text-[11px] text-text-muted mt-1 line-clamp-2">
                    {proj.summary}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[10px] text-text-muted mb-1">
                      <span>Progress</span>
                      <span className="font-mono tabular-nums">{proj.progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-surface-2 overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-300"
                        style={{ width: `${proj.progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Project Detailed Workspace (8 cols) */}
          <div className="lg:col-span-8">
            {activeProject ? (
              <div className="p-6 rounded-xl bg-surface border border-border space-y-6">
                {/* Project Head */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-text-muted mb-1">
                      <span className="font-mono text-primary font-semibold">{activeProject.key}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">Status: {activeProject.status}</span>
                      <span aria-hidden="true">·</span>
                      <span>Lead: {activeProject.leadPrime}</span>
                    </div>
                    <h2 className="text-xl font-bold text-text">
                      {activeProject.title}
                    </h2>
                    <p className="text-xs text-text-muted mt-1">
                      {activeProject.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono text-text-muted shrink-0">
                    <Calendar className="w-4 h-4 text-text-muted" />
                    <span>Target: {activeProject.targetDate}</span>
                  </div>
                </div>

                {/* Objectives */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                    Strategic Objectives
                  </h3>
                  <ul className="space-y-1.5 text-xs text-text">
                    {(activeProject.objectives ?? []).map((obj, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Milestones Checklist */}
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                    Milestones & Phased Execution
                  </h3>
                  <div className="space-y-2">
                    {(activeProject.milestones ?? []).map((m) => (
                      <div
                        key={m.id}
                        onClick={() => toggleMilestone(m.id)}
                        className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-center justify-between text-xs ${
                          m.completed
                            ? 'bg-surface-2 border-border text-text line-through opacity-75'
                            : 'bg-surface-2 border-border text-text hover:border-primary/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          {m.completed ? (
                            <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                          ) : (
                            <Circle className="w-4 h-4 text-text-muted shrink-0" />
                          )}
                          <span>{m.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-text-muted">
                          {m.dueDate}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cross-Entity Relational Context Strip */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-4 border-t border-border">
                  {/* Linked Tasks */}
                  <div className="p-3.5 rounded-lg bg-surface-2/60 border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-text">
                      <span className="flex items-center gap-1.5">
                        <CheckSquare className="w-3.5 h-3.5 text-success" /> Queue Tasks
                      </span>
                      <span className="font-mono text-[11px] text-text-muted">{linkedTasks.length}</span>
                    </div>
                    {linkedTasks.length === 0 ? (
                      <p className="text-[11px] text-text-muted">No tasks linked</p>
                    ) : (
                      linkedTasks.slice(0, 3).map((t) => (
                        <div key={t.id} className="text-[11px] text-text-muted truncate">
                          <span className="font-mono text-primary">{t.displayId}</span> {t.title}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Linked Goals */}
                  <div className="p-3.5 rounded-lg bg-surface-2/60 border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-text">
                      <span className="flex items-center gap-1.5">
                        <Target className="w-3.5 h-3.5 text-warning" /> Sustained Goals
                      </span>
                      <span className="font-mono text-[11px] text-text-muted">{linkedGoals.length}</span>
                    </div>
                    {linkedGoals.length === 0 ? (
                      <p className="text-[11px] text-text-muted">No goals linked</p>
                    ) : (
                      linkedGoals.map((g) => (
                        <div key={g.id} className="text-[11px] text-text-muted truncate">
                          <span className="font-mono text-primary">{g.displayId}</span> {g.objective}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Linked Brain Docs */}
                  <div className="p-3.5 rounded-lg bg-surface-2/60 border border-border space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold text-text">
                      <span className="flex items-center gap-1.5">
                        <BrainCircuit className="w-3.5 h-3.5 text-primary" /> SOT & Vault
                      </span>
                      <span className="font-mono text-[11px] text-text-muted">{linkedDocs.length}</span>
                    </div>
                    {linkedDocs.length === 0 ? (
                      <p className="text-[11px] text-text-muted">No docs linked</p>
                    ) : (
                      linkedDocs.map((d) => (
                        <div key={d.id} className="text-[11px] text-text-muted truncate">
                          <span className="font-mono text-primary">{d.displayCode}</span> {d.title}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center rounded-xl bg-surface border border-border text-xs text-text-muted">
                Select a project or create a new portfolio.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Project Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-surface border border-border rounded-xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-primary" />
                Initialize New Project Portfolio
              </h2>
              <button onClick={() => setIsCreating(false)} className="text-text-muted hover:text-text">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  PROJECT TITLE
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SwarmHive MCP Integration & Bridge"
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  EXECUTIVE SUMMARY
                </label>
                <textarea
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Brief summary of mandate and expected deliverables..."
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
                    onChange={(e) => setPriority(e.target.value as ProjectPriority)}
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
                    TARGET DATE
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  LEAD AGENT
                </label>
                <select
                  required
                  value={leadAgentId}
                  onChange={(e) => setLeadAgentId(e.target.value)}
                  className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text focus:outline-none focus:border-primary"
                >
                  <option value="">Select lead agent...</option>
                  {agents.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.name}{ag.handle ? ` (${ag.handle})` : ''}
                    </option>
                  ))}
                </select>
                {agents.length === 0 && (
                  <p className="text-[11px] text-warning mt-1">
                    No agents registered yet. Register an agent first to select a lead.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  OBJECTIVES (ONE PER LINE)
                </label>
                <textarea
                  rows={3}
                  value={objectivesInput}
                  onChange={(e) => setObjectivesInput(e.target.value)}
                  placeholder="Establish remote MCP service&#10;Implement tool authorization&#10;Verify with Atlas test assertions"
                  className="w-full bg-surface-2 border border-border rounded-lg p-2.5 text-xs text-text font-mono focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!leadAgentId}
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-primary-fg font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Create Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
