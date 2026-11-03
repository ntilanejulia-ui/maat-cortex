import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import { KnowledgeCategory, KnowledgeDocument } from '../types';
import {
  BrainCircuit,
  Search,
  Plus,
  FileText,
  Tag,
  Clock,
  Sparkles,
  Edit3,
  Archive,
  Download,
  X,
  Check,
  Link2,
} from 'lucide-react';

export const CortexBrainWorkspace: React.FC = () => {
  const {
    currentUser,
    documents,
    projects,
    agents,
    addDocument,
    updateDocument,
    archiveDocument,
  } = useCortex();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDocId, setActiveDocId] = useState<string | null>(documents[0]?.id || null);
  const [isCreatingDoc, setIsCreatingDoc] = useState(false);
  const [isEditingDoc, setIsEditingDoc] = useState(false);

  // Form State
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<KnowledgeCategory>('SOT');
  const [formSummary, setFormSummary] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formSource, setFormSource] = useState('Executive Directive');
  const [formLinkedProject, setFormLinkedProject] = useState('');
  const [formLinkedAgent, setFormLinkedAgent] = useState('');

  // Categories
  const categories: { id: string; label: string; count: number }[] = [
    { id: 'all', label: 'All Knowledge', count: documents.length },
    { id: 'SOT', label: 'Sources of Truth (SOT)', count: documents.filter((d) => d.category === 'SOT').length },
    { id: 'Protocol', label: 'Protocols', count: documents.filter((d) => d.category === 'Protocol').length },
    { id: 'Handover', label: 'Handovers', count: documents.filter((d) => d.category === 'Handover').length },
    { id: 'Prompt', label: 'Node Prompts', count: documents.filter((d) => d.category === 'Prompt').length },
    { id: 'Brief', label: 'Briefs & Updates', count: documents.filter((d) => d.category === 'Brief').length },
    { id: 'Research', label: 'Research', count: documents.filter((d) => d.category === 'Research').length },
    { id: 'LessonsLearned', label: 'Lessons Learned', count: documents.filter((d) => d.category === 'LessonsLearned').length },
  ];

  const filteredDocs = useMemo(() => {
    return documents.filter((doc) => {
      const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
      const matchesQuery =
        searchQuery === '' ||
        doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.displayCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        doc.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
        doc.summary.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesQuery;
    });
  }, [documents, selectedCategory, searchQuery]);

  const activeDoc = useMemo(() => {
    return documents.find((d) => d.id === activeDocId) || filteredDocs[0] || null;
  }, [documents, activeDocId, filteredDocs]);

  const handleStartCreate = () => {
    setFormTitle('');
    setFormCategory('SOT');
    setFormSummary('');
    setFormContent('');
    setFormTags('Doctrine, Governance');
    setFormSource('Desmond Directive');
    setFormLinkedProject(projects[0]?.id || '');
    setFormLinkedAgent(agents[0]?.id || '');
    setIsCreatingDoc(true);
    setIsEditingDoc(false);
  };

  const handleStartEdit = (doc: KnowledgeDocument) => {
    setFormTitle(doc.title);
    setFormCategory(doc.category);
    setFormSummary(doc.summary);
    setFormContent(doc.content);
    setFormTags(doc.tags.join(', '));
    setFormSource(doc.source);
    setFormLinkedProject(doc.linkedProjectIds[0] || '');
    setFormLinkedAgent(doc.linkedAgentIds[0] || '');
    setIsEditingDoc(true);
    setIsCreatingDoc(false);
  };

  const handleSaveDocument = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;

    const parsedTags = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (isEditingDoc && activeDoc) {
      updateDocument(activeDoc.id, {
        title: formTitle,
        category: formCategory,
        summary: formSummary,
        content: formContent,
        tags: parsedTags,
        source: formSource,
        linkedProjectIds: formLinkedProject ? [formLinkedProject] : [],
        linkedAgentIds: formLinkedAgent ? [formLinkedAgent] : [],
      });
      setIsEditingDoc(false);
    } else {
      const created = addDocument({
        title: formTitle,
        category: formCategory,
        summary: formSummary,
        content: formContent,
        status: 'authoritative',
        ownerId: currentUser.id,
        tags: parsedTags,
        version: 1,
        source: formSource,
        linkedProjectIds: formLinkedProject ? [formLinkedProject] : [],
        linkedAgentIds: formLinkedAgent ? [formLinkedAgent] : [],
        linkedTaskIds: [],
        linkedGoalIds: [],
      });
      setActiveDocId(created.id);
      setIsCreatingDoc(false);
    }
  };

  const handleExportDoc = (doc: KnowledgeDocument) => {
    const blob = new Blob([doc.content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.displayCode}_${doc.title.replace(/\s+/g, '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Institutional Memory</span>
            <span aria-hidden="true">·</span>
            <span>Cortex Brain Vault</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Authoritative SOT & Protocols</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-amber-400" />
            Cortex Brain Knowledge Vault
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 text-xs text-slate-400 bg-slate-900 border border-slate-800 rounded-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Semantic Vector Engine: Ready</span>
          </div>
          <button
            onClick={handleStartCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors min-h-[38px]"
          >
            <Plus className="w-4 h-4" />
            <span>Author New Record</span>
          </button>
        </div>
      </div>

      {/* Category Pills & Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Category Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                selectedCategory === cat.id
                  ? 'bg-amber-500/15 text-amber-300 font-semibold border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
              }`}
            >
              <span>{cat.label}</span>
              <span className="text-[10px] font-mono text-slate-500">
                ({cat.count})
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, tags, SOT codes..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Main Split Layout: Document List on Left, Active Document Reader/Editor on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[550px]">
        {/* Document List (4 cols) */}
        <div className="lg:col-span-4 space-y-2">
          {filteredDocs.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 space-y-3">
              <FileText className="w-8 h-8 text-slate-600 mx-auto" />
              <p>No knowledge documents found matching the filter.</p>
              <button
                onClick={handleStartCreate}
                className="px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 rounded-md"
              >
                Create First SOT
              </button>
            </div>
          ) : (
            filteredDocs.map((doc) => {
              const isSelected = activeDoc?.id === doc.id;
              return (
                <div
                  key={doc.id}
                  onClick={() => {
                    setActiveDocId(doc.id);
                    setIsCreatingDoc(false);
                    setIsEditingDoc(false);
                  }}
                  className={`p-3.5 rounded-xl text-left cursor-pointer transition-all border ${
                    isSelected
                      ? 'bg-slate-900 text-slate-100 border-amber-500/40 shadow-sm'
                      : 'bg-slate-950/60 text-slate-300 border-slate-800/80 hover:bg-slate-900/60'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <div className="flex items-center gap-1.5">
                      {doc.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          SAMPLE
                        </span>
                      )}
                      <span className="font-mono text-amber-400 font-medium">
                        {doc.displayCode}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-800/80 text-slate-300">
                      {doc.category}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-slate-100 leading-snug">
                    {doc.title}
                  </h3>

                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {doc.summary}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2.5 pt-2 border-t border-slate-800/60">
                    <span className="font-mono">v{doc.version} · {doc.status}</span>
                    <span className="truncate max-w-[120px]">
                      {doc.tags.slice(0, 2).join(', ')}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Document Reader / Editor (8 cols) */}
        <div className="lg:col-span-8">
          {isCreatingDoc || isEditingDoc ? (
            /* Document Editor Form */
            <div className="p-5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm font-semibold text-slate-100">
                    {isEditingDoc ? `Edit Document [${activeDoc?.displayCode}]` : 'Author New Cortex Knowledge Record'}
                  </h2>
                </div>
                <button
                  onClick={() => {
                    setIsCreatingDoc(false);
                    setIsEditingDoc(false);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveDocument} className="space-y-3 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      TITLE
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. Protocol: High-Risk Autonomous Dispatch"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      CATEGORY
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as KnowledgeCategory)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                    >
                      <option value="SOT">Source of Truth (SOT)</option>
                      <option value="Protocol">Protocol</option>
                      <option value="Handover">Handover</option>
                      <option value="Prompt">Node Prompt</option>
                      <option value="Brief">Brief / Update</option>
                      <option value="Research">Research</option>
                      <option value="LessonsLearned">Lessons Learned</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    SUMMARY / ABSTRACT
                  </label>
                  <input
                    type="text"
                    required
                    value={formSummary}
                    onChange={(e) => setFormSummary(e.target.value)}
                    placeholder="Short summary for search indexing and contextual retrieval..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      TAGS (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formTags}
                      onChange={(e) => setFormTags(e.target.value)}
                      placeholder="Governance, MCP, Protocol"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      LINK PROJECT
                    </label>
                    <select
                      value={formLinkedProject}
                      onChange={(e) => setFormLinkedProject(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                    >
                      <option value="">None</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.key}: {p.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-slate-400 mb-1">
                      LINK AGENT
                    </label>
                    <select
                      value={formLinkedAgent}
                      onChange={(e) => setFormLinkedAgent(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                    >
                      <option value="">None</option>
                      {agents.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    DOCUMENT BODY (Markdown supported)
                  </label>
                  <textarea
                    rows={12}
                    required
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    placeholder="# Heading&#10;&#10;Specify authoritative doctrine, instructions, findings..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingDoc(false);
                      setIsEditingDoc(false);
                    }}
                    className="px-3 py-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-slate-900 bg-amber-400 hover:bg-amber-300 font-medium transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isEditingDoc ? 'Save Revision' : 'Ingest to Brain'}</span>
                  </button>
                </div>
              </form>
            </div>
          ) : activeDoc ? (
            /* Document Reader View */
            <div className="p-6 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-5">
              {/* Document Header & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <span className="font-mono text-amber-400 font-medium">
                      {activeDoc.displayCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Category: {activeDoc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>Revision: v{activeDoc.version}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-emerald-400 uppercase font-mono text-[10px]">
                      {activeDoc.status}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-100">
                    {activeDoc.title}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {activeDoc.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleStartEdit(activeDoc)}
                    className="p-2 text-slate-400 hover:text-amber-400 hover:bg-slate-800 rounded-lg transition-colors"
                    title="Edit Document"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleExportDoc(activeDoc)}
                    className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors"
                    title="Export Markdown"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => archiveDocument(activeDoc.id)}
                    className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors"
                    title="Archive Record"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tags & Metadata Strip */}
              <div className="flex items-center gap-4 text-xs text-slate-400 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tags:</span>
                  <span className="text-slate-200">
                    {activeDoc.tags.join(' · ')}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Updated: {new Date(activeDoc.updatedAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Source: {activeDoc.source}</span>
                </div>
              </div>

              {/* Rendered Document Body */}
              <div className="p-4 rounded-lg bg-slate-950/70 border border-slate-800/80 font-mono text-xs text-slate-200 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                {activeDoc.content}
              </div>

              {/* Context Links */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                <span>Relational Cross-References: Connected to Knowledge Graph</span>
                <span className="font-mono text-[10px] text-amber-400/80">
                  HASH: #v{activeDoc.version}_{activeDoc.displayCode}
                </span>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400">
              Select a document from the vault or author a new Source of Truth.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
