import React, { useState } from 'react';
import { useCortex } from '../context/CortexStore';
import { FileRecord } from '../types';
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Search,
  Plus,
  ShieldCheck,
  X,
  FileCheck2,
  HardDrive,
} from 'lucide-react';

export const FilesDocumentsWorkspace: React.FC = () => {
  const {
    currentUser,
    files,
    addFileRecord,
    deleteFileRecord,
    projects,
  } = useCortex();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isUploading, setIsUploading] = useState(false);

  // Upload Form State
  const [fileName, setFileName] = useState('');
  const [fileCategory, setFileCategory] = useState<FileRecord['category']>('Architecture');
  const [fileSizeKb, setFileSizeKb] = useState('120');
  const [linkedProject, setLinkedProject] = useState(projects[0]?.id || '');

  const filteredFiles = files.filter((f) => {
    const matchesCat = selectedCategory === 'all' || f.category === selectedCategory;
    const matchesQuery =
      searchQuery === '' || f.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesQuery;
  });

  const handleUploadFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fileName.trim()) return;

    // Generate simulated SHA-256 hash
    const fakeHash = Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join('');

    addFileRecord({
      name: fileName,
      sizeBytes: parseInt(fileSizeKb, 10) * 1024 || 65536,
      mimeType: fileName.endsWith('.pdf')
        ? 'application/pdf'
        : fileName.endsWith('.json')
        ? 'application/json'
        : 'text/markdown',
      category: fileCategory,
      ownerId: currentUser.id,
      version: 1,
      hashSha256: fakeHash,
      linkedEntityType: linkedProject ? 'project' : undefined,
      linkedEntityId: linkedProject || undefined,
    });

    setIsUploading(false);
    setFileName('');
  };

  const handleDownloadFile = (file: FileRecord) => {
    const dummyContent = `# ${file.name}\n\nCategory: ${file.category}\nSHA-256: ${file.hashSha256}\nTimestamp: ${file.uploadedAt}\n\n[Authoritative file artifact preserved in MA’AT Cortex OS]`;
    const blob = new Blob([dummyContent], { type: file.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Evidence & Provenance</span>
            <span aria-hidden="true">·</span>
            <span>Files & Document Repository</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Tamper-Evident SHA-256 Ledgers</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <FileText className="w-6 h-6 text-amber-400" />
            Files & Document Vault
          </h1>
        </div>

        <button
          onClick={() => setIsUploading(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors min-h-[38px]"
        >
          <Upload className="w-4 h-4" />
          <span>Upload File Record</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {['all', 'SOT', 'Protocol', 'Handover', 'Architecture', 'Asset', 'Data'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap capitalize transition-colors ${
                selectedCategory === cat
                  ? 'bg-amber-500/15 text-amber-300 font-semibold border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
              }`}
            >
              {cat === 'all' ? `All Files (${files.length})` : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search file name..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Files Table */}
      <div className="rounded-xl bg-slate-900/80 border border-slate-800 overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 font-mono text-[11px]">
            <tr>
              <th className="py-2.5 px-4">Document / File Name</th>
              <th className="py-2.5 px-4">Category</th>
              <th className="py-2.5 px-4">Size</th>
              <th className="py-2.5 px-4">Version</th>
              <th className="py-2.5 px-4">SHA-256 Hash</th>
              <th className="py-2.5 px-4">Uploaded</th>
              <th className="py-2.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredFiles.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  No files found matching current criteria.
                </td>
              </tr>
            ) : (
              filteredFiles.map((file) => (
                <tr key={file.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-100 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-400 shrink-0" />
                    <span className="truncate max-w-xs">{file.name}</span>
                  </td>
                  <td className="py-3 px-4 font-mono uppercase text-[10px] text-slate-300">
                    <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
                      {file.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-400 tabular-nums">
                    {(file.sizeBytes / 1024).toFixed(1)} KB
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-400">
                    v{file.version}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500 text-[10px] truncate max-w-[140px]" title={file.hashSha256}>
                    {file.hashSha256.slice(0, 16)}...
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-[11px]">
                    {new Date(file.uploadedAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleDownloadFile(file)}
                        className="p-1 text-slate-400 hover:text-amber-400"
                        title="Download file"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteFileRecord(file.id)}
                        className="p-1 text-slate-400 hover:text-rose-400"
                        title="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Upload Modal */}
      {isUploading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <Upload className="w-4 h-4 text-amber-400" />
                Upload New Document / File Record
              </h2>
              <button onClick={() => setIsUploading(false)} className="text-slate-400 hover:text-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadFile} className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  FILE NAME (WITH EXTENSION)
                </label>
                <input
                  type="text"
                  required
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="e.g. SOT_DATABASE_MIGRATION_V2.md"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    CATEGORY
                  </label>
                  <select
                    value={fileCategory}
                    onChange={(e) => setFileCategory(e.target.value as FileRecord['category'])}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                  >
                    <option value="SOT">SOT</option>
                    <option value="Protocol">Protocol</option>
                    <option value="Handover">Handover</option>
                    <option value="Architecture">Architecture</option>
                    <option value="Asset">Asset</option>
                    <option value="Data">Data</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">
                    SIZE (KB)
                  </label>
                  <input
                    type="number"
                    value={fileSizeKb}
                    onChange={(e) => setFileSizeKb(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">
                  LINK TO PROJECT
                </label>
                <select
                  value={linkedProject}
                  onChange={(e) => setLinkedProject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                >
                  <option value="">None (Independent Asset)</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.key}: {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsUploading(false)}
                  className="px-3 py-1.5 text-slate-400 hover:text-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 font-medium rounded-lg"
                >
                  Record File
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
