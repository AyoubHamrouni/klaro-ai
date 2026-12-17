import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MindMapProps {
  mindmapData: string;
  mode?: "inline" | "expanded";
}

interface TreeNode {
  label: string;
  children: TreeNode[];
}

function cleanMindmapData(data: string) {
  return data.replace(/```(?:mermaid)?/gi, "").replace(/```/g, "").trim();
}

function parseMindmapTree(data: string): TreeNode {
  const root: TreeNode = { label: "Main Topic", children: [] };
  const stack: Array<{ depth: number; node: TreeNode }> = [{ depth: -1, node: root }];
  let rootAssigned = false;

  const lines = cleanMindmapData(data)
    .split(/\r?\n/)
    .map((l) => l.replace(/\t/g, "  "))
    .filter((l) => l.trim() && l.trim() !== "mindmap");

  for (const line of lines) {
    const depth = Math.max(0, Math.floor((line.match(/^ */)?.[0].length ?? 0) / 2));
    const label = line.trim()
      .replace(/^root\(\(/i, "").replace(/^\(\(/, "").replace(/\)\)$/, "")
      .replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/`(.+?)`/g, "$1")
      .trim();
    if (!label) continue;
    if (depth === 1 && !rootAssigned) {
      root.label = label; rootAssigned = true;
      stack.length = 1; stack[0] = { depth, node: root };
      continue;
    }
    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
    const parent = stack[stack.length - 1].node;
    const child: TreeNode = { label, children: [] };
    parent.children.push(child);
    stack.push({ depth, node: child });
  }
  return root;
}

function buildOutline(root: TreeNode) {
  const lines = [root.label];
  root.children.forEach((b) => {
    lines.push(`- ${b.label}`);
    b.children.forEach((d) => lines.push(`  - ${d.label}`));
  });
  return lines.join("\n");
}

// Pastel colors matching the reference image
const NODE_COLORS = [
  { fill: "#fde68a", text: "#78350f" }, // yellow
  { fill: "#c4b5fd", text: "#4c1d95" }, // purple
  { fill: "#86efac", text: "#14532d" }, // green
  { fill: "#93c5fd", text: "#1e3a5f" }, // blue
  { fill: "#fca5a5", text: "#7f1d1d" }, // rose
  { fill: "#6ee7b7", text: "#064e3b" }, // teal
  { fill: "#fdba74", text: "#7c2d12" }, // orange
  { fill: "#f9a8d4", text: "#831843" }, // pink
];

// Wrap long label text into lines
function wrapLabel(label: string, maxChars = 12): string[] {
  const words = label.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > maxChars) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = (current + " " + word).trim();
    }
  }
  if (current) lines.push(current.trim());
  return lines.slice(0, 3);
}

