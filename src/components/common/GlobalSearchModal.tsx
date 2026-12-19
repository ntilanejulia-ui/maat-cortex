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
  HardDrive,
  Info,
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

    // Search Tasks (titles and body/description/evidence)
    if (selectedCategory === 'all' || selectedCategory === 'task') {
      tasks.forEach((t) => {
        if (
          t.title.toLowerCase().includes(q) ||
          t.displayId.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.blockerNote && t.blockerNote.toLowerCase().includes(q)) ||
          (t.evidence && t.evidence.toLowerCase().includes(q))
        ) {
          results.push({
            id: t.id,
            title: `${t.displayId}: ${t.title}`,
            subtitle: `Status: ${t.status} · Priority: ${t.priority} · ${t.description.slice(0, 80)}`,
            category: 'task',
            targetWorkspace: 'tasks',
            icon: CheckSquare,
            badgeText: 'Task',
          });
        }
      });
    }

    // Search Brain (titles and markdown body content)
    if (selectedCategory === 'all' || selectedCategory === 'brain') {
      documents.forEach((d) => {
        if (
          (d.title ?? '').toLowerCase().includes(q) ||
          (d.displayCode ?? '').toLowerCase().includes(q) ||
          (d.summary ?? '').toLowerCase().includes(q) ||
          (d.content ?? '').toLowerCase().includes(q) ||
          (d.tags ?? []).some((tag) => tag.toLowerCase().includes(q))
        ) {
          results.push({
            id: d.id,
            title: `${d.displayCode}: ${d.title}`,
            subtitle: `Category: ${d.category} · Status: ${d.status} · ${(d.summary ?? '').slice(0, 80)}`,
            category: 'brain',
            targetWorkspace: 'cortex_brain',
            icon: BrainCircuit,
            badgeText: 'Brain Doc',
          });
        }
      });
    }

    // Search Agents (names, handles, roles, missions, operating instructions)
    if (selectedCategory === 'all' || selectedCategory === 'agent') {
      agents.forEach((a) => {
        if (
          a.name.toLowerCase().includes(q) ||
          a.handle.toLowerCase().includes(q) ||
          a.role.toLowerCase().includes(q) ||
          (a.mission && a.mission.toLowerCase().includes(q)) ||
          (a.operatingInstructions && a.operatingInstructions.toLowerCase().includes(q)) ||
          a.capabilities.some((c) => c.toLowerCase().includes(q))
        ) {
          results.push({
            id: a.id,
            title: `${a.name} (${a.handle})`,
            subtitle: `${a.role} · ${a.provider} · ${a.capabilities.join(', ')}`,
            category: 'agent',
            targetWorkspace: 'agent_directory',
            icon: Bot,
            badgeText: 'Agent',
          });
        }
      });
    }

    // Search Projects (title, summary, tags)
    if (selectedCategory === 'all' || selectedCategory === 'project') {
      projects.forEach((p) => {
        if (
          (p.title ?? '').toLowerCase().includes(q) ||
          (p.key ?? '').toLowerCase().includes(q) ||
          (p.summary ?? '').toLowerCase().includes(q) ||
          (p.tags ?? []).some((t) => t.toLowerCase().includes(q))
        ) {
          results.push({
            id: p.id,
            title: `[${p.key}] ${p.title}`,
            subtitle: `Status: ${p.status} · ${p.progressPct}% complete · ${(p.summary ?? '').slice(0, 80)}`,
            category: 'project',
            targetWorkspace: 'projects',
            icon: FolderGit2,
            badgeText: 'Project',
          });
        }
      });
    }

    // Search Goals (objective, definition of done, verification notes)
    if (selectedCategory === 'all' || selectedCategory === 'goal') {
      goals.forEach((g) => {
        if (
          g.objective.toLowerCase().includes(q) ||
          g.displayId.toLowerCase().includes(q) ||
          g.definitionOfDone.toLowerCase().includes(q) ||
          (g.verificationNotes && g.verificationNotes.toLowerCase().includes(q))
        ) {
          results.push({
            id: g.id,
            title: `${g.displayId}: ${g.objective}`,
            subtitle: `Status: ${g.status} · Atlas: ${g.verificationStatus.toUpperCase()} · ${g.progressPct}%`,
            category: 'goal',
            targetWorkspace: 'goals',
            icon: Target,
            badgeText: 'Goal',
          });
        }
      });
    }

    // Search Decisions (title, context, rationale, options)
    if (selectedCategory === 'all' || selectedCategory === 'decision') {
      decisions.forEach((dec) => {
        if (
          dec.title.toLowerCase().includes(q) ||
          dec.displayId.toLowerCase().includes(q) ||
          dec.context.toLowerCase().includes(q) ||
          dec.rationale.toLowerCase().includes(q) ||
          dec.optionsConsidered.some((o) => o.toLowerCase().includes(q))
        ) {
          results.push({
            id: dec.id,
            title: `${dec.displayId}: ${dec.title}`,
            subtitle: `Authority: ${dec.authorityRequired} · Status: ${dec.status} · ${dec.context.slice(0, 80)}`,
            category: 'decision',
            targetWorkspace: 'decisions',
            icon: Scale,
            badgeText: 'Decision',
          });
        }
      });
    }

    // Search Files (name, note, type)
    if (selectedCategory === 'all' || selectedCategory === 'file') {
      files.forEach((f) => {
        if (
          f.name.toLowerCase().includes(q) ||
          (f.note && f.note.toLowerCase().includes(q)) ||
          (f.docType && f.docType.toLowerCase().includes(q))
        ) {
          results.push({
            id: f.id,
            title: f.name,
            subtitle: `Category: ${f.category} · ${(f.sizeBytes / 1024).toFixed(0)} KB · ${f.note || f.mimeType}`,
            category: 'file',
            targetWorkspace: 'cortex_brain',
            icon: HardDrive,
            badgeText: 'File',
          });
        }
      });
    }

    return results.slice(0, 30);
  }, [query, selectedCategory, tasks, documents, agents, projects, goals, decisions, files]);

  if (!globalSearchOpen) return null;

  const navigateToResult = (targetWorkspace: WorkspaceId) => {
    setActiveWorkspace(targetWorkspace);
    setGlobalSearchOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 md:pt-24 px-4 bg-black/75 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-surface border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="w-5 h-5 text-primary shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, summaries, tags, and body text across loaded nodes..."
            className="flex-1 bg-transparent text-text placeholder-text-muted text-sm focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-text-muted hover:text-text p-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setGlobalSearchOpen(false)}
            className="text-xs text-text-muted hover:text-text px-2 py-1 bg-surface-2 rounded border border-border"
          >
            ESC
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1 px-4 py-2 bg-surface-2/60 border-b border-border overflow-x-auto text-xs">
          {[
            { id: 'all', label: 'All Records' },
            { id: 'task', label: 'Tasks' },
            { id: 'brain', label: 'Brain Vault' },
            { id: 'file', label: 'Files & Notes' },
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
                  ? 'bg-primary/15 text-primary font-medium border border-primary/30'
                  : 'text-text-muted hover:text-text hover:bg-surface-2'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {query.trim() === '' ? (
            <div className="py-12 text-center text-xs text-text-muted space-y-1">
              <p>Type keywords, document codes, task IDs, or text phrases.</p>
              <p className="text-[11px] text-text-muted/70">
                Searches all titles and full markdown / description body text.
              </p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="py-12 text-center text-xs text-text-muted">
              No loaded records matching "{query}".
            </div>
          ) : (
            searchResults.map((res) => {
              const Icon = res.icon;
              return (
                <button
                  key={`${res.category}_${res.id}`}
                  onClick={() => navigateToResult(res.targetWorkspace)}
                  className="w-full flex items-center justify-between p-2.5 rounded-lg text-left hover:bg-surface-2 transition-colors group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-md bg-surface-2 text-primary group-hover:bg-primary/20 transition-colors shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-text group-hover:text-primary truncate">
                          {res.title}
                        </span>
                        <span className="text-[10px] text-text-muted font-mono">
                          {res.badgeText}
                        </span>
                      </div>
                      <p className="text-[11px] text-text-muted truncate">
                        {res.subtitle}
                      </p>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 ml-3" />
                </button>
              );
            })
          )}
        </div>

        {/* Footer info: noting limitation that search searches loaded in-memory graph */}
        <div className="px-4 py-2 bg-surface-2/80 border-t border-border text-[11px] text-text-muted flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-1.5 text-text-muted">
            <Info className="w-3.5 h-3.5 text-primary shrink-0" />
            <span>Searches loaded in-memory graph (titles + full body text).</span>
          </div>
          <span className="font-mono text-[10px] text-primary/80">MA’AT GRAPH SEARCH</span>
        </div>
      </div>
    </div>
  );
};
