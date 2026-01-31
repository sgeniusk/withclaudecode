'use client';

import React, { useCallback, useMemo } from 'react';
import ReactFlow, {
  Node,
  Edge,
  useNodesState,
  useEdgesState,
  ConnectionMode,
  Background,
  Controls,
  BackgroundVariant,
  NodeProps,
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { OutlineNode } from '@/types/outline';
import { useOutlineStore } from '@/store/useOutlineStore';
import { useEffect } from 'react';

const HORIZONTAL_SPACING = 280;
const VERTICAL_SPACING = 60;

interface LayoutResult {
  nodes: Node[];
  edges: Edge[];
}

function getSubtreeHeight(node: OutlineNode): number {
  if (node.children.length === 0) return 1;
  return node.children.reduce((sum, child) => sum + getSubtreeHeight(child), 0);
}

function layoutTree(root: OutlineNode): LayoutResult {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  function traverse(
    node: OutlineNode,
    depth: number,
    yOffset: number,
    isRoot: boolean
  ): number {
    const subtreeHeight = getSubtreeHeight(node);
    const nodeY = yOffset + (subtreeHeight * VERTICAL_SPACING) / 2 - VERTICAL_SPACING / 2;

    const colors = [
      { bg: '#3b82f6', text: '#ffffff' },
      { bg: '#f0f9ff', text: '#1e40af', border: '#93c5fd' },
      { bg: '#ffffff', text: '#374151', border: '#d1d5db' },
      { bg: '#f9fafb', text: '#6b7280', border: '#e5e7eb' },
    ];
    const colorIdx = Math.min(depth, colors.length - 1);
    const color = colors[colorIdx];

    nodes.push({
      id: node.id,
      position: { x: depth * HORIZONTAL_SPACING, y: nodeY },
      data: {
        label: node.text || '(빈 항목)',
        isRoot,
        depth,
      },
      type: 'mindmapNode',
      style: {
        background: color.bg,
        color: color.text,
        border: color.border ? `1px solid ${color.border}` : 'none',
        borderRadius: isRoot ? '12px' : '8px',
        padding: isRoot ? '12px 24px' : '8px 16px',
        fontSize: isRoot ? '16px' : '14px',
        fontWeight: isRoot ? '700' : depth === 1 ? '600' : '400',
        minWidth: isRoot ? '160px' : '120px',
        maxWidth: '240px',
        textAlign: 'center' as const,
        boxShadow: isRoot
          ? '0 4px 12px rgba(59, 130, 246, 0.25)'
          : '0 1px 3px rgba(0,0,0,0.08)',
      },
    });

    let currentY = yOffset;
    for (const child of node.children) {
      const childHeight = getSubtreeHeight(child);

      edges.push({
        id: `${node.id}-${child.id}`,
        source: node.id,
        target: child.id,
        type: 'smoothstep',
        style: {
          stroke: depth === 0 ? '#3b82f6' : '#94a3b8',
          strokeWidth: depth === 0 ? 2 : 1.5,
        },
        animated: false,
      });

      traverse(child, depth + 1, currentY, false);
      currentY += childHeight * VERTICAL_SPACING;
    }

    return subtreeHeight;
  }

  traverse(root, 0, 0, true);
  return { nodes, edges };
}

function MindmapNode({ data }: NodeProps) {
  return (
    <div className="relative">
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />
      <div>{data.label}</div>
      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0 !w-0 !h-0" />
    </div>
  );
}

const nodeTypes = { mindmapNode: MindmapNode };

export default function MindmapView() {
  const { document: doc, setSelectedNode } = useOutlineStore();

  const layout = useMemo(() => layoutTree(doc.root), [doc.root]);
  const [nodes, setNodes, onNodesChange] = useNodesState(layout.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(layout.edges);

  useEffect(() => {
    setNodes(layout.nodes);
    setEdges(layout.edges);
  }, [layout, setNodes, setEdges]);

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: Node) => {
      setSelectedNode(node.id);
    },
    [setSelectedNode]
  );

  return (
    <div className="h-full w-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e5e7eb" />
        <Controls position="bottom-right" />
      </ReactFlow>
    </div>
  );
}
