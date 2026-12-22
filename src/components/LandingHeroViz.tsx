import { motion } from 'framer-motion';
import { useState } from 'react';

interface GraphNode {
  id: string;
  label: string;
  sublabel: string;
  col: 0 | 1 | 2;
  y: number;
}

const NODES: GraphNode[] = [
  { id: 'dbms', label: 'DBMS', sublabel: 'Second Year', col: 0, y: 54 },
  { id: 'os', label: 'Operating Systems', sublabel: 'Third Year', col: 0, y: 142 },
  { id: 'se', label: 'Software Eng.', sublabel: 'Third Year', col: 0, y: 230 },
  { id: 'cloud', label: 'Cloud Computing', sublabel: 'Fourth Year', col: 0, y: 318 },
  { id: 'ai', label: 'AI & ML', sublabel: 'TY / FY Tracks', col: 0, y: 406 },

  { id: 'sql', label: 'SQL & Modeling', sublabel: 'Verified Pending', col: 1, y: 74 },
  { id: 'linux', label: 'Linux & Shell', sublabel: 'Partial Overlap', col: 1, y: 158 },
  { id: 'git', label: 'Git & CI/CD', sublabel: 'Unverified Lab', col: 1, y: 242 },
  { id: 'docker', label: 'Docker & K8s', sublabel: 'Proposed Lab', col: 1, y: 326 },
  { id: 'rag', label: 'Python ML & RAG', sublabel: 'Reference Topic', col: 1, y: 410 },

  { id: 'sde', label: 'Software Engineer', sublabel: 'Graduate Ref.', col: 2, y: 98 },
  { id: 'de', label: 'Data Engineer', sublabel: 'Early-Career Ref.', col: 2, y: 212 },
  { id: 'devops', label: 'Cloud / DevOps', sublabel: 'Experienced Ref.', col: 2, y: 326 },
  { id: 'aiml', label: 'AI / ML Engineer', sublabel: 'Portal Reference', col: 2, y: 414 },
];

const EDGES: Array<{ from: string; to: string }> = [
  { from: 'dbms', to: 'sql' },
  { from: 'os', to: 'linux' },
  { from: 'se', to: 'git' },
  { from: 'cloud', to: 'docker' },
  { from: 'ai', to: 'rag' },
  { from: 'os', to: 'docker' },
  { from: 'sql', to: 'de' },
  { from: 'sql', to: 'sde' },
  { from: 'linux', to: 'devops' },
  { from: 'git', to: 'sde' },
  { from: 'git', to: 'devops' },
  { from: 'docker', to: 'devops' },
  { from: 'docker', to: 'sde' },
  { from: 'rag', to: 'aiml' },
];

const COL_X: Record<0 | 1 | 2, number> = {
  0: 24,
  1: 236,
  2: 448,
};

const NODE_W = 160;
const NODE_H = 48;

export function LandingHeroViz() {
  const [selectedId, setSelectedId] = useState<string>('cloud');

  const nodeMap = new Map(NODES.map((n) => [n.id, n]));

  const isEdgeActive = (from: string, to: string) => {
    if (!selectedId) return false;
    if (from === selectedId || to === selectedId) return true;
    // Also highlight 2-hop chain from selected subject or role
    const forward = EDGES.filter((e) => e.from === selectedId).map((e) => e.to);
    if (forward.includes(from)) return true;
    const backward = EDGES.filter((e) => e.to === selectedId).map((e) => e.from);
    if (backward.includes(to)) return true;
    return false;
  };

  const isNodeHighlighted = (id: string) => {
    if (id === selectedId) return true;
    return EDGES.some((e) => isEdgeActive(e.from, e.to) && (e.from === id || e.to === id));
  };

  const selectedNode = nodeMap.get(selectedId);

  return (
    <div className="rounded-xl border border-[#88BDBC]/25 bg-[#0C2125]/90 p-5 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#88BDBC]/15 text-xs text-[#C7D7D5]">
        <span className="font-medium tracking-wide">
          Curriculum-to-Career Mapping Model
        </span>
        <span className="text-[#88BDBC] font-mono tabular-nums">
          Click any node
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-3 pb-1 text-[11px] font-medium text-[#88BDBC]/85">
        <span className="pl-2">Academic Subjects</span>
        <span className="pl-4">Industry Skills</span>
        <span className="pl-6">Career Pathways</span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 632 470"
          className="w-full h-auto min-w-[460px]"
          role="img"
          aria-label="Interactive diagram connecting MSU CSE academic subjects to industry skills and career pathways"
        >
          {/* Connection curves */}
          {EDGES.map((edge, idx) => {
            const src = nodeMap.get(edge.from);
            const tgt = nodeMap.get(edge.to);
            if (!src || !tgt) return null;

            const x1 = COL_X[src.col] + NODE_W;
            const y1 = src.y + NODE_H / 2;
            const x2 = COL_X[tgt.col];
            const y2 = tgt.y + NODE_H / 2;
            const mx = (x1 + x2) / 2;
            const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
            const active = isEdgeActive(edge.from, edge.to);

            return (
              <motion.path
                key={`${edge.from}-${edge.to}`}
                d={d}
                fill="none"
                stroke={active ? '#88BDBC' : '#254E58'}
                strokeWidth={active ? 2.2 : 1.25}
                strokeOpacity={active ? 0.95 : 0.45}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: active ? 0.95 : 0.45 }}
                transition={{
                  duration: 0.7,
                  delay: Math.min(idx * 0.03, 0.35),
                  ease: [0.16, 1, 0.3, 1],
                }}
              />
            );
          })}

          {/* Nodes */}
          {NODES.map((node) => {
            const x = COL_X[node.col];
            const highlighted = isNodeHighlighted(node.id);
            const isSelected = node.id === selectedId;

            return (
              <g
                key={node.id}
                transform={`translate(${x}, ${node.y})`}
                onClick={() => setSelectedId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(node.id);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`${node.label} — ${node.sublabel}`}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx="7"
                  fill={isSelected ? '#254E58' : highlighted ? '#16383F' : '#10292E'}
                  stroke={isSelected ? '#88BDBC' : highlighted ? '#88BDBC' : '#254E58'}
                  strokeOpacity={isSelected ? 1 : highlighted ? 0.55 : 0.65}
                  strokeWidth={isSelected ? 1.75 : 1}
                />
                <text
                  x="12"
                  y="21"
                  fill={highlighted ? '#FFFFFF' : '#B7CBC8'}
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="Manrope, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x="12"
                  y="37"
                  fill={highlighted ? '#88BDBC' : '#7D9592'}
                  fontSize="10.5"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedNode && (
        <div className="mt-3 pt-3 border-t border-[#88BDBC]/15 flex flex-wrap items-center justify-between gap-2 text-xs text-[#C7D7D5]">
          <span>
            Selected: <strong className="text-white font-semibold">{selectedNode.label}</strong> ·{' '}
            {selectedNode.sublabel}
          </span>
          <span className="text-[#9AB4B1]">
            Illustrative preliminary pathways (pending syllabus PDF verification)
          </span>
        </div>
      )}
    </div>
  );
}
