import React, { useMemo, useState } from 'react';
import { Bookmark, Check, Info } from 'lucide-react';
import { DiagramBlueprint, DiagramNode } from '../types/medhixa';

interface DiagramRendererProps {
  diagram: DiagramBlueprint;
  onSaveVisual?: (diagram: DiagramBlueprint) => void;
  compact?: boolean;
}

const ROLE_STYLES: Record<
  DiagramNode['role'],
  { fill: string; stroke: string; text: string; subtext: string }
> = {
  core: { fill: '#EEF2FF', stroke: '#4F46E5', text: '#1E1B4B', subtext: '#4338CA' },
  input: { fill: '#F0FDFA', stroke: '#0D9488', text: '#134E4A', subtext: '#0F766E' },
  process: { fill: '#FFFFFF', stroke: '#64748B', text: '#0F172A', subtext: '#475569' },
  output: { fill: '#F0FDF4', stroke: '#16A34A', text: '#14532D', subtext: '#15803D' },
  warning: { fill: '#FFFBEB', stroke: '#D97706', text: '#78350F', subtext: '#B45309' },
  highlight: { fill: '#F5F3FF', stroke: '#7C3AED', text: '#3B0764', subtext: '#6D28D9' },
};

export const DiagramRenderer: React.FC<DiagramRendererProps> = ({
  diagram,
  onSaveVisual,
  compact = false,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [savedFlag, setSavedFlag] = useState(false);

  const layout = useMemo(() => {
    const nodes = diagram.nodes.slice(0, 6);
    const count = nodes.length || 1;
    const width = 760;
    const height = compact ? 250 : 300;
    const boxW = 152;
    const boxH = 60;

    const positioned = nodes.map((node, idx) => {
      if (diagram.diagramType === 'mindmap' && count >= 3) {
        if (idx === 0) {
          return { ...node, cx: width / 2, cy: height / 2, w: 170, h: 66 };
        }
        const angle = ((idx - 1) / (count - 1)) * Math.PI * 2 - Math.PI / 2;
        const rx = 240;
        const ry = 92;
        return {
          ...node,
          cx: width / 2 + Math.cos(angle) * rx,
          cy: height / 2 + Math.sin(angle) * ry,
          w: boxW,
          h: 56,
        };
      }

      if (diagram.diagramType === 'system' && count === 4) {
        const coords = [
          { cx: 145, cy: 82 },
          { cx: 615, cy: 82 },
          { cx: 145, cy: height - 76 },
          { cx: 615, cy: height - 76 },
        ];
        return { ...node, cx: coords[idx].cx, cy: coords[idx].cy, w: 176, h: 62 };
      }

      // Clean horizontal or 2-row flow
      if (count <= 4) {
        const margin = 95;
        const span = width - margin * 2;
        const cx = count === 1 ? width / 2 : margin + (idx / (count - 1)) * span;
        const cy = height / 2 + (idx % 2 === 1 && count > 2 ? 12 : -8);
        return { ...node, cx, cy, w: Math.min(boxW, count === 4 ? 146 : 168), h: boxH };
      }

      const cols = Math.ceil(count / 2);
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      const colSpan = width - 190;
      const cx = cols === 1 ? width / 2 : 95 + (col / (cols - 1)) * colSpan;
      const cy = row === 0 ? 78 : height - 74;
      return { ...node, cx, cy, w: 150, h: 56 };
    });

    const map = new Map(positioned.map((n) => [n.id, n]));
    return { width, height, positioned, map };
  }, [diagram, compact]);

  const selectedNode = layout.positioned.find((n) => n.id === selectedNodeId);

  const handleSave = () => {
    if (!onSaveVisual) return;
    onSaveVisual(diagram);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2000);
  };

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC]">
        <div>
          <p className="text-xs font-medium text-[#4F46E5] capitalize">
            {diagram.diagramType} schematic
          </p>
          <h4 className="text-sm font-semibold text-[#0F172A]">{diagram.title}</h4>
        </div>
        {onSaveVisual && (
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:border-[#4F46E5] hover:text-[#4F46E5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {savedFlag ? <Check className="w-3.5 h-3.5 text-[#0D9488]" /> : <Bookmark className="w-3.5 h-3.5" />}
            {savedFlag ? 'Saved to Visuals' : 'Save Visual'}
          </button>
        )}
      </div>

      <div className="p-3 bg-white">
        <svg
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          className="w-full h-auto select-none"
          role="img"
          aria-label={diagram.title}
        >
          <defs>
            <marker
              id="medhixa-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="#64748B" />
            </marker>
          </defs>

          {/* Subtle grid backdrop */}
          <pattern id="medhixa-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#F1F5F9" strokeWidth="1" />
          </pattern>
          <rect width={layout.width} height={layout.height} fill="url(#medhixa-grid)" rx="8" />

          {/* Edges */}
          {diagram.edges.map((edge, idx) => {
            const from = layout.map.get(edge.from);
            const to = layout.map.get(edge.to);
            if (!from || !to) return null;

            const dx = to.cx - from.cx;
            const dy = to.cy - from.cy;
            const dist = Math.hypot(dx, dy) || 1;
            const ux = dx / dist;
            const uy = dy / dist;

            const startX = from.cx + ux * (from.w / 2 + 4);
            const startY = from.cy + uy * (from.h / 2 + 4);
            const endX = to.cx - ux * (to.w / 2 + 8);
            const endY = to.cy - uy * (to.h / 2 + 8);
            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2;

            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={startX}
                  y1={startY}
                  x2={endX}
                  y2={endY}
                  stroke="#94A3B8"
                  strokeWidth="1.75"
                  markerEnd="url(#medhixa-arrow)"
                />
                {edge.label && (
                  <g transform={`translate(${midX}, ${midY})`}>
                    <rect
                      x={-Math.min(54, edge.label.length * 3.4 + 8)}
                      y={-10}
                      width={Math.min(108, edge.label.length * 6.8 + 16)}
                      height={19}
                      rx={5}
                      fill="#FFFFFF"
                      stroke="#E2E8F0"
                    />
                    <text
                      textAnchor="middle"
                      y={3}
                      fontSize="10"
                      fontWeight="500"
                      fill="#475569"
                    >
                      {edge.label.length > 16 ? `${edge.label.slice(0, 15)}…` : edge.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {layout.positioned.map((node) => {
            const palette = ROLE_STYLES[node.role] || ROLE_STYLES.process;
            const isSelected = selectedNodeId === node.id;
            const label = node.label.length > 21 ? `${node.label.slice(0, 20)}…` : node.label;
            const sub = node.sublabel
              ? node.sublabel.length > 24
                ? `${node.sublabel.slice(0, 23)}…`
                : node.sublabel
              : '';

            return (
              <g
                key={node.id}
                transform={`translate(${node.cx - node.w / 2}, ${node.cy - node.h / 2})`}
                onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                className="cursor-pointer"
              >
                <rect
                  width={node.w}
                  height={node.h}
                  rx={10}
                  fill={palette.fill}
                  stroke={isSelected ? '#4F46E5' : palette.stroke}
                  strokeWidth={isSelected ? 2.5 : 1.5}
                />
                <text
                  x={node.w / 2}
                  y={sub ? node.h / 2 - 4 : node.h / 2 + 4}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill={palette.text}
                >
                  {label}
                </text>
                {sub && (
                  <text
                    x={node.w / 2}
                    y={node.h / 2 + 14}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill={palette.subtext}
                  >
                    {sub}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {selectedNode && (
          <div className="mt-2 px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] flex items-center justify-between gap-3">
            <div>
              <span className="font-semibold">{selectedNode.label}</span>
              {selectedNode.sublabel && (
                <span className="text-[#64748B]"> — {selectedNode.sublabel}</span>
              )}
            </div>
            <span className="text-[#64748B] capitalize shrink-0">Role: {selectedNode.role}</span>
          </div>
        )}
      </div>

      <div className="px-4 py-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
        <span>{diagram.caption}</span>
        {diagram.safetyNote && (
          <span className="inline-flex items-center gap-1 text-[#B45309]">
            <Info className="w-3.5 h-3.5 shrink-0" />
            {diagram.safetyNote}
          </span>
        )}
      </div>
    </div>
  );
};
