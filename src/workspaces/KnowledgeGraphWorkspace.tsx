import React, { useState, useMemo } from 'react';
import { useCortex } from '../context/CortexStore';
import { GraphNode } from '../types';
import {
  Share2,
  Search,
  ArrowRight,
  X,
} from 'lucide-react';

export const KnowledgeGraphWorkspace: React.FC = () => {
  const {
    graphNodes,
    graphEdges,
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

  return (
    <div className="space-y-6">
      {/* Workspace Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-border">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <span>Relational Intelligence</span>
            <span aria-hidden="true">·</span>
            <span>Subject → Predicate → Object Triples</span>
            <span aria-hidden="true">·</span>
            <span className="text-primary font-mono">Neo4j Compatible Schema</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-text mt-1 flex items-center gap-2">
            <Share2 className="w-6 h-6 text-primary" />
            Organizational Knowledge Graph
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-text-muted bg-surface px-3 py-1.5 rounded-lg border border-border">
          <span>Nodes: <strong className="text-primary">{graphNodes.length}</strong></span>
          <span aria-hidden="true">·</span>
          <span>Relationships: <strong className="text-primary">{graphEdges.length}</strong></span>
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
              {['all', 'agent', 'project', 'task', 'goal', 'document', 'decision'].map((tp) => (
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
                <span className="font-mono text-text-muted block mb-1">LEGEND</span>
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

            {/* Selected Node Triples & Cross-References (4 cols) */}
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
                    <span className="text-[11px] font-mono text-text-muted block mb-2">
                      CONNECTED RELATIONAL TRIPLES ({nodeEdges.length})
                    </span>

                    <div className="space-y-2">
                      {nodeEdges.length === 0 ? (
                        <p className="text-text-muted">No explicit triples connected.</p>
                      ) : (
                        nodeEdges.map((edge) => {
                          const srcNode = graphNodes.find((n) => n.id === edge.source);
                          const tgtNode = graphNodes.find((n) => n.id === edge.target);

                          return (
                            <div
                              key={edge.id}
                              className="p-2.5 rounded-lg bg-surface-2 border border-border space-y-1 font-mono text-[11px]"
                            >
                              <div className="text-text font-semibold truncate">
                                {srcNode?.label || edge.source}
                              </div>
                              <div className="text-primary flex items-center gap-1.5 text-[10px]">
                                <ArrowRight className="w-3 h-3" />
                                <span>:{edge.predicate.toUpperCase()} →</span>
                              </div>
                              <div className="text-text font-semibold truncate">
                                {tgtNode?.label || edge.target}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-border">
                    <span className="text-[10px] text-text-muted font-mono">
                      Export ready: Cypher & RDF schema synchronized.
                    </span>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center rounded-xl bg-surface border border-border text-xs text-text-muted space-y-2">
                  <Share2 className="w-8 h-8 text-text-muted/40 mx-auto" />
                  <p>Click on any node in the canvas to inspect its connected subject-predicate-object relationships.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
