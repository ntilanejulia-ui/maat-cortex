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

  const handleExportMarkdown = (doc: KnowledgeDocument) => {
    const header = `---
title: ${doc.title}
code: ${doc.displayCode}
category: ${doc.category}
version: ${doc.version}
source: ${doc.source}
author: ${doc.ownerId}
updatedAt: ${doc.updatedAt}
tags: [${doc.tags.join(', ')}]
---

`;
    const fullContent = header + doc.content;
    const blob = new Blob([fullContent], { type: 'text/markdown;charset=utf-8;' });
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Institutional Memory</span>
            <span aria-hidden="true">·</span>
            <span>Cortex Brain Vault</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Sources of Truth & Protocols</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-primary" />
            Cortex Brain & Knowledge Vault
          </h1>
        </div>

        <button
          onClick={handleStartCreate}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-lg transition-colors min-h-[38px]"
        >
          <Plus className="w-4 h-4" />
          <span>New Brain Document</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Categories Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                selectedCategory === cat.id
                  ? 'bg-primary/15 text-primary font-semibold border border-primary/30'
                  : 'text-text-muted hover:text-text hover:bg-surface-2 border border-transparent'
              }`}
            >
              <span>{cat.label}</span>
              <span className="text-[10px] font-mono text-text-muted/80">
                ({cat.count})
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, tags, SOT codes..."
            className="w-full bg-surface-2 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-text placeholder-text-muted focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Main Split Layout: Document List on Left, Active Document Reader/Editor on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[550px]">
        {/* Document List (4 cols) */}
        <div className="lg:col-span-4 space-y-2">
          {filteredDocs.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-surface border border-border text-xs text-text-muted space-y-3">
              <FileText className="w-8 h-8 text-text-muted mx-auto" />
              <p>No knowledge documents cataloged. Establish your first Source of Truth or protocol.</p>
              <button
                onClick={handleStartCreate}
                className="px-3 py-1.5 text-xs font-medium text-primary-fg bg-primary hover:bg-primary/90 rounded-md"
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
                      ? 'bg-surface text-text border-primary/40 shadow-sm'
                      : 'bg-surface/60 text-text-muted border-border hover:bg-surface'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-text-muted mb-1">
                    <div className="flex items-center gap-1.5">
                      {doc.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                          SAMPLE
                        </span>
                      )}
                      <span className="font-mono text-primary font-medium">
                        {doc.displayCode}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-surface-2 text-text-muted">
                      {doc.category}
                    </span>
                  </div>

                  <h3 className="text-xs font-semibold text-text leading-snug">
                    {doc.title}
                  </h3>

                  <p className="text-[11px] text-text-muted mt-1 line-clamp-2">
                    {doc.summary}
                  </p>

                  <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
                    {doc.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-surface-2 text-text-muted"
                      >
                        #{tag}
                      </span>
                    ))}
                    <span className="text-[9px] font-mono text-text-muted/80 ml-auto">
                      v{doc.version}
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
            <div className="p-6 rounded-xl bg-surface border border-border space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-primary" />
                  {isEditingDoc ? `Edit Document Revision: ${activeDoc?.displayCode}` : 'Ingest New Brain Document'}
                </h2>
                <button
                  onClick={() => {
                    setIsCreatingDoc(false);
                    setIsEditingDoc(false);
                  }}
                  className="text-text-muted hover:text-text"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveDocument} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    DOCUMENT TITLE
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. SOT: Autonomous Goal Decomposition & Atlas Verification Mandate"
                    className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-text-muted mb-1">
                      CATEGORY
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value as KnowledgeCategory)}
                      className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text"
                    >
                      <option value="SOT">Source of Truth (SOT)</option>
                      <option value="Protocol">Protocol</option>
                      <option value="Handover">Handover</option>
                      <option value="Prompt">Node Prompt</option>
                      <option value="Brief">Brief</option>
                      <option value="Research">Research</option>
                      <option value="LessonsLearned">Lessons Learned</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-text-muted mb-1">
                      AUTHORITATIVE SOURCE
                    </label>
                    <input
                      type="text"
                      value={formSource}
                      onChange={(e) => setFormSource(e.target.value)}
                      placeholder="e.g. Desmond Executive Directive"
                      className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    EXECUTIVE SUMMARY (1-2 sentences)
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={formSummary}
                    onChange={(e) => setFormSummary(e.target.value)}
                    placeholder="Concise overview of what this document specifies..."
                    className="w-full bg-surface-2 border border-border rounded-lg p-2 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono text-text-muted mb-1">
                      TAGS (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formTags}
                      onChange={(e) => setFormTags(e.target.value)}
                      placeholder="Governance, MCP, Protocol"
                      className="w-full bg-surface-2 border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono text-text-muted mb-1">
                      LINK PROJECT
                    </label>
                    <select
                      value={formLinkedProject}
                      onChange={(e) => setFormLinkedProject(e.target.value)}
                      className="w-full bg-surface-2 border border-border rounded-lg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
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
                    <label className="block text-[11px] font-mono text-text-muted mb-1">
                      LINK AGENT
                    </label>
                    <select
                      value={formLinkedAgent}
                      onChange={(e) => setFormLinkedAgent(e.target.value)}
                      className="w-full bg-surface-2 border border-border rounded-lg px-2.5 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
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
                  <label className="block text-[11px] font-mono text-text-muted mb-1">
                    DOCUMENT BODY (Markdown supported)
                  </label>
                  <textarea
                    rows={12}
                    required
                    value={formContent}
                    onChange={(e) => setFormContent(e.target.value)}
                    placeholder="# Heading&#10;&#10;Specify authoritative doctrine, instructions, findings..."
                    className="w-full bg-surface-2 border border-border rounded-lg p-3 text-xs text-text font-mono focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingDoc(false);
                      setIsEditingDoc(false);
                    }}
                    className="px-3 py-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-2"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-primary-fg bg-primary hover:bg-primary/90 font-medium transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isEditingDoc ? 'Save Revision' : 'Ingest to Brain'}</span>
                  </button>
                </div>
              </form>
            </div>
          ) : activeDoc ? (
            /* Document Reader View */
            <div className="p-6 rounded-xl bg-surface border border-border space-y-6">
              {/* Document Header */}
              <div className="pb-4 border-b border-border">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-1.5 flex-wrap">
                      {activeDoc.isSeed && (
                        <span className="text-[9px] font-mono font-semibold uppercase px-1.5 py-0.2 rounded bg-warning/20 text-warning border border-warning/30">
                          SAMPLE
                        </span>
                      )}
                      <span className="font-mono text-primary font-bold">{activeDoc.displayCode}</span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-surface-2 text-text-muted">
                        {activeDoc.category}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-success/10 text-success border border-success/20">
                        {activeDoc.status}
                      </span>
                      <span className="text-[10px] font-mono text-text-muted">
                        v{activeDoc.version}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-text">
                      {activeDoc.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleStartEdit(activeDoc)}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-text bg-surface-2 hover:bg-surface border border-border rounded-lg transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-primary" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleExportMarkdown(activeDoc)}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-text bg-surface-2 hover:bg-surface border border-border rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-primary" />
                      <span>Export MD</span>
                    </button>
                    <button
                      onClick={() => archiveDocument(activeDoc.id)}
                      className="p-1 text-text-muted hover:text-danger rounded"
                      title="Archive document"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-text-muted mt-2 leading-relaxed">
                  {activeDoc.summary}
                </p>

                {/* Metadata details strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 mt-3 border-t border-border text-[11px] font-mono text-text-muted">
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">SOURCE</span>
                    <span className="text-text truncate">{activeDoc.source}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">OWNER / CURATOR</span>
                    <span className="text-text">{activeDoc.ownerId === 'usr_desmond_01' ? 'Desmond' : 'Nexus Prime'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">UPDATED</span>
                    <span>{new Date(activeDoc.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">TAGS</span>
                    <span className="text-primary truncate">{activeDoc.tags.join(', ')}</span>
                  </div>
                </div>
              </div>

              {/* Document Markdown Body */}
              <div className="p-5 rounded-lg bg-surface-2/60 border border-border text-xs leading-relaxed text-text font-sans whitespace-pre-wrap">
                {activeDoc.content}
              </div>

              {/* Relational Links */}
              {(activeDoc.linkedProjectIds.length > 0 || activeDoc.linkedAgentIds.length > 0 || activeDoc.linkedGoalIds.length > 0) && (
                <div className="p-3.5 rounded-lg bg-surface-2 border border-border text-xs flex items-center gap-3 text-text-muted">
                  <span className="font-mono text-[10px] text-primary flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5" /> RELATIONAL LINKS:
                  </span>
                  {activeDoc.linkedProjectIds.map((pId) => (
                    <span key={pId} className="font-mono text-[11px]">
                      Project: {projects.find((p) => p.id === pId)?.key || pId}
                    </span>
                  ))}
                  {activeDoc.linkedAgentIds.map((aId) => (
                    <span key={aId} className="font-mono text-[11px]">
                      Agent: {agents.find((a) => a.id === aId)?.name || aId}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl bg-surface border border-border text-xs text-text-muted">
              Select a document to read, or create a new Source of Truth.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
