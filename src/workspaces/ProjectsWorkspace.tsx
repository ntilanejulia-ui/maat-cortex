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
  const [selectedAgentIds, setSelectedAgentIds] = useState<string[]>(['agt_nexus_prime']);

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
    return documents.filter((d) => d.linkedProjectIds.includes(activeProject.id));
  }, [documents, activeProject]);

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const objectives = objectivesInput
      .split('\n')
      .map((o) => o.trim())
      .filter(Boolean);

    const created = addProject({
      title,
      summary,
      objectives,
      status: 'active',
      priority,
      ownerId: currentUser.id,
      leadPrime: 'Nexus Prime',
      participatingAgentIds: selectedAgentIds,
      milestones: [
        { id: `m_${Date.now()}_1`, title: 'Project Initialization & Objective Review', dueDate: targetDate, completed: false },
      ],
      progressPct: 10,
      startDate: new Date().toISOString().split('T')[0],
      targetDate,
      tags: ['Strategic Mandate'],
    });

    setSelectedProjectId(created.id);
    setIsCreating(false);
    setTitle('');
    setSummary('');
    setObjectivesInput('');
  };

  const toggleMilestone = (milestoneId: string) => {
    if (!activeProject) return;
    const updated = activeProject.milestones.map((m) =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const completedCount = updated.filter((m) => m.completed).length;
    const progressPct = updated.length > 0 ? Math.round((completedCount / updated.length) * 100) : 0;
    updateProject(activeProject.id, { milestones: updated, progressPct });
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Portfolio Operations</span>
            <span aria-hidden="true">·</span>
            <span>Projects & Strategic Objectives</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Cross-Entity Synchronization</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <FolderGit2 className="w-6 h-6 text-amber-400" />
            Project Portfolios & Workspaces
          </h1>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors min-h-[38px]"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Main Split Layout: Project List & Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Project Cards (4 cols) */}
        <div className="lg:col-span-4 space-y-2.5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-1">
            Active Portfolios ({projects.length})
          </div>

          {projects.length === 0 ? (
            <div className="p-6 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
              No projects created yet.
            </div>
          ) : (
            projects.map((proj) => {
              const isSelected = activeProject?.id === proj.id;
              const priorityColor = {
                critical: 'text-rose-400',
                high: 'text-amber-400',
                medium: 'text-blue-400',
                low: 'text-slate-400',
              }[proj.priority];

              return (
                <div
                  key={proj.id}
                  onClick={() => setSelectedProjectId(proj.id)}
                  className={`p-3.5 rounded-xl cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-slate-900 border-amber-500/40 text-slate-100 shadow-sm'
                      : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-900/60 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1">
                    <div className="flex items-center gap-1.5">
                      {proj.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          SAMPLE
                        </span>
                      )}
                      <span className="font-mono text-amber-400 font-medium">
                        {proj.key}
                      </span>
                    </div>
                    <span className={`font-mono uppercase text-[10px] ${priorityColor}`}>
                      {proj.priority}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-slate-100 leading-snug">
                    {proj.title}
                  </h3>

                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {proj.summary}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                      <span>Progress</span>
                      <span className="font-mono tabular-nums">{proj.progressPct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-300"
                        style={{ width: `${proj.progressPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Selected Project Detailed Workspace (8 cols) */}
        <div className="lg:col-span-8">
          {activeProject ? (
            <div className="p-6 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-6">
              {/* Project Head */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-mono text-amber-400 font-semibold">{activeProject.key}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">Status: {activeProject.status}</span>
                    <span aria-hidden="true">·</span>
                    <span>Lead: {activeProject.leadPrime}</span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-100">
                    {activeProject.title}
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    {activeProject.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-slate-400 shrink-0">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span>Target: {activeProject.targetDate}</span>
                </div>
              </div>

              {/* Objectives */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Strategic Objectives
                </h3>
                <div className="space-y-1.5">
                  {activeProject.objectives.map((obj, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/60 text-xs text-slate-200 flex items-start gap-2"
                    >
                      <span className="font-mono text-amber-400 font-semibold">{i + 1}.</span>
                      <span>{obj}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Milestones Checklist */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center justify-between">
                  <span>Milestones Checklist</span>
                  <span className="font-mono text-[11px] text-amber-400">
                    {activeProject.milestones.filter((m) => m.completed).length} / {activeProject.milestones.length} Completed
                  </span>
                </h3>
                <div className="space-y-1.5">
                  {activeProject.milestones.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => toggleMilestone(m.id)}
                      className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800/60 text-xs flex items-center justify-between cursor-pointer hover:bg-slate-900/60 transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        {m.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                        <span className={m.completed ? 'line-through text-slate-500' : 'text-slate-200'}>
                          {m.title}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-slate-500">Due: {m.dueDate}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cross-Linked Relational Entities (Tasks, Goals, Docs) */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {/* Linked Tasks */}
                <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <CheckSquare className="w-3.5 h-3.5 text-emerald-400" /> Linked Tasks
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">{linkedTasks.length}</span>
                  </div>
                  {linkedTasks.length === 0 ? (
                    <p className="text-[11px] text-slate-500">No tasks linked</p>
                  ) : (
                    linkedTasks.map((t) => (
                      <div key={t.id} className="text-[11px] text-slate-300 truncate">
                        <span className="font-mono text-amber-400">{t.displayId}</span> {t.title}
                      </div>
                    ))
                  )}
                </div>

                {/* Linked Goals */}
                <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5 text-amber-400" /> Sustained Goals
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">{linkedGoals.length}</span>
                  </div>
                  {linkedGoals.length === 0 ? (
                    <p className="text-[11px] text-slate-500">No goals linked</p>
                  ) : (
                    linkedGoals.map((g) => (
                      <div key={g.id} className="text-[11px] text-slate-300 truncate">
                        <span className="font-mono text-amber-400">{g.displayId}</span> {g.objective}
                      </div>
                    ))
                  )}
                </div>

                {/* Linked Brain Docs */}
                <div className="p-3.5 rounded-lg bg-slate-950/60 border border-slate-800/60 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-300">
                    <span className="flex items-center gap-1.5">
                      <BrainCircuit className="w-3.5 h-3.5 text-cyan-400" /> SOT & Vault
                    </span>
                    <span className="font-mono text-[11px] text-slate-400">{linkedDocs.length}</span>
                  </div>
                  {linkedDocs.length === 0 ? (
                    <p className="text-[11px] text-slate-500">No docs linked</p>
                  ) : (
                    linkedDocs.map((d) => (
                      <div key={d.id} className="text-[11px] text-slate-300 truncate">
                        <span className="font-mono text-cyan-400">{d.displayCode}</span> {d.title}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
              Select a project or create a new portfolio.
            </div>
          )}
        </div>
      </div>

      {/* Create Project Modal */}
      {isCreating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <FolderGit2 className="w-4 h-4 text-amber-400" />
                Initialize New Project Portfolio
              </h2>
              <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProject} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  PROJECT TITLE
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SwarmHive MCP Integration & Bridge"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  EXECUTIVE SUMMARY
                </label>
                <textarea
                  rows={2}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Brief summary of mandate and expected deliverables..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    PRIORITY
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as ProjectPriority)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                  >
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    TARGET COMPLETION DATE
                  </label>
                  <input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  OBJECTIVES (one per line)
                </label>
                <textarea
                  rows={3}
                  value={objectivesInput}
                  onChange={(e) => setObjectivesInput(e.target.value)}
                  placeholder="Establish remote MCP service&#10;Implement tool authorization&#10;Verify with Atlas test assertions"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-medium rounded-lg"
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
