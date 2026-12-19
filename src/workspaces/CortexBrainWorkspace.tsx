import React, { useState, useMemo, useEffect } from 'react';
import { useCortex } from '../context/CortexStore';
import { KnowledgeCategory, KnowledgeDocument, FileRecord } from '../types';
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
  FileImage,
  FolderOpen,
  ExternalLink,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  HardDrive,
} from 'lucide-react';
import { createSignedUrl } from '../lib/supabase';

type ItemTypeFilter = 'all' | 'documents' | 'files';
type ItemStatusFilter = 'all' | 'authoritative' | 'superseded' | 'unverified';

export const CortexBrainWorkspace: React.FC = () => {
  const {
    currentUser,
    documents,
    files,
    projects,
    agents,
    addDocument,
    updateDocument,
    archiveDocument,
    setGlobalCaptureOpen,
  } = useCortex();

  const [typeFilter, setTypeFilter] = useState<ItemTypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<ItemStatusFilter>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Selected item ID: can be a document ID or a file ID
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    documents[0]?.id || files[0]?.id || null
  );

  const [isCreatingDoc, setIsCreatingDoc] = useState(false);
  const [isEditingDoc, setIsEditingDoc] = useState(false);

  // File Signed URL state for active file
  const [activeFileSignedUrl, setActiveFileSignedUrl] = useState<string | null>(null);
  const [fileUrlLoading, setFileUrlLoading] = useState(false);
  const [fileUrlError, setFileUrlError] = useState<string | null>(null);

  // Form State for Documents
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState<KnowledgeCategory>('SOT');
  const [formSummary, setFormSummary] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formSource, setFormSource] = useState('Desmond Executive Directive');
  const [formLinkedProject, setFormLinkedProject] = useState('');
  const [formLinkedAgent, setFormLinkedAgent] = useState('');

  // Categories
  const categories: { id: string; label: string; count: number }[] = [
    { id: 'all', label: 'All Knowledge', count: documents.length },
    { id: 'SOT', label: 'Sources of Truth', count: documents.filter((d) => d.category === 'SOT').length },
    { id: 'Protocol', label: 'Protocols', count: documents.filter((d) => d.category === 'Protocol').length },
    { id: 'Handover', label: 'Handovers', count: documents.filter((d) => d.category === 'Handover').length },
    { id: 'Prompt', label: 'Node Prompts', count: documents.filter((d) => d.category === 'Prompt').length },
    { id: 'Brief', label: 'Briefs & Updates', count: documents.filter((d) => d.category === 'Brief').length },
    { id: 'Research', label: 'Research', count: documents.filter((d) => d.category === 'Research').length },
    { id: 'LessonsLearned', label: 'Lessons Learned', count: documents.filter((d) => d.category === 'LessonsLearned').length },
  ];

  // Combined and filtered items
  type BrainItem =
    | { kind: 'doc'; data: KnowledgeDocument; sortDate: string }
    | { kind: 'file'; data: FileRecord; sortDate: string };

  const filteredItems: BrainItem[] = useMemo(() => {
    const list: BrainItem[] = [];

    if (typeFilter === 'all' || typeFilter === 'documents') {
      documents.forEach((d) => {
        // Status filter
        if (statusFilter === 'authoritative' && d.status !== 'authoritative' && d.status !== 'current') return;
        if (statusFilter === 'superseded' && d.status !== 'superseded') return;
        if (statusFilter === 'unverified' && d.status !== 'unverified' && d.status !== 'draft') return;

        // Category filter
        if (selectedCategory !== 'all' && d.category !== selectedCategory) return;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            (d.title ?? '').toLowerCase().includes(q) ||
            (d.displayCode ?? '').toLowerCase().includes(q) ||
            (d.summary ?? '').toLowerCase().includes(q) ||
            (d.content ?? '').toLowerCase().includes(q) ||
            (d.tags ?? []).some((t) => t.toLowerCase().includes(q));
          if (!match) return;
        }

        list.push({ kind: 'doc', data: d, sortDate: d.updatedAt || d.createdAt });
      });
    }

    if (typeFilter === 'all' || typeFilter === 'files') {
      files.forEach((f) => {
        // Status filter
        if (statusFilter === 'superseded' && f.status !== 'superseded') return;
        if (statusFilter === 'authoritative' && f.status === 'superseded') return;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const match =
            f.name.toLowerCase().includes(q) ||
            (f.note && f.note.toLowerCase().includes(q)) ||
            (f.docType && f.docType.toLowerCase().includes(q));
          if (!match) return;
        }

        list.push({ kind: 'file', data: f, sortDate: f.uploadedAt });
      });
    }

    // Sort descending by date
    return list.sort((a, b) => new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime());
  }, [documents, files, typeFilter, statusFilter, selectedCategory, searchQuery]);

  // Current active item
  const activeItem = useMemo(() => {
    if (!selectedItemId && filteredItems.length > 0) {
      return filteredItems[0];
    }
    const found = filteredItems.find((item) => {
      return item.kind === 'doc' ? item.data.id === selectedItemId : item.data.id === selectedItemId;
    });
    return found || filteredItems[0] || null;
  }, [filteredItems, selectedItemId]);

  // When active item changes to a file, fetch a signed URL for it
  useEffect(() => {
    let isCancelled = false;
    if (activeItem && activeItem.kind === 'file') {
      const filePath = activeItem.data.path;
      if (filePath) {
        setFileUrlLoading(true);
        setFileUrlError(null);
        createSignedUrl(filePath, 3600)
          .then(({ signedUrl, error }) => {
            if (isCancelled) return;
            setFileUrlLoading(false);
            if (error) {
              setFileUrlError(error.message);
              setActiveFileSignedUrl(null);
            } else {
              setActiveFileSignedUrl(signedUrl);
            }
          })
          .catch((err) => {
            if (isCancelled) return;
            setFileUrlLoading(false);
            setFileUrlError(err instanceof Error ? err.message : 'Failed to generate signed URL');
          });
      } else {
        setActiveFileSignedUrl(null);
        setFileUrlLoading(false);
      }
    } else {
      setActiveFileSignedUrl(null);
      setFileUrlLoading(false);
      setFileUrlError(null);
    }

    return () => {
      isCancelled = true;
    };
  }, [activeItem]);

  const handleStartCreate = () => {
    setFormTitle('');
    setFormCategory('SOT');
    setFormSummary('');
    setFormContent('');
    setFormTags('Doctrine, Architecture');
    setFormSource('Desmond Executive Directive');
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
    setFormTags((doc.tags ?? []).join(', '));
    setFormSource(doc.source);
    setFormLinkedProject(doc.linkedProjectIds?.[0] || '');
    setFormLinkedAgent(doc.linkedAgentIds?.[0] || '');
    setIsEditingDoc(true);
    setIsCreatingDoc(false);
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;

    const parsedTags = formTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    if (isEditingDoc && activeItem?.kind === 'doc') {
      await updateDocument(activeItem.data.id, {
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
      const created = await addDocument({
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
      setSelectedItemId(created.id);
      setIsCreatingDoc(false);
    }
  };

  const handleExportMarkdown = (doc: KnowledgeDocument) => {
    const header = `---
title: ${doc.title}
code: ${doc.displayCode}
category: ${doc.category}
version: ${doc.version}
status: ${doc.status}
source: ${doc.source}
author: ${doc.ownerId}
updatedAt: ${doc.updatedAt}
tags: [${(doc.tags ?? []).join(', ')}]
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
            <span className="text-primary font-mono">Sources of Truth, Notes & Files</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-primary" />
            Cortex Brain & Knowledge Vault
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setGlobalCaptureOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-text bg-surface hover:bg-surface-2 border border-border rounded-lg transition-colors min-h-[38px]"
          >
            <FolderOpen className="w-4 h-4 text-primary" />
            <span>Upload File or Note</span>
          </button>
          <button
            onClick={handleStartCreate}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors min-h-[38px] shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>New Brain Document</span>
          </button>
        </div>
      </div>

      {/* Filter Bar: Type Filter + Status Filter + Search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Type & Status Filters */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Type Toggle */}
          <div className="inline-flex rounded-lg bg-surface-2 p-0.5 border border-border">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                typeFilter === 'all'
                  ? 'bg-surface text-primary shadow-xs'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              All ({documents.length + files.length})
            </button>
            <button
              onClick={() => setTypeFilter('documents')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                typeFilter === 'documents'
                  ? 'bg-surface text-primary shadow-xs'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Documents ({documents.length})
            </button>
            <button
              onClick={() => setTypeFilter('files')}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                typeFilter === 'files'
                  ? 'bg-surface text-primary shadow-xs'
                  : 'text-text-muted hover:text-text'
              }`}
            >
              Files & Photos ({files.length})
            </button>
          </div>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ItemStatusFilter)}
            className="bg-surface-2 border border-border text-text rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-primary"
          >
            <option value="all">Status: All</option>
            <option value="authoritative">Authoritative / Current</option>
            <option value="superseded">Superseded</option>
            <option value="unverified">Draft / Unverified</option>
          </select>
        </div>

        {/* Search */}
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search titles, tags, content..."
            className="w-full bg-surface-2 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-text placeholder-text-muted focus:outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Categories Bar (for documents) */}
      {typeFilter !== 'files' && (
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
              <span className="text-[10px] font-mono text-text-muted/80">({cat.count})</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Split Layout: Item List on Left, Active Item on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[550px]">
        {/* Left Column: List (4 cols) */}
        <div className="lg:col-span-4 space-y-2">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center rounded-xl bg-surface border border-border text-xs text-text-muted space-y-3">
              <BrainCircuit className="w-8 h-8 text-text-muted mx-auto" />
              <p>No knowledge documents or files match the current filters.</p>
              <button
                onClick={handleStartCreate}
                className="px-3 py-1.5 text-xs font-medium text-surface-bg bg-primary hover:bg-primary/90 rounded-md"
              >
                Create Document
              </button>
            </div>
          ) : (
            filteredItems.map((item) => {
              const isDoc = item.kind === 'doc';
              const id = item.data.id;
              const isSelected = activeItem && activeItem.data.id === id;

              if (isDoc) {
                const doc = item.data;
                const isSuperseded = doc.status === 'superseded';

                return (
                  <div
                    key={doc.id}
                    onClick={() => {
                      setSelectedItemId(doc.id);
                      setIsCreatingDoc(false);
                      setIsEditingDoc(false);
                    }}
                    className={`p-3.5 rounded-xl text-left cursor-pointer transition-all border ${
                      isSelected
                        ? 'bg-surface text-text border-primary/40 shadow-sm'
                        : isSuperseded
                        ? 'bg-surface/30 text-text-muted/70 border-border/60 hover:bg-surface/50 opacity-75'
                        : 'bg-surface/60 text-text-muted border-border hover:bg-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-primary" />
                        <span className="font-mono text-primary font-medium">{doc.displayCode}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {isSuperseded && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-warning/15 text-warning font-semibold border border-warning/30">
                            Superseded
                          </span>
                        )}
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-surface-2 text-text-muted">
                          {doc.category}
                        </span>
                      </div>
                    </div>

                    <h3 className={`text-xs font-semibold leading-snug ${isSuperseded ? 'text-text-muted line-through decoration-border' : 'text-text'}`}>
                      {doc.title}
                    </h3>

                    <p className="text-[11px] text-text-muted mt-1 line-clamp-2">
                      {doc.summary}
                    </p>

                    <div className="flex items-center gap-2 mt-2 text-[10px] font-mono text-text-muted">
                      <span>v{doc.version}</span>
                      <span>·</span>
                      <span>{new Date(doc.updatedAt).toLocaleDateString()}</span>
                      {(doc.tags ?? []).length > 0 && (
                        <>
                          <span>·</span>
                          <span className="truncate max-w-[120px]">{(doc.tags ?? []).join(', ')}</span>
                        </>
                      )}
                    </div>
                  </div>
                );
              } else {
                // File item
                const file = item.data;
                const isImage = file.mimeType.startsWith('image/');

                return (
                  <div
                    key={file.id}
                    onClick={() => {
                      setSelectedItemId(file.id);
                      setIsCreatingDoc(false);
                      setIsEditingDoc(false);
                    }}
                    className={`p-3.5 rounded-xl text-left cursor-pointer transition-all border ${
                      isSelected
                        ? 'bg-surface text-text border-primary/40 shadow-sm'
                        : 'bg-surface/60 text-text-muted border-border hover:bg-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <div className="flex items-center gap-1.5">
                        {isImage ? (
                          <FileImage className="w-3.5 h-3.5 text-accent" />
                        ) : (
                          <HardDrive className="w-3.5 h-3.5 text-primary" />
                        )}
                        <span className="font-mono text-primary font-medium">{file.id}</span>
                      </div>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-surface-2 text-text-muted">
                        {isImage ? 'Photo' : 'File'}
                      </span>
                    </div>

                    <h3 className="text-xs font-semibold text-text leading-snug truncate">
                      {file.name}
                    </h3>

                    {file.note && (
                      <p className="text-[11px] text-text-muted mt-1 line-clamp-2">
                        {file.note}
                      </p>
                    )}

                    <div className="flex items-center gap-2 mt-2 text-[10px] font-mono text-text-muted">
                      <span>{(file.sizeBytes / 1024).toFixed(1)} KB</span>
                      <span>·</span>
                      <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                );
              }
            })
          )}
        </div>

        {/* Right Column: Reader / Detail View (8 cols) */}
        <div className="lg:col-span-8">
          {isCreatingDoc || isEditingDoc ? (
            /* Document Editor Form */
            <div className="p-6 rounded-xl bg-surface border border-border space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h2 className="text-sm font-bold text-text">
                  {isEditingDoc ? 'Edit Brain Document' : 'Establish New Source of Truth / Document'}
                </h2>
                <button
                  onClick={() => {
                    setIsCreatingDoc(false);
                    setIsEditingDoc(false);
                  }}
                  className="p-1 text-text-muted hover:text-text rounded"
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
                    placeholder="e.g. SOT: Autonomous Goal Decomposition & Verification Mandate"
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
                    EXECUTIVE SUMMARY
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
                      placeholder="Governance, Security"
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
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-surface-bg bg-primary hover:bg-primary/90 font-medium transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{isEditingDoc ? 'Save Revision' : 'Ingest to Brain'}</span>
                  </button>
                </div>
              </form>
            </div>
          ) : activeItem?.kind === 'doc' ? (
            /* Document Reader View */
            <div className="p-6 rounded-xl bg-surface border border-border space-y-6">
              {/* Superseded Warning Banner if status is superseded */}
              {activeItem.data.status === 'superseded' && (
                <div className="p-3.5 rounded-lg bg-warning/10 border border-warning/30 text-warning text-xs flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <div>
                      <span className="font-semibold">This document is superseded.</span>
                      <p className="text-[11px] text-text-muted mt-0.5">
                        It has been replaced by a newer authoritative document or protocol.
                      </p>
                    </div>
                  </div>
                  {activeItem.data.supersededBy && (
                    <button
                      onClick={() => {
                        const targetId = activeItem.data.supersededBy;
                        if (targetId) setSelectedItemId(targetId);
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-warning/20 hover:bg-warning/30 rounded border border-warning/40 transition-colors shrink-0"
                    >
                      <span>View Current Doc</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              )}

              {/* Document Header */}
              <div className="pb-4 border-b border-border">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-1.5 flex-wrap">
                      <span className="font-mono text-primary font-bold">{activeItem.data.displayCode}</span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-surface-2 text-text-muted">
                        {activeItem.data.category}
                      </span>
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                          activeItem.data.status === 'superseded'
                            ? 'bg-warning/10 text-warning border-warning/20'
                            : activeItem.data.status === 'authoritative'
                            ? 'bg-success/10 text-success border-success/20'
                            : 'bg-surface-2 text-text-muted border-border'
                        }`}
                      >
                        {activeItem.data.status}
                      </span>
                      <span className="text-[10px] font-mono text-text-muted">
                        v{activeItem.data.version}
                      </span>
                    </div>

                    <h2 className="text-xl font-bold text-text">
                      {activeItem.data.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleStartEdit(activeItem.data)}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-text bg-surface-2 hover:bg-surface border border-border rounded-lg transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-primary" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleExportMarkdown(activeItem.data)}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-text bg-surface-2 hover:bg-surface border border-border rounded-lg transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-primary" />
                      <span>Export MD</span>
                    </button>
                    <button
                      onClick={() => archiveDocument(activeItem.data.id)}
                      className="p-1 text-text-muted hover:text-danger rounded"
                      title="Archive document"
                    >
                      <Archive className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-text-muted mt-2 leading-relaxed">
                  {activeItem.data.summary}
                </p>

                {/* Metadata details strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 mt-3 border-t border-border text-[11px] font-mono text-text-muted">
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">SOURCE</span>
                    <span className="text-text truncate">{activeItem.data.source}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">OWNER / CURATOR</span>
                    <span className="text-text truncate">{activeItem.data.ownerId || 'Desmond'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">UPDATED</span>
                    <span>{new Date(activeItem.data.updatedAt).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">TAGS</span>
                    <span className="text-primary truncate">{(activeItem.data.tags ?? []).join(', ') || 'None'}</span>
                  </div>
                </div>
              </div>

              {/* Document Markdown Body */}
              <div className="p-5 rounded-lg bg-surface-2/60 border border-border text-xs leading-relaxed text-text font-sans whitespace-pre-wrap">
                {activeItem.data.content}
              </div>

              {/* Relational Links */}
              {((activeItem.data.linkedProjectIds ?? []).length > 0 ||
                (activeItem.data.linkedAgentIds ?? []).length > 0 ||
                (activeItem.data.linkedGoalIds ?? []).length > 0) && (
                <div className="p-3.5 rounded-lg bg-surface-2 border border-border text-xs flex items-center gap-3 text-text-muted flex-wrap">
                  <span className="font-mono text-[10px] text-primary flex items-center gap-1">
                    <Link2 className="w-3.5 h-3.5" /> RELATIONAL LINKS:
                  </span>
                  {(activeItem.data.linkedProjectIds ?? []).map((pId) => (
                    <span key={pId} className="font-mono text-[11px]">
                      Project: {projects.find((p) => p.id === pId)?.key || pId}
                    </span>
                  ))}
                  {(activeItem.data.linkedAgentIds ?? []).map((aId) => (
                    <span key={aId} className="font-mono text-[11px]">
                      Agent: {agents.find((a) => a.id === aId)?.name || aId}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : activeItem?.kind === 'file' ? (
            /* File Detail View */
            <div className="p-6 rounded-xl bg-surface border border-border space-y-6">
              <div className="pb-4 border-b border-border">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs mb-1.5 flex-wrap">
                      <span className="font-mono text-primary font-bold">{activeItem.data.id}</span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-surface-2 text-text-muted">
                        {activeItem.data.mimeType}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-surface-2 text-text-muted">
                        {(activeItem.data.sizeBytes / 1024).toFixed(1)} KB
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-text break-all">
                      {activeItem.data.name}
                    </h2>
                  </div>

                  {/* Download / Open File Action */}
                  <div className="flex items-center gap-2 shrink-0">
                    {fileUrlLoading ? (
                      <div className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-text-muted bg-surface-2 rounded-lg font-mono">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Signing URL...</span>
                      </div>
                    ) : activeFileSignedUrl ? (
                      <a
                        href={activeFileSignedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download={activeItem.data.name}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-sm"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download File</span>
                      </a>
                    ) : (
                      <button
                        disabled
                        className="px-3 py-1.5 text-xs text-text-muted bg-surface-2 rounded-lg opacity-50"
                      >
                        No Signed URL
                      </button>
                    )}
                  </div>
                </div>

                {activeItem.data.note && (
                  <p className="text-xs text-text-muted mt-2 leading-relaxed">
                    {activeItem.data.note}
                  </p>
                )}

                {/* Metadata strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 mt-3 border-t border-border text-[11px] font-mono text-text-muted">
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">STORAGE PATH</span>
                    <span className="text-text truncate block" title={activeItem.data.path || ''}>
                      {activeItem.data.path || 'In-Memory / Local'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-text-muted/80 block">UPLOADED</span>
                    <span>{new Date(activeItem.data.uploadedAt).toLocaleDateString()}</span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[10px] text-text-muted/80 block">SHA-256 INTEGRITY HASH</span>
                    <span className="text-primary truncate block font-mono text-[10px]" title={activeItem.data.hashSha256}>
                      {activeItem.data.hashSha256 || 'Pending verification'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Image Preview if image MIME */}
              {activeItem.data.mimeType.startsWith('image/') ? (
                <div className="p-4 rounded-xl bg-surface-2 border border-border flex flex-col items-center justify-center">
                  {fileUrlLoading ? (
                    <div className="py-12 flex flex-col items-center gap-2 text-text-muted text-xs">
                      <RefreshCw className="w-5 h-5 animate-spin text-primary" />
                      <span>Loading authenticated image preview...</span>
                    </div>
                  ) : activeFileSignedUrl ? (
                    <div className="max-w-full overflow-hidden rounded-lg shadow-sm">
                      <img
                        src={activeFileSignedUrl}
                        alt={activeItem.data.name}
                        className="max-h-96 object-contain rounded-lg"
                      />
                    </div>
                  ) : (
                    <div className="py-8 text-center text-xs text-text-muted">
                      {fileUrlError ? (
                        <span className="text-danger">Failed to load preview: {fileUrlError}</span>
                      ) : (
                        <span>Image preview not available</span>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 rounded-xl bg-surface-2 border border-border text-center space-y-2">
                  <HardDrive className="w-8 h-8 text-text-muted mx-auto" />
                  <p className="text-xs text-text font-medium">{activeItem.data.name}</p>
                  <p className="text-[11px] text-text-muted">
                    This file is stored in private bucket <span className="font-mono text-primary">cortex-files</span>.
                    Tap Download above to retrieve via a signed 1-hour URL.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-12 text-center rounded-xl bg-surface border border-border text-xs text-text-muted">
              Select an item to view, or create a new Source of Truth or note.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
