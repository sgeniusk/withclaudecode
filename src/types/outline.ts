export interface OutlineNode {
  id: string;
  text: string;
  children: OutlineNode[];
  collapsed: boolean;
}

export interface OutlineDocument {
  id: string;
  title: string;
  root: OutlineNode;
  createdAt: number;
  updatedAt: number;
}

export type ViewMode = 'outliner' | 'mindmap';
