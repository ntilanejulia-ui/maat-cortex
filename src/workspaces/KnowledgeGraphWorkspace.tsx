import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import { GraphNode, GraphEdge } from '../types';
import {
  Share2,
  Search,
  Filter,
  Plus,
  ArrowRight,
  Bot,
  FolderGit2,
  CheckSquare,
  Target,
  Scale,
  BrainCircuit,
  Boxes,
  X,
} from 'lucide-react';

export const KnowledgeGraphWorkspace: React.FC = () => {
  const {
    graphNodes,
    graphEdges,
    setActiveWorkspace,
  } = useCortex();

  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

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
      (e) => e.source === selectedNodeId || e.target === selectedNodeId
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
      if (node.id.includes('desmond') || node.id.includes('nexus')) {
        coords[node.id] = { x: centerX, y: centerY - (node.id.includes('desmond') ? 60 : 0) };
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

  const nodeColor = (type: GraphNode['type']) => {
    switch (type) {
      case 'agent':
        return { bg: 'fill-amber-500/20 stroke-amber-400', text: 'text-amber-300' };
      case 'project':
        return { bg: 'fill-blue-500/20 stroke-blue-400', text: 'text-blue-300' };
      case 'task':
        return { bg: 'fill-emerald-500/20 stroke-emerald-400', text: 'text-emerald-300' };
      case 'goal':
        return { bg: 'fill-purple-500/20 stroke-purple-400', text: 'text-purple-300' };
      case 'decision':
        return { bg: 'fill-rose-500/20 stroke-rose-400', text: 'text-rose-300' };
      case 'document':
        return { bg: 'fill-cyan-500/20 stroke-cyan-400', text: 'text-cyan-300' };
      default:
        return { bg: 'fill-slate-700 stroke-slate-500', text: 'text-slate-300' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span>Relational Intelligence</span>
            <span aria-hidden="true">·</span>
            <span>Subject → Predicate → Object Triples</span>
            <span aria-hidden="true">·</span>
            <span className="text-amber-400 font-mono">Neo4j Compatible Schema</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 mt-1 flex items-center gap-2">
            <Share2 className="w-6 h-6 text-amber-400" />
            Organizational Knowledge Graph
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          <span>Nodes: <strong className="text-amber-400">{graphNodes.length}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Relationships: <strong className="text-amber-400">{graphEdges.length}</strong></span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {['all', 'agent', 'project', 'task', 'goal', 'document', 'decision'].map((tp) => (
            <button
              key={tp}
              onClick={() => setSelectedType(tp)}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap capitalize transition-colors ${
                selectedType === tp
                  ? 'bg-amber-500/15 text-amber-300 font-semibold border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
              }`}
            >
              {tp === 'all' ? 'All Entities' : tp}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search graph nodes..."
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-400"
          />
        </div>
      </div>

      {/* Graph Visual Canvas & Node Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive SVG Canvas (8 cols) */}
        <div className="lg:col-span-8 rounded-xl bg-slate-950 border border-slate-800 p-4 relative overflow-hidden min-h-[560px] flex items-center justify-center">
          <svg className="w-full h-[520px]" viewBox="0 0 800 560">
            {/* Draw Edges */}
            {graphEdges.map((edge) => {
              const src = nodePositions[edge.source];
              const tgt = nodePositions[edge.target];
              if (!src || !tgt) return null;

              const isHighlighted =
                selectedNodeId === edge.source || selectedNodeId === edge.target;

              return (
                <g key={edge.id}>
                  <line
                    x1={src.x}
                    y1={src.y}
                    x2={tgt.x}
                    y2={tgt.y}
                    stroke={isHighlighted ? '#e5b869' : '#334155'}
                    strokeWidth={isHighlighted ? 2 : 1}
                    strokeDasharray={isHighlighted ? 'none' : '4 4'}
                    opacity={isHighlighted ? 0.9 : 0.4}
                  />
                  {isHighlighted && (
                    <text
                      x={(src.x + tgt.x) / 2}
                      y={(src.y + tgt.y) / 2 - 4}
                      fill="#e5b869"
                      fontSize="9"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      {edge.predicate}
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
                    fill={isSelected ? '#f3d89a' : '#cbd5e1'}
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
          <div className="absolute bottom-4 left-4 p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-[10px] space-y-1 backdrop-blur-xs">
            <span className="font-mono text-slate-400 block mb-1">LEGEND</span>
            <div className="grid grid-cols-3 gap-x-3 gap-y-1">
              <span className="text-amber-400">● Agent</span>
              <span className="text-blue-400">● Project</span>
              <span className="text-emerald-400">● Task</span>
              <span className="text-purple-400">● Goal</span>
              <span className="text-cyan-400">● Brain Doc</span>
              <span className="text-rose-400">● Decision</span>
            </div>
          </div>
        </div>

        {/* Selected Node Triples & Cross-References (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          {selectedNode ? (
            <div className="p-5 rounded-xl bg-slate-900/80 border border-slate-800/80 space-y-4 text-xs">
              <div className="flex items-start justify-between pb-3 border-b border-slate-800">
                <div>
                  <span className="font-mono text-[10px] uppercase text-amber-400">
                    {selectedNode.type} NODE
                  </span>
                  <h3 className="text-sm font-bold text-slate-100 mt-0.5">
                    {selectedNode.label}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedNodeId(null)}
                  className="text-slate-400 hover:text-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <span className="text-[11px] font-mono text-slate-400 block mb-2">
                  CONNECTED RELATIONAL TRIPLES ({nodeEdges.length})
                </span>

                <div className="space-y-2">
                  {nodeEdges.length === 0 ? (
                    <p className="text-slate-500">No explicit triples connected.</p>
                  ) : (
                    nodeEdges.map((edge) => {
                      const srcNode = graphNodes.find((n) => n.id === edge.source);
                      const tgtNode = graphNodes.find((n) => n.id === edge.target);

                      return (
                        <div
                          key={edge.id}
                          className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 space-y-1 font-mono text-[11px]"
                        >
                          <div className="text-slate-300 font-semibold truncate">
                            {srcNode?.label || edge.source}
                          </div>
                          <div className="text-amber-400 flex items-center gap-1.5 text-[10px]">
                            <ArrowRight className="w-3 h-3" />
                            <span>:{edge.predicate.toUpperCase()} →</span>
                          </div>
                          <div className="text-slate-300 font-semibold truncate">
                            {tgtNode?.label || edge.target}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800">
                <span className="text-[10px] text-slate-500 font-mono">
                  Export ready: Cypher & RDF schema synchronized.
                </span>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 space-y-2">
              <Share2 className="w-8 h-8 text-slate-600 mx-auto" />
              <p>Click on any node in the canvas to inspect its connected subject-predicate-object relationships.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
