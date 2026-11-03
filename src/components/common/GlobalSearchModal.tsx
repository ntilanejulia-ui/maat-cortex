import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useCortex } from '../../context/CortexStore';
import { WorkspaceId } from '../../types';
import {
  Search,
  X,
  Bot,
  BrainCircuit,
  CheckSquare,
  FolderGit2,
  Target,
  Scale,
  FileText,
  ArrowRight,
} from 'lucide-react';

export const GlobalSearchModal: React.FC = () => {
  const {
    globalSearchOpen,
    setGlobalSearchOpen,
    setActiveWorkspace,
    tasks,
    documents,
    agents,
    projects,
    goals,
    decisions,
    files,
  } = useCortex();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus on open
  useEffect(() => {
    if (globalSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [globalSearchOpen]);

  // Global key listener (Cmd/Ctrl + K and Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen(!globalSearchOpen);
      }
      if (e.key === 'Escape' && globalSearchOpen) {
        setGlobalSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [globalSearchOpen, setGlobalSearchOpen]);

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();

    interface ResultItem {
      id: string;
      title: string;
      subtitle: string;
      category: 'task' | 'brain' | 'agent' | 'project' | 'goal' | 'decision' | 'file';
      targetWorkspace: WorkspaceId;
      icon: React.ElementType;
      badgeText: string;
    }

    const results: ResultItem[] = [];

    // Search Tasks
    if (selectedCategory === 'all' || selectedCategory === 'task') {
      tasks.forEach((t) => {
        if (
          t.title.toLowerCase().includes(q) ||
          t.displayId.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
        ) {
          results.push({
            id: t.id,
            title: `${t.displayId}: ${t.title}`,
            subtitle: `Status: ${t.status} · Priority: ${t.priority}`,
            category: 'task',
            targetWorkspace: 'tasks',
            icon: CheckSquare,
            badgeText: 'Task',
          });
        }
      });
    }

    // Search Brain
    if (selectedCategory === 'all' || selectedCategory === 'brain') {
      documents.forEach((d) => {
        if (
          d.title.toLowerCase().includes(q) ||
          d.displayCode.toLowerCase().includes(q) ||
          d.content.toLowerCase().includes(q) ||
          d.tags.some((tag) => tag.toLowerCase().includes(q))
        ) {
          results.push({
            id: d.id,
            title: `${d.displayCode}: ${d.title}`,
            subtitle: `Category: ${d.category} · v${d.version}`,
            category: 'brain',
            targetWorkspace: 'cortex_brain',
            icon: BrainCircuit,
            badgeText: 'Brain Doc',
          });
        }
      });
    }

    // Search Agents
    if (selectedCategory === 'all' || selectedCategory === 'agent') {
      agents.forEach((a) => {
        if (
          a.name.toLowerCase().includes(q) ||
          a.handle.toLowerCase().includes(q) ||
          a.role.toLowerCase().includes(q) ||
          a.capabilities.some((c) => c.toLowerCase().includes(q))
        ) {
          results.push({
            id: a.id,
            title: `${a.name} (${a.handle})`,
            subtitle: `${a.role} · ${a.provider}`,
            category: 'agent',
            targetWorkspace: 'agent_directory',
            icon: Bot,
            badgeText: 'Agent',
          });
        }
      });
    }

    // Search Projects
    if (selectedCategory === 'all' || selectedCategory === 'project') {
      projects.forEach((p) => {
        if (
          p.title.toLowerCase().includes(q) ||
          p.key.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q)
        ) {
          results.push({
            id: p.id,
            title: `[${p.key}] ${p.title}`,
            subtitle: `Status: ${p.status} · ${p.progressPct}% complete`,
            category: 'project',
            targetWorkspace: 'projects',
            icon: FolderGit2,
            badgeText: 'Project',
          });
        }
      });
    }

    // Search Goals
    if (selectedCategory === 'all' || selectedCategory === 'goal') {
      goals.forEach((g) => {
        if (
          g.objective.toLowerCase().includes(q) ||
          g.displayId.toLowerCase().includes(q) ||
          g.definitionOfDone.toLowerCase().includes(q)
        ) {
          results.push({
            id: g.id,
            title: `${g.displayId}: ${g.objective}`,
            subtitle: `Atlas: ${g.verificationStatus.toUpperCase()} · ${g.progressPct}%`,
            category: 'goal',
            targetWorkspace: 'goals',
            icon: Target,
            badgeText: 'Goal',
          });
        }
      });
    }

    // Search Decisions
    if (selectedCategory === 'all' || selectedCategory === 'decision') {
      decisions.forEach((dec) => {
        if (
          dec.title.toLowerCase().includes(q) ||
          dec.displayId.toLowerCase().includes(q) ||
          dec.context.toLowerCase().includes(q)
        ) {
          results.push({
            id: dec.id,
            title: `${dec.displayId}: ${dec.title}`,
            subtitle: `Authority: ${dec.authorityRequired} · Status: ${dec.status}`,
            category: 'decision',
            targetWorkspace: 'decisions',
            icon: Scale,
            badgeText: 'Decision',
          });
        }
      });
    }

    // Search Files
    if (selectedCategory === 'all' || selectedCategory === 'file') {
      files.forEach((f) => {
        if (f.name.toLowerCase().includes(q)) {
          results.push({
            id: f.id,
            title: f.name,
            subtitle: `Category: ${f.category} · ${(f.sizeBytes / 1024).toFixed(0)} KB`,
            category: 'file',
            targetWorkspace: 'files',
            icon: FileText,
            badgeText: 'File',
          });
        }
      });
    }

    return results.slice(0, 20);
  }, [query, selectedCategory, tasks, documents, agents, projects, goals, decisions, files]);

  if (!globalSearchOpen) return null;

  const navigateToResult = (targetWorkspace: WorkspaceId) => {
    setActiveWorkspace(targetWorkspace);
    setGlobalSearchOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 px-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
          <Search className="w-5 h-5 text-amber-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search across MA’AT Cortex OS (tasks, brain documents, agents, decisions)..."
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-slate-400 hover:text-slate-200 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setGlobalSearchOpen(false)}
            className="text-xs text-slate-400 hover:text-slate-200 px-2 py-1 bg-slate-800 rounded border border-slate-700"
          >
            ESC
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 px-4 py-2 bg-slate-950/60 border-b border-slate-800 overflow-x-auto text-xs">
          {[
            { id: 'all', label: 'All Records' },
            { id: 'task', label: 'Tasks' },
            { id: 'brain', label: 'Brain Vault' },
            { id: 'agent', label: 'Agents' },
            { id: 'project', label: 'Projects' },
            { id: 'goal', label: 'Goals' },
            { id: 'decision', label: 'Decisions' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1 rounded-md whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-amber-500/20 text-amber-300 font-medium border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {query.trim() === '' ? (
            <div className="py-12 text-center text-xs text-slate-500">
              Type keywords, document codes, task IDs, or agent names to search the organizational graph.
            </div>
          ) : searchResults.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400">
              No organizational records matching "{query}".
            </div>
          ) : (
            searchResults.map((res) => {
              const Icon = res.icon;
              return (
                <button
                  key={`${res.category}_${res.id}`}
                  onClick={() => navigateToResult(res.targetWorkspace)}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-slate-800/80 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-md bg-slate-800 text-amber-400 group-hover:bg-amber-500/20 transition-colors shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-200 group-hover:text-amber-300 truncate">
                          {res.title}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {res.badgeText}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">
                        {res.subtitle}
                      </p>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-3" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="px-4 py-2 bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Instant jump to workspace</span>
          <span className="font-mono text-[10px] text-amber-400/80">MA’AT CORTEX BRAIN INDEX</span>
        </div>
      </div>
    </div>
  );
};
