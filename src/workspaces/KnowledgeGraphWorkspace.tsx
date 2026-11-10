import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import { GraphNode, EdgeRelName } from '../types';
import {
  Share2,
  Search,
  ArrowRight,
  X,
  Plus,
  Trash2,
  Link as LinkIcon,
} from 'lucide-react';

const RELATIONSHIP_TYPES: { id: EdgeRelName; label: string; desc: string }[] = [
  { id: 'relates_to', label: 'relates_to', desc: 'General semantic relationship' },
  { id: 'belongs_to', label: 'belongs_to', desc: 'Part of project, scope, or parent entity' },
  { id: 'assigned_to', label: 'assigned_to', desc: 'Assigned to agent or commander' },
  { id: 'owned_by', label: 'owned_by', desc: 'Created or governed by entity' },
  { id: 'verifies', label: 'verifies', desc: 'Audit, inspection or verification proof' },
  { id: 'depends_on', label: 'depends_on', desc: 'Execution dependency blocker' },
  { id: 'mentions', label: 'mentions', desc: 'Referenced in communication envelope' },
  { id: 'supersedes', label: 'supersedes', desc: 'Replaces an older document or policy' },
  { id: 'corrects', label: 'corrects', desc: 'Explicit errata or correction' },
  { id: 'derived_from', label: 'derived_from', desc: 'Synthesized or extracted lineage' },
];

