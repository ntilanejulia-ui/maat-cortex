import React, { useState, useRef } from 'react';
import { useCortex } from '../../context/CortexStore';
import {
  X,
  FileText,
  Image,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Camera,
  FolderOpen,
  ArrowRight,
} from 'lucide-react';
import { uploadFileToBucket, insertAuditEntry } from '../../lib/supabase';
import { fromSwarmHive } from '../../lib/swarmhiveMap';
import { KnowledgeCategory } from '../../types';

async function computeFileSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const GlobalCaptureSheet: React.FC = () => {
  const {
    globalCaptureOpen,
    setGlobalCaptureOpen,
    currentUser,
    graphNodes,
    documents,
    addDocument,
    addFileRecord,
    importRawNodesAndEdges,
    linkNodes,
  } = useCortex();

  const [activeTab, setActiveTab] = useState<'note' | 'files' | 'import'>('note');

  // Tab A: Note Form State
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [noteDocType, setNoteDocType] = useState('note');
  const [noteStatus, setNoteStatus] = useState<'current' | 'superseded' | 'unverified'>('current');
  const [noteDocDate, setNoteDocDate] = useState('');
  const [noteTags, setNoteTags] = useState('');
  const [relatesToId, setRelatesToId] = useState('');
  const [supersedesId, setSupersedesId] = useState('');
  const [correctsId, setCorrectsId] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteNotice, setNoteNotice] = useState<string | null>(null);

  // Tab B: Files & Photos State
  const [uploadItems, setUploadItems] = useState<{
    file: File;
    name: string;
    size: number;
    mime: string;
    progress: number;
    status: 'pending' | 'uploading' | 'success' | 'error';
    error?: string;
    nodeId?: string;
  }[]>([]);
  const [isUploadingFiles, setIsUploadingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Tab C: Import State
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteContent, setPasteContent] = useState('');
  const [pasteSaving, setPasteSaving] = useState(false);
  const [importNotice, setImportNotice] = useState<string | null>(null);
  const [importProgress, setImportProgress] = useState<string | null>(null);

  // SwarmHive JSON preview
  const [swarmHivePreview, setSwarmHivePreview] = useState<{
    summary: { agents: number; messages: number; tasks: number; goals: number; verifications: number };
    nodes: any[];
    edges: any[];
  } | null>(null);

  if (!globalCaptureOpen) return null;

  // --------------------------------------------------------------------------
  // Tab A: Save Note
  // --------------------------------------------------------------------------
  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;

    setNoteSaving(true);
    setNoteNotice(null);

    try {
      const parsedTags = noteTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      // Map docType to category fallback
      let category: KnowledgeCategory = 'SOT';
      if (noteDocType === 'handover') category = 'Handover';
      else if (noteDocType === 'decision') category = 'Decision';
      else if (noteDocType === 'research') category = 'Research';
      else if (noteDocType === 'lesson') category = 'LessonsLearned';
      else if (noteDocType === 'code') category = 'Protocol';

      const doc = await addDocument({
        title: noteTitle.trim(),
        summary: noteBody.slice(0, 160).trim(),
        content: noteBody,
        category,
        status: noteStatus,
        ownerId: currentUser.id,
        tags: parsedTags.length > 0 ? parsedTags : ['manual-capture'],
        version: 1,
        source: 'manual',
        docType: noteDocType,
        docDate: noteDocDate || undefined,
        relatesToId: relatesToId || undefined,
        supersedesId: supersedesId || undefined,
        correctsId: correctsId || undefined,
        linkedProjectIds: [],
        linkedAgentIds: [],
        linkedTaskIds: [],
        linkedGoalIds: [],
      });

      // Link chosen edges
      if (relatesToId) {
        await linkNodes(doc.id, 'relates_to', relatesToId);
      }
      if (supersedesId) {
        await linkNodes(doc.id, 'supersedes', supersedesId);
      }
      if (correctsId) {
        await linkNodes(doc.id, 'corrects', correctsId);
      }

      setNoteNotice(`Note saved to Cortex Brain: ${doc.displayCode}`);
      setNoteTitle('');
      setNoteBody('');
      setNoteTags('');
      setRelatesToId('');
      setSupersedesId('');
      setCorrectsId('');
      setTimeout(() => setGlobalCaptureOpen(false), 1200);
    } catch (err: any) {
      setNoteNotice(`Error saving note: ${err?.message || 'Unknown error'}`);
    } finally {
      setNoteSaving(false);
    }
  };

  // --------------------------------------------------------------------------
  // Tab B: File & Photo Upload to bucket "cortex-files"
  // --------------------------------------------------------------------------
  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const items = Array.from(files).map((f) => ({
      file: f,
      name: f.name,
      size: f.size,
      mime: f.type || 'application/octet-stream',
      progress: 0,
      status: 'pending' as const,
    }));
    setUploadItems((prev) => [...prev, ...items]);
  };

  const handleStartUploads = async () => {
    if (uploadItems.length === 0 || isUploadingFiles) return;
    setIsUploadingFiles(true);

    for (let i = 0; i < uploadItems.length; i++) {
      const item = uploadItems[i];
      if (item.status === 'success') continue;

      setUploadItems((prev) =>
        prev.map((it, idx) => (idx === i ? { ...it, status: 'uploading', progress: 20 } : it))
      );

      try {
        const nodeId = `fil_${Date.now()}_${i}`;
        const path = `${currentUser.id}/${nodeId}/${item.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;

        // Compute real SHA-256
        const sha256 = await computeFileSha256(item.file);

        setUploadItems((prev) =>
          prev.map((it, idx) => (idx === i ? { ...it, progress: 50 } : it))
        );

        // Upload to private bucket
        const { error: uploadErr } = await uploadFileToBucket(path, item.file);
        if (uploadErr) {
          throw new Error(uploadErr.message);
        }

        setUploadItems((prev) =>
          prev.map((it, idx) => (idx === i ? { ...it, progress: 80 } : it))
        );

        // Create node of type file
        await addFileRecord({
          name: item.name,
          sizeBytes: item.size,
          mimeType: item.mime,
          category: item.mime.includes('image') ? 'Asset' : 'Data',
          ownerId: currentUser.id,
          version: 1,
          hashSha256: sha256,
          path,
          docType: item.mime.includes('image') ? 'photo' : 'file',
          status: 'current',
          docDate: new Date().toISOString(),
          extraction: 'pending',
        });

        setUploadItems((prev) =>
          prev.map((it, idx) => (idx === i ? { ...it, status: 'success', progress: 100, nodeId } : it))
        );
      } catch (err: any) {
        setUploadItems((prev) =>
          prev.map((it, idx) =>
            idx === i ? { ...it, status: 'error', error: err?.message || 'Upload failed' } : it
          )
        );
      }
    }

    setIsUploadingFiles(false);
  };

  // --------------------------------------------------------------------------
  // Tab C: Import
  // --------------------------------------------------------------------------
  const handleSavePastedText = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteTitle.trim() || !pasteContent.trim()) return;

    setPasteSaving(true);
    setImportNotice(null);

    try {
      const doc = await addDocument({
        title: pasteTitle.trim(),
        summary: pasteContent.slice(0, 160).trim(),
        content: pasteContent,
        category: 'SOT',
        status: 'current',
        ownerId: currentUser.id,
        tags: ['pasted-import'],
        version: 1,
        source: 'paste',
        docType: 'imported-text',
        linkedProjectIds: [],
        linkedAgentIds: [],
        linkedTaskIds: [],
        linkedGoalIds: [],
      });
      setImportNotice(`Imported as document: ${doc.displayCode}`);
      setPasteTitle('');
      setPasteContent('');
    } catch (err: any) {
      setImportNotice(`Failed: ${err?.message || 'Unknown error'}`);
    } finally {
      setPasteSaving(false);
    }
  };

  // Bulk .md / .txt files import
  const handleBulkTextFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files).slice(0, 200); // capped at 200
    setImportProgress(`Processing 0 / ${fileList.length} files...`);

    let importedCount = 0;
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      try {
        const text = await file.text();
        await addDocument({
          title: file.name.replace(/\.(md|txt)$/i, ''),
          summary: text.slice(0, 160).trim(),
          content: text,
          category: 'SOT',
          status: 'current',
          ownerId: currentUser.id,
          tags: ['bulk-import'],
          version: 1,
          source: file.name,
          docType: 'document',
          linkedProjectIds: [],
          linkedAgentIds: [],
          linkedTaskIds: [],
          linkedGoalIds: [],
        });
        importedCount++;
        setImportProgress(`Imported ${importedCount} / ${fileList.length} files...`);
      } catch (err: any) {
        console.error(`Error importing ${file.name}:`, err);
      }
    }

    setImportNotice(`Successfully imported ${importedCount} document${importedCount > 1 ? 's' : ''}`);
    setImportProgress(null);
  };

  // SwarmHive JSON selection & preview
  const handleSwarmHiveFileChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const rawText = await file.text();
      const json = JSON.parse(rawText);
      const mapped = fromSwarmHive(json);
      setSwarmHivePreview(mapped);
    } catch (err: any) {
      alert(`Invalid SwarmHive JSON file: ${err?.message || 'Parser error'}`);
    }
  };

  const handleConfirmSwarmHiveImport = async () => {
    if (!swarmHivePreview) return;
    setImportProgress('Upserting SwarmHive nodes into Supabase graph...');

    const res = await importRawNodesAndEdges(swarmHivePreview.nodes, swarmHivePreview.edges);
    setImportProgress(null);
    if (res.error) {
      setImportNotice(`Import failed: ${res.error}`);
    } else {
      setImportNotice(`Successfully imported ${res.importedCount} SwarmHive entities!`);
      setSwarmHivePreview(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Sheet Top Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-surface-2/40">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary">
              <UploadCloud className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-text">Global Capture Node</h2>
              <p className="text-[11px] text-text-muted">Instant memory ingestion into MA’AT Cortex OS</p>
            </div>
          </div>
          <button
            onClick={() => setGlobalCaptureOpen(false)}
            className="p-1.5 text-text-muted hover:text-text rounded-lg"
            aria-label="Close capture sheet"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-border bg-surface px-5 text-xs font-medium">
          <button
            onClick={() => setActiveTab('note')}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'note'
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Note / Record</span>
          </button>

          <button
            onClick={() => setActiveTab('files')}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'files'
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
          >
            <Image className="w-3.5 h-3.5" />
            <span>Files & Photos</span>
          </button>

          <button
            onClick={() => setActiveTab('import')}
            className={`py-3 px-3 border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === 'import'
                ? 'border-primary text-primary font-semibold'
                : 'border-transparent text-text-muted hover:text-text'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Batch & SwarmHive Import</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 text-xs space-y-4">
          {/* TAB A: NOTE */}
          {activeTab === 'note' && (
            <form onSubmit={handleSaveNote} className="space-y-3.5">
              {noteNotice && (
                <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{noteNotice}</span>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">TITLE</label>
                <input
                  type="text"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title or observation..."
                  className="w-full bg-surface-2 border border-border rounded-xl px-3 py-2 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  BODY (DICTATION ENABLED)
                </label>
                <textarea
                  rows={6}
                  required
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Speak or type full observations, markdown notes, code snippets, or handover state..."
                  className="w-full bg-surface-2 border border-border rounded-xl p-3 text-xs text-text focus:outline-none focus:border-primary leading-relaxed font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">TYPE</label>
                  <select
                    value={noteDocType}
                    onChange={(e) => setNoteDocType(e.target.value)}
                    className="w-full bg-surface-2 border border-border rounded-xl px-2.5 py-2 text-xs text-text focus:outline-none focus:border-primary"
                  >
                    <option value="note">Note</option>
                    <option value="idea">Idea</option>
                    <option value="lesson">Lesson</option>
                    <option value="mistake">Mistake</option>
                    <option value="correction">Correction</option>
                    <option value="decision">Decision</option>
                    <option value="source-of-truth">Source of Truth</option>
                    <option value="handover">Handover</option>
                    <option value="research">Research</option>
                    <option value="code">Code</option>
                    <option value="screenshot-note">Screenshot Note</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">STATUS</label>
                  <select
                    value={noteStatus}
                    onChange={(e) => setNoteStatus(e.target.value as any)}
                    className="w-full bg-surface-2 border border-border rounded-xl px-2.5 py-2 text-xs text-text focus:outline-none focus:border-primary"
                  >
                    <option value="current">Current</option>
                    <option value="unverified">Unverified</option>
                    <option value="superseded">Superseded</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-text-muted mb-1">ORIGINAL DATE</label>
                  <input
                    type="date"
                    value={noteDocDate}
                    onChange={(e) => setNoteDocDate(e.target.value)}
                    className="w-full bg-surface-2 border border-border rounded-xl px-2.5 py-2 text-xs text-text focus:outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">TAGS (COMMA SEPARATED)</label>
                <input
                  type="text"
                  value={noteTags}
                  onChange={(e) => setNoteTags(e.target.value)}
                  placeholder="governance, doctrine, runtime, critical"
                  className="w-full bg-surface-2 border border-border rounded-xl px-3 py-2 text-xs text-text focus:outline-none focus:border-primary"
                />
              </div>

              {/* Optional Graph Links */}
              <div className="p-3 rounded-xl bg-surface-2/40 border border-border space-y-2.5">
                <span className="text-[11px] font-mono text-text-muted block font-semibold">
                  OPTIONAL GRAPH LINKAGES (EDGES)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <label className="block text-[10px] font-mono text-text-muted mb-1">RELATES TO</label>
                    <select
                      value={relatesToId}
                      onChange={(e) => setRelatesToId(e.target.value)}
                      className="w-full bg-surface border border-border rounded-lg p-1.5 text-[11px] text-text"
                    >
                      <option value="">-- None --</option>
                      {graphNodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          [{n.type}] {n.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-text-muted mb-1">SUPERSEDES</label>
                    <select
                      value={supersedesId}
                      onChange={(e) => setSupersedesId(e.target.value)}
                      className="w-full bg-surface border border-border rounded-lg p-1.5 text-[11px] text-text"
                    >
                      <option value="">-- None --</option>
                      {documents.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.displayCode}: {d.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-text-muted mb-1">CORRECTS</label>
                    <select
                      value={correctsId}
                      onChange={(e) => setCorrectsId(e.target.value)}
                      className="w-full bg-surface border border-border rounded-lg p-1.5 text-[11px] text-text"
                    >
                      <option value="">-- None --</option>
                      {documents.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.displayCode}: {d.title}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setGlobalCaptureOpen(false)}
                  className="px-3.5 py-2 text-text-muted hover:text-text hover:bg-surface-2 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={noteSaving || !noteTitle.trim()}
                  className="px-4 py-2 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-xl flex items-center gap-1.5 disabled:opacity-50 min-h-[40px]"
                >
                  {noteSaving ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving to Brain...</span>
                    </>
                  ) : (
                    <span>Save Note to Brain</span>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* TAB B: FILES & PHOTOS */}
          {activeTab === 'files' && (
            <div className="space-y-4">
              <p className="text-xs text-text-muted">
                Upload image photos, camera snapshots, or PDF documents directly to private bucket <code className="text-primary font-mono">cortex-files</code>. Byte-level SHA-256 hashes are automatically verified.
              </p>

              {/* Upload Triggers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-4 rounded-xl border border-dashed border-border hover:border-primary/50 bg-surface-2/40 flex flex-col items-center justify-center gap-2 transition-colors min-h-[100px]"
                >
                  <FolderOpen className="w-6 h-6 text-primary" />
                  <span className="font-semibold text-text text-xs">Choose Files & PDFs</span>
                  <span className="text-[10px] text-text-muted">Select one or multiple files</span>
                </button>

                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="p-4 rounded-xl border border-dashed border-border hover:border-primary/50 bg-surface-2/40 flex flex-col items-center justify-center gap-2 transition-colors min-h-[100px]"
                >
                  <Camera className="w-6 h-6 text-primary" />
                  <span className="font-semibold text-text text-xs">Take Photo (Camera)</span>
                  <span className="text-[10px] text-text-muted">Capture instant mobile snapshot</span>
                </button>
              </div>

              {/* Hidden file pickers */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,application/pdf"
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleFilesSelected(e.target.files)}
              />

              {/* Selected Files Queue */}
              {uploadItems.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs text-text-muted">
                    <span>Queued for upload ({uploadItems.length}):</span>
                    <button
                      onClick={handleStartUploads}
                      disabled={isUploadingFiles}
                      className="px-3 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg text-xs flex items-center gap-1.5 disabled:opacity-50"
                    >
                      {isUploadingFiles ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <span>Upload All to Bucket</span>
                      )}
                    </button>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {uploadItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-lg bg-surface-2 border border-border flex items-center justify-between gap-3 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-text truncate">{item.name}</p>
                          <p className="text-[10px] text-text-muted font-mono">
                            {(item.size / 1024).toFixed(1)} KB · {item.mime}
                          </p>
                          {item.error && <p className="text-[10px] text-danger">{item.error}</p>}
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          {item.status === 'success' ? (
                            <span className="text-[11px] font-mono text-success flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Done
                            </span>
                          ) : item.status === 'error' ? (
                            <span className="text-[11px] font-mono text-danger flex items-center gap-1">
                              <AlertCircle className="w-3.5 h-3.5" /> Failed
                            </span>
                          ) : item.status === 'uploading' ? (
                            <span className="text-[11px] font-mono text-primary flex items-center gap-1">
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" /> {item.progress}%
                            </span>
                          ) : (
                            <span className="text-[10px] font-mono text-text-muted">Pending</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB C: IMPORT */}
          {activeTab === 'import' && (
            <div className="space-y-5">
              {importNotice && (
                <div className="p-3 rounded-xl bg-primary/10 border border-primary/30 text-primary text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{importNotice}</span>
                </div>
              )}

              {importProgress && (
                <div className="p-3 rounded-xl bg-surface-2 border border-border text-xs text-text flex items-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary" />
                  <span className="font-mono">{importProgress}</span>
                </div>
              )}

              {/* 1. Paste text */}
              <div className="p-4 rounded-xl bg-surface-2/40 border border-border space-y-3">
                <span className="font-semibold text-text block">1. Paste Raw Text as Document</span>
                <form onSubmit={handleSavePastedText} className="space-y-2">
                  <input
                    type="text"
                    required
                    value={pasteTitle}
                    onChange={(e) => setPasteTitle(e.target.value)}
                    placeholder="Document title..."
                    className="w-full bg-surface border border-border rounded-lg px-3 py-1.5 text-xs text-text focus:outline-none focus:border-primary"
                  />
                  <textarea
                    rows={4}
                    required
                    value={pasteContent}
                    onChange={(e) => setPasteContent(e.target.value)}
                    placeholder="Paste article, prompt, or technical protocol..."
                    className="w-full bg-surface border border-border rounded-lg p-2.5 text-xs text-text focus:outline-none focus:border-primary font-mono leading-relaxed"
                  />
                  <button
                    type="submit"
                    disabled={pasteSaving}
                    className="px-3.5 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg text-xs"
                  >
                    {pasteSaving ? 'Saving...' : 'Save as Brain Document'}
                  </button>
                </form>
              </div>

              {/* 2. Choose .md or .txt files */}
              <div className="p-4 rounded-xl bg-surface-2/40 border border-border space-y-2">
                <span className="font-semibold text-text block">2. Batch Import .md / .txt Files</span>
                <p className="text-[11px] text-text-muted">
                  Select up to 200 text/markdown files. Each becomes a document node with full text as body.
                </p>
                <input
                  type="file"
                  multiple
                  accept=".md,.txt,text/markdown,text/plain"
                  onChange={handleBulkTextFiles}
                  className="block w-full text-xs text-text file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-surface-2 file:text-text hover:file:bg-surface-2/80 cursor-pointer"
                />
              </div>

              {/* 3. SwarmHive Export JSON file */}
              <div className="p-4 rounded-xl bg-surface-2/40 border border-border space-y-2.5">
                <span className="font-semibold text-text block">3. Import SwarmHive JSON Bundle</span>
                <p className="text-[11px] text-text-muted">
                  Choose a SwarmHive export bundle (.json). Inspect entity counts in the preview before confirmation.
                </p>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleSwarmHiveFileChosen}
                  className="block w-full text-xs text-text file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-surface-bg hover:file:bg-primary/90 cursor-pointer"
                />

                {swarmHivePreview && (
                  <div className="p-3 rounded-lg bg-surface border border-primary/30 space-y-2 mt-2">
                    <span className="font-mono text-primary font-semibold block text-[11px]">
                      SWARMHIVE PREVIEW DETECTED
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px] font-mono">
                      <div className="p-2 rounded bg-surface-2 text-center">
                        <span className="text-text-muted block text-[10px]">Agents</span>
                        <span className="font-bold text-text">{swarmHivePreview.summary.agents}</span>
                      </div>
                      <div className="p-2 rounded bg-surface-2 text-center">
                        <span className="text-text-muted block text-[10px]">Tasks</span>
                        <span className="font-bold text-text">{swarmHivePreview.summary.tasks}</span>
                      </div>
                      <div className="p-2 rounded bg-surface-2 text-center">
                        <span className="text-text-muted block text-[10px]">Goals</span>
                        <span className="font-bold text-text">{swarmHivePreview.summary.goals}</span>
                      </div>
                      <div className="p-2 rounded bg-surface-2 text-center">
                        <span className="text-text-muted block text-[10px]">Messages</span>
                        <span className="font-bold text-text">{swarmHivePreview.summary.messages}</span>
                      </div>
                      <div className="p-2 rounded bg-surface-2 text-center">
                        <span className="text-text-muted block text-[10px]">Verifications</span>
                        <span className="font-bold text-text">{swarmHivePreview.summary.verifications}</span>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <button
                        onClick={() => setSwarmHivePreview(null)}
                        className="px-3 py-1 text-text-muted hover:text-text"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleConfirmSwarmHiveImport}
                        className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg flex items-center gap-1.5"
                      >
                        <span>Confirm & Upsert Nodes</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
