import React, { useMemo, useState } from 'react';
import { ArrowRight, Compass, Layers } from 'lucide-react';
import { LessonExperience, RelatedTopicNode } from '../types/medhixa';

interface ConceptMapViewProps {
  lesson: LessonExperience | null;
  onSelectTopic: (topicTitle: string) => void;
  onSearchNewTopic: (query: string) => void;
}

const RELATION_META: Record<
  RelatedTopicNode['relation'],
  { label: string; fill: string; stroke: string; text: string }
> = {
  prerequisite: { label: 'Prerequisite', fill: '#F0FDFA', stroke: '#0D9488', text: '#134E4A' },
  related: { label: 'Related Concept', fill: '#EEF2FF', stroke: '#4F46E5', text: '#312E81' },
  advanced: { label: 'Advanced Extension', fill: '#F5F3FF', stroke: '#7C3AED', text: '#4C1D95' },
  application: { label: 'Real-World Application', fill: '#FFFBEB', stroke: '#D97706', text: '#78350F' },
};

export const ConceptMapView: React.FC<ConceptMapViewProps> = ({
  lesson,
  onSelectTopic,
  onSearchNewTopic,
}) => {
  const [mapInput, setMapInput] = useState('');
  const [selectedNode, setSelectedNode] = useState<RelatedTopicNode | null>(null);

  const activeTopic = lesson?.title || 'Deadlock in Operating Systems';

  const nodes: RelatedTopicNode[] = useMemo(() => {
    if (lesson && lesson.relatedTopics.length > 0) {
      return lesson.relatedTopics.slice(0, 8);
    }
    return [
      { title: 'Processes vs Threads', relation: 'prerequisite', summary: 'Independent execution units requesting locks.' },
      { title: 'Mutex & Semaphores', relation: 'prerequisite', summary: 'Synchronization primitives for shared data.' },
      { title: 'Banker’s Algorithm', relation: 'related', summary: 'Safe-state avoidance algorithm.' },
      { title: 'Distributed Deadlock Detection', relation: 'advanced', summary: 'Wait-for cycles across clusters.' },
      { title: 'SQL Transaction Lock Managers', relation: 'application', summary: 'Preventing hung database transactions.' },
    ];
  }, [lesson]);

  const width = 820;
  const height = 430;
  const centerX = width / 2;
  const centerY = height / 2;

  const positioned = useMemo(() => {
    return nodes.map((node, idx) => {
      const angle = (idx / Math.max(1, nodes.length)) * Math.PI * 2 - Math.PI / 2;
      const rx = 275;
      const ry = 148;
      return {
        node,
        x: centerX + Math.cos(angle) * rx,
        y: centerY + Math.sin(angle) * ry,
      };
    });
  }, [nodes, centerX, centerY]);

  const handleQuickExplore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mapInput.trim()) return;
    onSearchNewTopic(mapInput.trim());
    setMapInput('');
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-medium text-[#4F46E5] mb-1">Interactive Knowledge Graph</p>
            <h2 className="text-xl font-bold text-[#0F172A]">Concept Connection Map</h2>
            <p className="text-sm text-[#64748B] mt-1">
              Click any connected node to inspect its relationship or launch its personalized learning path.
            </p>
          </div>
          <form onSubmit={handleQuickExplore} className="flex items-center gap-2">
            <input
              type="text"
              value={mapInput}
              onChange={(e) => setMapInput(e.target.value)}
              placeholder="Map another concept..."
              className="px-3 py-2 text-sm rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-[#4F46E5] w-56"
            />
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[#4F46E5] text-white hover:bg-[#4338CA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore
            </button>
          </form>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#64748B] mb-4">
          {Object.entries(RELATION_META).map(([key, meta]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span
                className="w-3 h-3 rounded border"
                style={{ backgroundColor: meta.fill, borderColor: meta.stroke }}
              />
              {meta.label}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-3 overflow-x-auto">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto min-w-[540px]">
              {/* Edges from center to peripheral nodes */}
              {positioned.map(({ node, x, y }, idx) => {
                const meta = RELATION_META[node.relation] || RELATION_META.related;
                return (
                  <g key={`edge-${idx}`}>
                    <line
                      x1={centerX}
                      y1={centerY}
                      x2={x}
                      y2={y}
                      stroke={meta.stroke}
                      strokeWidth="1.75"
                      strokeDasharray={node.relation === 'prerequisite' ? '5 4' : undefined}
                      opacity={0.7}
                    />
                  </g>
                );
              })}

              {/* Center current topic node */}
              <g transform={`translate(${centerX - 102}, ${centerY - 36})`}>
                <rect
                  width={204}
                  height={72}
                  rx={14}
                  fill="#4F46E5"
                  stroke="#312E81"
                  strokeWidth="2"
                />
                <text x={102} y={26} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#E0E7FF">
                  CURRENT TOPIC
                </text>
                <text x={102} y={47} textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF">
                  {activeTopic.length > 24 ? `${activeTopic.slice(0, 23)}…` : activeTopic}
                </text>
              </g>

              {/* Connected nodes */}
              {positioned.map(({ node, x, y }, idx) => {
                const meta = RELATION_META[node.relation] || RELATION_META.related;
                const isSelected = selectedNode?.title === node.title;
                const w = 176;
                const h = 58;
                return (
                  <g
                    key={`node-${idx}`}
                    transform={`translate(${x - w / 2}, ${y - h / 2})`}
                    onClick={() => setSelectedNode(node)}
                    className="cursor-pointer"
                  >
                    <rect
                      width={w}
                      height={h}
                      rx={10}
                      fill={meta.fill}
                      stroke={isSelected ? '#0F172A' : meta.stroke}
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text x={w / 2} y={22} textAnchor="middle" fontSize="10" fontWeight="600" fill={meta.stroke}>
                      {meta.label}
                    </text>
                    <text x={w / 2} y={40} textAnchor="middle" fontSize="12" fontWeight="600" fill={meta.text}>
                      {node.title.length > 22 ? `${node.title.slice(0, 21)}…` : node.title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Node Inspector Panel */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            {selectedNode ? (
              <>
                <div>
                  <p className="text-xs font-medium text-[#4F46E5]">
                    {RELATION_META[selectedNode.relation]?.label}
                  </p>
                  <h3 className="text-lg font-bold text-[#0F172A] mt-1">{selectedNode.title}</h3>
                </div>
                <p className="text-sm text-[#64748B] leading-relaxed">{selectedNode.summary}</p>
                <button
                  type="button"
                  onClick={() => onSelectTopic(selectedNode.title)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-medium hover:bg-[#4338CA] transition-colors cursor-pointer"
                >
                  Learn This Concept
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                  <Compass className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#0F172A]">Select a Connected Node</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  Click any prerequisite, related, advanced, or application node in the graph to inspect why it connects to <span className="font-medium text-[#0F172A]">{activeTopic}</span>.
                </p>
                <div className="pt-2 border-t border-[#E2E8F0] space-y-2">
                  <p className="text-xs font-medium text-[#64748B]">Quick Jump</p>
                  {nodes.slice(0, 4).map((n) => (
                    <button
                      key={n.title}
                      type="button"
                      onClick={() => setSelectedNode(n)}
                      className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-[#EEF2FF] hover:text-[#4F46E5] transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <span className="truncate">{n.title}</span>
                      <Layers className="w-3.5 h-3.5 shrink-0 opacity-60" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