export const KnowledgeGraphWorkspace: React.FC = () => {
  const {
    graphNodes,
    graphEdges,
    linkNodes,
    unlinkNodes,
  } = useCortex();

  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  // Link Modal State
  const [isLinking, setIsLinking] = useState(false);
  const [linkSourceId, setLinkSourceId] = useState('');
  const [linkRel, setLinkRel] = useState<EdgeRelName>('relates_to');
  const [linkTargetId, setLinkTargetId] = useState('');
  const [linkError, setLinkError] = useState<string | null>(null);
  const [isSubmittingLink, setIsSubmittingLink] = useState(false);

  const filteredNodes = useMemo(() => {
    return graphNodes.filter((node) => {
      const matchesType = selectedType === 'all' || node.type === selectedType;
      const matchesQuery =
        searchQuery === '' || node.label.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesType && matchesQuery;
    });
  }, [graphNodes, selectedType, searchQuery]);

  const selectedNode = useMemo(() => {
    return graphNodes.find((n) => n.id === selectedNodeId) || null;
  }, [graphNodes, selectedNodeId]);

  const nodeEdges = useMemo(() => {
    if (!selectedNodeId) return [];
    return graphEdges.filter(
      (e) => e.source === selectedNodeId || e.target === selectedNodeId || e.src === selectedNodeId || e.dst === selectedNodeId
    );
  }, [graphEdges, selectedNodeId]);

  // Spatial layout coordinates for visual representation
  const nodePositions = useMemo(() => {
    const coords: Record<string, { x: number; y: number }> = {};
    const count = filteredNodes.length;
    const centerX = 400;
    const centerY = 280;
    const radius = Math.min(260, 40 + count * 15);

    filteredNodes.forEach((node, index) => {
      if (node.type === 'owner' || node.id.includes('nexus')) {
        coords[node.id] = { x: centerX, y: centerY - (node.type === 'owner' ? 60 : 0) };
      } else {
        const angle = (index / (count || 1)) * 2 * Math.PI;
        coords[node.id] = {
          x: Math.round(centerX + radius * Math.cos(angle)),
          y: Math.round(centerY + radius * Math.sin(angle)),
        };
      }
    });

    return coords;
  }, [filteredNodes]);

  const nodeColor = (type: string) => {
    switch (type) {
      case 'owner':
        return { bg: 'fill-[#04E1FD]/30 stroke-[#04E1FD]', text: 'text-primary' };
      case 'agent':
        return { bg: 'fill-[#04E1FD]/20 stroke-[#04E1FD]', text: 'text-primary' };
      case 'project':
        return { bg: 'fill-[#0168FD]/20 stroke-[#0168FD]', text: 'text-brand-blue' };
      case 'task':
        return { bg: 'fill-[#2EE6A6]/20 stroke-[#2EE6A6]', text: 'text-success' };
      case 'goal':
        return { bg: 'fill-[#8B02FA]/20 stroke-[#9B6BFF]', text: 'text-brand-violet' };
      case 'decision':
        return { bg: 'fill-[#FD3987]/20 stroke-[#FD3987]', text: 'text-brand-pink' };
      case 'document':
        return { bg: 'fill-[#04E1FD]/20 stroke-[#04E1FD]', text: 'text-primary' };
      default:
        return { bg: 'fill-[#1F2859] stroke-[#A3ACD1]', text: 'text-text-muted' };
    }
  };

  const handleCreateEdge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkSourceId || !linkTargetId) {
      setLinkError('Please select both a source and target node.');
      return;
    }
    if (linkSourceId === linkTargetId) {
      setLinkError('Source and target node must be different.');
      return;
    }

    setIsSubmittingLink(true);
    setLinkError(null);

    try {
      await linkNodes(linkSourceId, linkRel, linkTargetId);
      setIsLinking(false);
      setLinkSourceId('');
      setLinkTargetId('');
    } catch (err: any) {
      setLinkError(err?.message || 'Failed to create edge in cloud store');
    } finally {
      setIsSubmittingLink(false);
    }
  };

  const handleDeleteEdge = async (edge: any) => {
    const src = edge.src || edge.source;
    const rel = edge.rel || edge.predicate;
    const dst = edge.dst || edge.target;
    try {
      await unlinkNodes(src, rel, dst);
    } catch (err: any) {
      alert(`Failed to delete edge: ${err?.message || 'Unknown error'}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Relational Intelligence</span>
            <span aria-hidden="true">·</span>
            <span>Subject → Predicate → Object Graph</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">cortex_nodes & cortex_edges</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Share2 className="w-6 h-6 text-primary" />
            Organizational Knowledge Graph
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-text-muted bg-surface px-3 py-1.5 rounded-lg border border-border">
            <span>Nodes: <strong className="text-primary">{graphNodes.length}</strong></span>
            <span aria-hidden="true">·</span>
            <span>Edges: <strong className="text-primary">{graphEdges.length}</strong></span>
          </div>

          <button
            onClick={() => {
              if (selectedNodeId) setLinkSourceId(selectedNodeId);
              setIsLinking(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-surface-bg bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-sm"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>Link Nodes</span>
          </button>
        </div>
      </div>

      {graphNodes.length === 0 ? (
        <div className="p-8 rounded-xl bg-surface border border-border text-center space-y-3">
          <p className="text-sm text-text-muted">
            No entities in the knowledge graph. Register projects, tasks, or documents to populate the graph.
          </p>
        </div>
      ) : (
        <>
          {/* Filter and Search Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {['all', 'agent', 'project', 'task', 'goal', 'document', 'decision', 'file'].map((tp) => (
                <button
                  key={tp}
                  onClick={() => setSelectedType(tp)}
                  className={`px-3 py-1.5 rounded-lg whitespace-nowrap capitalize transition-colors ${
                    selectedType === tp
                      ? 'bg-primary/15 text-primary font-semibold border border-primary/30'
                      : 'text-text-muted hover:text-text hover:bg-surface-2 border border-transparent'
                  }`}
                >
                  {tp === 'all' ? 'All Entities' : tp}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search graph nodes..."
                className="w-full bg-surface-2 border border-border rounded-lg pl-9 pr-3 py-1.5 text-xs text-text placeholder-text-muted/60 focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Graph Visual Canvas & Node Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Interactive SVG Canvas (8 cols) */}
            <div className="lg:col-span-8 rounded-xl bg-surface-2 border border-border p-4 relative overflow-hidden min-h-[560px] flex items-center justify-center">
              <svg className="w-full h-[520px]" viewBox="0 0 800 560">
                {/* Draw Edges */}
                {graphEdges.map((edge, idx) => {
                  const srcId = edge.src || edge.source;
                  const dstId = edge.dst || edge.target;
                  const rel = edge.rel || edge.predicate;

                  const src = nodePositions[srcId];
                  const tgt = nodePositions[dstId];
                  if (!src || !tgt) return null;

                  const isHighlighted =
                    selectedNodeId === srcId || selectedNodeId === dstId;

                  return (
                    <g key={edge.id || `e_${idx}_${srcId}_${dstId}`}>
                      <line
                        x1={src.x}
                        y1={src.y}
                        x2={tgt.x}
                        y2={tgt.y}
                        stroke={isHighlighted ? '#04E1FD' : '#1F2859'}
                        strokeWidth={isHighlighted ? 2 : 1}
                        strokeDasharray={isHighlighted ? 'none' : '4 4'}
                        opacity={isHighlighted ? 0.9 : 0.4}
                      />
                      {isHighlighted && (
                        <text
                          x={(src.x + tgt.x) / 2}
                          y={(src.y + tgt.y) / 2 - 4}
                          fill="#04E1FD"
                          fontSize="9"
                          fontFamily="monospace"
                          textAnchor="middle"
                        >
                          {rel}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Draw Nodes */}
                {filteredNodes.map((node) => {
                  const pos = nodePositions[node.id];
                  if (!pos) return null;

                  const isSelected = selectedNodeId === node.id;
                  const { bg } = nodeColor(node.type);

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${pos.x}, ${pos.y})`}
                      onClick={() => setSelectedNodeId(node.id)}
                      className="cursor-pointer group"
                    >
                      <circle
                        r={isSelected ? 22 : 16}
                        className={`${bg} transition-all duration-200 stroke-2`}
                      />
                      <text
                        y={28}
                        fill={isSelected ? '#04E1FD' : '#F4F6FF'}
                        fontSize="10"
                        fontWeight={isSelected ? 'bold' : 'normal'}
                        textAnchor="middle"
                        className="select-none transition-colors"
                      >
                        {node.label.length > 20 ? `${node.label.slice(0, 18)}...` : node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Canvas Legend */}
              <div className="absolute bottom-4 left-4 p-2.5 rounded-lg bg-surface/90 border border-border text-[10px] space-y-1 backdrop-blur-xs">
                <span className="font-mono text-text-muted block mb-1">GRAPH ENTITIES</span>
                <div className="grid grid-cols-3 gap-x-3 gap-y-1">
                  <span className="text-primary">● Agent</span>
                  <span className="text-brand-blue">● Project</span>
                  <span className="text-success">● Task</span>
                  <span className="text-brand-violet">● Goal</span>
                  <span className="text-primary">● Brain Doc</span>
                  <span className="text-brand-pink">● Decision</span>
                </div>
              </div>
            </div>

            {/* Selected Node Triples & Link/Unlink Inspector (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              {selectedNode ? (
                <div className="p-5 rounded-xl bg-surface border border-border space-y-4 text-xs">
                  <div className="flex items-start justify-between pb-3 border-b border-border">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-primary">
                        {selectedNode.type} NODE
                      </span>
                      <h3 className="text-sm font-bold text-text mt-0.5">
                        {selectedNode.label}
                      </h3>
                    </div>
                    <button
                      onClick={() => setSelectedNodeId(null)}
                      className="text-text-muted hover:text-text"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-mono text-text-muted block">
                        CONNECTED RELATIONAL TRIPLES ({nodeEdges.length})
                      </span>
                      <button
                        onClick={() => {
                          setLinkSourceId(selectedNode.id);
                          setIsLinking(true);
                        }}
                        className="text-[10px] text-primary hover:underline flex items-center gap-1 font-mono"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Link to...</span>
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[380px] overflow-y-auto">
                      {nodeEdges.length === 0 ? (
                        <p className="text-text-muted text-[11px]">No explicit edges connected.</p>
                      ) : (
                        nodeEdges.map((edge, idx) => {
                          const srcId = edge.src || edge.source;
                          const dstId = edge.dst || edge.target;
                          const rel = edge.rel || edge.predicate;

                          const srcNode = graphNodes.find((n) => n.id === srcId);
                          const tgtNode = graphNodes.find((n) => n.id === dstId);

                          return (
                            <div
                              key={edge.id || `inspect_edge_${idx}`}
                              className="p-2.5 rounded-lg bg-surface-2 border border-border space-y-1 font-mono text-[11px] relative group"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="text-text font-semibold truncate">
                                  {srcNode?.label || srcId}
                                </div>
                                <button
                                  onClick={() => handleDeleteEdge(edge)}
                                  className="text-text-muted hover:text-danger transition-colors p-0.5"
                                  title="Delete edge relation"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="text-primary flex items-center gap-1.5 text-[10px]">
                                <ArrowRight className="w-3 h-3" />
                                <span>:{String(rel).toUpperCase()} →</span>
                              </div>

                              <div className="text-text font-semibold truncate">
                                {tgtNode?.label || dstId}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border">
                    <span className="text-[10px] text-text-muted font-mono">
                      Synchronized with Supabase cortex_edges.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center rounded-xl bg-surface border border-border text-xs text-text-muted space-y-2">
                  <Share2 className="w-8 h-8 text-text-muted/40 mx-auto" />
                  <p>Click on any node in the canvas to inspect its relationships, link to other nodes, or delete edges.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Link Nodes Modal */}
      {isLinking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-surface border border-border rounded-xl shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                <LinkIcon className="w-4 h-4 text-primary" />
                <span>Create Typed Graph Edge</span>
              </h2>
              <button
                onClick={() => {
                  setIsLinking(false);
                  setLinkError(null);
                }}
                className="text-text-muted hover:text-text"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {linkError && (
              <div className="p-2.5 rounded-lg bg-danger/10 border border-danger/30 text-danger text-[11px]">
                {linkError}
              </div>
            )}

            <form onSubmit={handleCreateEdge} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  SOURCE NODE (SUBJECT)
                </label>
                <select
                  required
                  value={linkSourceId}
                  onChange={(e) => setLinkSourceId(e.target.value)}
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-2 text-xs text-text focus:outline-none focus:border-primary"
                >
                  <option value="">-- Choose source node --</option>
                  {graphNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      [{n.type.toUpperCase()}] {n.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  RELATIONSHIP PREDICATE (REL)
                </label>
                <select
                  required
                  value={linkRel}
                  onChange={(e) => setLinkRel(e.target.value as EdgeRelName)}
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-2 text-xs text-text font-mono focus:outline-none focus:border-primary"
                >
                  {RELATIONSHIP_TYPES.map((r) => (
                    <option key={r.id} value={r.id}>
                      :{r.label} — {r.desc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-text-muted mb-1">
                  TARGET NODE (OBJECT)
                </label>
                <select
                  required
                  value={linkTargetId}
                  onChange={(e) => setLinkTargetId(e.target.value)}
                  className="w-full bg-surface-2 border border-border rounded-lg px-3 py-2 text-xs text-text focus:outline-none focus:border-primary"
                >
                  <option value="">-- Choose target node --</option>
                  {graphNodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      [{n.type.toUpperCase()}] {n.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsLinking(false)}
                  className="px-3 py-1.5 text-text-muted hover:text-text hover:bg-surface-2 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingLink}
                  className="px-4 py-1.5 bg-primary hover:bg-primary/90 text-surface-bg font-semibold rounded-lg disabled:opacity-50"
                >
                  {isSubmittingLink ? 'Linking...' : 'Link Nodes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