export function MindMap({ mindmapData, mode = "inline" }: MindMapProps) {
  const tree = useMemo(() => parseMindmapTree(mindmapData), [mindmapData]);
  const [activeBranch, setActiveBranch] = useState<number | null>(null);
  const outline = useMemo(() => buildOutline(tree), [tree]);

  const downloadOutline = () => {
    const blob = new Blob([outline], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "concept-map.txt"; a.click();
    URL.revokeObjectURL(url);
  };

  const branches = tree.children.slice(0, 8);
  const count = branches.length;

  // SVG layout constants
  const CX = 260;   // center x
  const CY = 220;   // center y
  const R_CENTER = 70;   // center circle radius
  const R_BRANCH = 48;   // branch circle radius
  const R_ORBIT  = 165;  // distance from center to branch center
  const R_DETAIL = 30;   // detail node radius
  const R_DETAIL_ORBIT = 90; // distance from branch to detail

  const SVG_W = 520;
  const SVG_H = 440;

  return (
    <div className="flex flex-col h-full gap-2">
      {/* toolbar */}
      <div className="flex items-center justify-between shrink-0">
        <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">
          {count} branch{count !== 1 ? "es" : ""}
        </p>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg"
            onClick={() => setActiveBranch(null)} title="Reset">
            <RotateCcw className="w-3.5 h-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg"
            onClick={downloadOutline} title="Download">
            <Download className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* SVG radial map */}
      <div className="flex-1 min-h-0 relative overflow-hidden">
        <svg
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          className="w-full h-full"
          style={{ overflow: "visible" }}
        >
          {branches.map((branch, i) => {
            const angle = (2 * Math.PI * i) / count - Math.PI / 2;
            const bx = CX + R_ORBIT * Math.cos(angle);
            const by = CY + R_ORBIT * Math.sin(angle);
            const color = NODE_COLORS[i % NODE_COLORS.length];
            const isActive = activeBranch === i;
            const lines = wrapLabel(branch.label);

            // line from center edge to branch edge
            const lx1 = CX + R_CENTER * Math.cos(angle);
            const ly1 = CY + R_CENTER * Math.sin(angle);
            const lx2 = bx - R_BRANCH * Math.cos(angle);
            const ly2 = by - R_BRANCH * Math.sin(angle);

            return (
              <g key={branch.label}>
                {/* connector line */}
                <motion.line
                  x1={lx1} y1={ly1} x2={lx2} y2={ly2}
                  stroke={isActive ? color.fill : "rgba(255,255,255,0.15)"}
                  strokeWidth={isActive ? 2.5 : 1.5}
                  strokeDasharray={isActive ? "none" : "4 3"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.06 }}
                />

                {/* arrowhead */}
                <motion.polygon
                  points={`0,-4 6,0 0,4`}
                  fill={isActive ? color.fill : "rgba(255,255,255,0.25)"}
                  transform={`translate(${lx2},${ly2}) rotate(${(angle * 180) / Math.PI})`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.06 + 0.1 }}
                />

                {/* branch circle */}
                <motion.circle
                  cx={bx} cy={by} r={R_BRANCH}
                  fill={isActive ? color.fill : color.fill + "99"}
                  stroke={isActive ? color.fill : "transparent"}
                  strokeWidth={2}
                  style={{ cursor: "pointer", filter: isActive ? `drop-shadow(0 0 10px ${color.fill}88)` : "none" }}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.07, type: "spring", stiffness: 200, damping: 15 }}
                  onClick={() => setActiveBranch(isActive ? null : i)}
                />

                {/* branch label */}
                <motion.text
                  x={bx} y={by - (lines.length - 1) * 7}
                  textAnchor="middle"
                  fontSize={11}
                  fontWeight="800"
                  fill={color.text}
                  style={{ cursor: "pointer", pointerEvents: "none" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.07 + 0.1 }}
                >
                  {lines.map((ln, li) => (
                    <tspan key={li} x={bx} dy={li === 0 ? 0 : 14}>{ln}</tspan>
                  ))}
                </motion.text>

                {/* detail nodes when branch is active */}
                <AnimatePresence>
                  {isActive && branch.children.slice(0, 4).map((detail, di) => {
                    const dCount = Math.min(branch.children.length, 4);
                    const spread = Math.PI * 0.7;
                    const dAngle = angle + spread * (di / Math.max(dCount - 1, 1) - 0.5);
                    const dx = bx + R_DETAIL_ORBIT * Math.cos(dAngle);
                    const dy = by + R_DETAIL_ORBIT * Math.sin(dAngle);
                    const dlx1 = bx + R_BRANCH * Math.cos(dAngle);
                    const dly1 = by + R_BRANCH * Math.sin(dAngle);
                    const dlx2 = dx - R_DETAIL * Math.cos(dAngle);
                    const dly2 = dy - R_DETAIL * Math.sin(dAngle);
                    const dLines = wrapLabel(detail.label, 10);

                    return (
                      <g key={detail.label}>
                        <motion.line
                          x1={dlx1} y1={dly1} x2={dlx2} y2={dly2}
                          stroke={color.fill + "88"} strokeWidth={1.5}
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ delay: di * 0.05 }}
                        />
                        <motion.circle
                          cx={dx} cy={dy} r={R_DETAIL}
                          fill={color.fill + "55"}
                          stroke={color.fill + "aa"}
                          strokeWidth={1.5}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ delay: di * 0.06, type: "spring", stiffness: 250, damping: 18 }}
                        />
                        <motion.text
                          x={dx} y={dy - (dLines.length - 1) * 5}
                          textAnchor="middle"
                          fontSize={9}
                          fontWeight="700"
                          fill={color.text}
                          style={{ pointerEvents: "none" }}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: di * 0.06 + 0.1 }}
                        >
                          {dLines.map((ln, li) => (
                            <tspan key={li} x={dx} dy={li === 0 ? 0 : 11}>{ln}</tspan>
                          ))}
                        </motion.text>
                      </g>
                    );
                  })}
                </AnimatePresence>
              </g>
            );
          })}

          {/* center circle */}
          <motion.circle
            cx={CX} cy={CY} r={R_CENTER}
            fill="#1e1b4b"
            stroke="rgba(139,92,246,0.5)"
            strokeWidth={3}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 180, damping: 14 }}
            style={{ filter: "drop-shadow(0 0 16px rgba(139,92,246,0.4))" }}
          />
          <motion.text
            x={CX} y={CY}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={12}
            fontWeight="900"
            fill="white"
            style={{ pointerEvents: "none" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {wrapLabel(tree.label, 11).map((ln, li, arr) => (
              <tspan
                key={li}
                x={CX}
                dy={li === 0 ? -(arr.length - 1) * 7 : 14}
              >
                {ln}
              </tspan>
            ))}
          </motion.text>
        </svg>
      </div>

      {/* hint */}
      <p className="text-[10px] text-muted-foreground text-center shrink-0 pb-1">
        Click a branch to reveal its details
      </p>
    </div>
  );
}
