import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { OutlineNode, OutlineDocument, ViewMode } from '@/types/outline';

function createNode(text: string, children: OutlineNode[] = []): OutlineNode {
  return { id: uuidv4(), text, children, collapsed: false };
}

function findNode(root: OutlineNode, id: string): OutlineNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function findParent(root: OutlineNode, id: string): OutlineNode | null {
  for (const child of root.children) {
    if (child.id === id) return root;
    const found = findParent(child, id);
    if (found) return found;
  }
  return null;
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

interface OutlineState {
  document: OutlineDocument;
  viewMode: ViewMode;
  selectedNodeId: string | null;
  isAiPanelOpen: boolean;
  isGenerating: boolean;

  setViewMode: (mode: ViewMode) => void;
  setSelectedNode: (id: string | null) => void;
  toggleAiPanel: () => void;
  setIsGenerating: (v: boolean) => void;

  updateNodeText: (id: string, text: string) => void;
  addChild: (parentId: string, text?: string) => string;
  addSibling: (id: string, text?: string) => string;
  deleteNode: (id: string) => void;
  toggleCollapse: (id: string) => void;
  indentNode: (id: string) => void;
  outdentNode: (id: string) => void;
  moveNodeUp: (id: string) => void;
  moveNodeDown: (id: string) => void;

  replaceTree: (root: OutlineNode) => void;
  setDocumentTitle: (title: string) => void;
  newDocument: () => void;
}

const initialRoot = createNode('새 문서', [
  createNode('여기에 아이디어를 작성하세요'),
]);

const initialDocument: OutlineDocument = {
  id: uuidv4(),
  title: '새 문서',
  root: initialRoot,
  createdAt: Date.now(),
  updatedAt: Date.now(),
};

export const useOutlineStore = create<OutlineState>((set, get) => ({
  document: initialDocument,
  viewMode: 'outliner',
  selectedNodeId: null,
  isAiPanelOpen: false,
  isGenerating: false,

  setViewMode: (mode) => set({ viewMode: mode }),
  setSelectedNode: (id) => set({ selectedNodeId: id }),
  toggleAiPanel: () => set((s) => ({ isAiPanelOpen: !s.isAiPanelOpen })),
  setIsGenerating: (v) => set({ isGenerating: v }),

  updateNodeText: (id, text) =>
    set((state) => {
      const doc = deepClone(state.document);
      const node = findNode(doc.root, id);
      if (node) {
        node.text = text;
        doc.updatedAt = Date.now();
      }
      return { document: doc };
    }),

  addChild: (parentId, text = '') => {
    const newId = uuidv4();
    set((state) => {
      const doc = deepClone(state.document);
      const parent = findNode(doc.root, parentId);
      if (parent) {
        parent.children.push({ id: newId, text, children: [], collapsed: false });
        parent.collapsed = false;
        doc.updatedAt = Date.now();
      }
      return { document: doc, selectedNodeId: newId };
    });
    return newId;
  },

  addSibling: (id, text = '') => {
    const newId = uuidv4();
    set((state) => {
      const doc = deepClone(state.document);
      const parent = findParent(doc.root, id);
      if (parent) {
        const idx = parent.children.findIndex((c) => c.id === id);
        if (idx !== -1) {
          parent.children.splice(idx + 1, 0, {
            id: newId,
            text,
            children: [],
            collapsed: false,
          });
          doc.updatedAt = Date.now();
        }
      }
      return { document: doc, selectedNodeId: newId };
    });
    return newId;
  },

  deleteNode: (id) =>
    set((state) => {
      if (id === state.document.root.id) return state;
      const doc = deepClone(state.document);
      const parent = findParent(doc.root, id);
      if (parent) {
        const idx = parent.children.findIndex((c) => c.id === id);
        if (idx !== -1) {
          parent.children.splice(idx, 1);
          doc.updatedAt = Date.now();
        }
      }
      return {
        document: doc,
        selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
      };
    }),

  toggleCollapse: (id) =>
    set((state) => {
      const doc = deepClone(state.document);
      const node = findNode(doc.root, id);
      if (node) node.collapsed = !node.collapsed;
      return { document: doc };
    }),

  indentNode: (id) =>
    set((state) => {
      const doc = deepClone(state.document);
      const parent = findParent(doc.root, id);
      if (!parent) return state;
      const idx = parent.children.findIndex((c) => c.id === id);
      if (idx <= 0) return state;
      const node = parent.children.splice(idx, 1)[0];
      const newParent = parent.children[idx - 1];
      newParent.children.push(node);
      newParent.collapsed = false;
      doc.updatedAt = Date.now();
      return { document: doc };
    }),

  outdentNode: (id) =>
    set((state) => {
      const doc = deepClone(state.document);
      const parent = findParent(doc.root, id);
      if (!parent || parent.id === doc.root.id) return state;
      const grandparent = findParent(doc.root, parent.id);
      if (!grandparent) return state;
      const idx = parent.children.findIndex((c) => c.id === id);
      if (idx === -1) return state;
      const node = parent.children.splice(idx, 1)[0];
      const parentIdx = grandparent.children.findIndex((c) => c.id === parent.id);
      grandparent.children.splice(parentIdx + 1, 0, node);
      doc.updatedAt = Date.now();
      return { document: doc };
    }),

  moveNodeUp: (id) =>
    set((state) => {
      const doc = deepClone(state.document);
      const parent = findParent(doc.root, id);
      if (!parent) return state;
      const idx = parent.children.findIndex((c) => c.id === id);
      if (idx <= 0) return state;
      [parent.children[idx - 1], parent.children[idx]] = [
        parent.children[idx],
        parent.children[idx - 1],
      ];
      doc.updatedAt = Date.now();
      return { document: doc };
    }),

  moveNodeDown: (id) =>
    set((state) => {
      const doc = deepClone(state.document);
      const parent = findParent(doc.root, id);
      if (!parent) return state;
      const idx = parent.children.findIndex((c) => c.id === id);
      if (idx === -1 || idx >= parent.children.length - 1) return state;
      [parent.children[idx], parent.children[idx + 1]] = [
        parent.children[idx + 1],
        parent.children[idx],
      ];
      doc.updatedAt = Date.now();
      return { document: doc };
    }),

  replaceTree: (root) =>
    set((state) => ({
      document: {
        ...state.document,
        root,
        title: root.text,
        updatedAt: Date.now(),
      },
    })),

  setDocumentTitle: (title) =>
    set((state) => ({
      document: { ...state.document, title, updatedAt: Date.now() },
    })),

  newDocument: () => {
    const root = createNode('새 문서', [createNode('')]);
    set({
      document: {
        id: uuidv4(),
        title: '새 문서',
        root,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      },
      selectedNodeId: null,
      viewMode: 'outliner',
    });
  },
}));
