import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { addEdge, applyNodeChanges, applyEdgeChanges, MarkerType } from 'reactflow';
import { generateExport } from './utils/compiler';

const getEdgeStyles = (edgeType) => {
  const styles = { type: 'custom', zIndex: 100 };
  if (edgeType === 'conflict') {
    styles.markerStart = { type: MarkerType.ArrowClosed, color: '#ef4444' };
    styles.markerEnd = { type: MarkerType.ArrowClosed, color: '#ef4444' };
    styles.style = { stroke: '#ef4444', strokeWidth: 2 };
    styles.data = { relationType: 'conflict' };
  } else if (edgeType === 'inhibitor') {
    styles.markerStart = undefined;
    styles.markerEnd = 'cross-marker';
    styles.style = { strokeDasharray: '4,4', strokeWidth: 3, stroke: '#f59e0b' };
    styles.data = { relationType: 'inhibitor' };
  } else if (edgeType === 'dependency') {
    styles.markerStart = undefined;
    styles.markerEnd = { type: MarkerType.ArrowClosed, color: '#3b82f6' };
    styles.style = { strokeDasharray: '5,5', strokeWidth: 2, stroke: '#3b82f6' };
    styles.data = { relationType: 'dependency' };
  } else {
    styles.markerStart = undefined;
    styles.markerEnd = { type: MarkerType.ArrowClosed, color: '#64748b' };
    styles.style = { stroke: '#64748b', strokeWidth: 2 };
    styles.data = { relationType: 'causality' };
  }
  return styles;
};

export const useStore = create(persist((set, get) => ({
  nodes: [],
  edges: [],
  past: [], // Undo用の履歴
  isDrawingGroup: false,
  isDeleteMode: false,
  selectedEdgeType: 'causality', 
  mermaidCode: '',
  semanticText: '',
  activePreset: null,
  copyToast: null,
  colorMeanings: {
    red: 'ネガティブ',
    blue: 'ポジティブ',
    green: '重要',
    yellow: '注意',
    purple: '疑問'
  },

  setActivePreset: (preset) => set({ activePreset: preset }),
  setCopyToast: (message) => {
    set({ copyToast: message });
    setTimeout(() => set((state) => ({ copyToast: state.copyToast === message ? null : state.copyToast })), 2000);
  },
  setColorMeaning: (color, meaning) => {
    set((state) => {
      const newMeanings = { ...state.colorMeanings, [color]: meaning };
      const { mermaid, text } = generateExport(state.nodes, state.edges, newMeanings);
      return { colorMeanings: newMeanings, mermaidCode: mermaid, semanticText: text };
    });
  },
  updateNodeColor: (id, color) => {
    set((state) => ({
      nodes: state.nodes.map((node) => node.id === id ? { ...node, data: { ...node.data, color } } : node)
    }));
    get().updateExport();
  },
  updateNodeType: (id, type) => {
    get().saveHistory();
    set((state) => ({
      nodes: state.nodes.map((node) => node.id === id ? { ...node, type } : node)
    }));
    get().updateExport();
  },
  updateEdgeType: (id, edgeType) => {
    get().saveHistory();
    set((state) => ({
      edges: state.edges.map((edge) => edge.id === id ? { ...edge, ...getEdgeStyles(edgeType) } : edge)
    }));
    get().updateExport();
  },
  toggleDrawingGroupMode: () => set((state) => ({ isDrawingGroup: !state.isDrawingGroup, isDeleteMode: false })),
  toggleDeleteMode: () => set((state) => ({ isDeleteMode: !state.isDeleteMode, isDrawingGroup: false })),

  saveHistory: () => {
    set((state) => ({
      past: [...state.past, { nodes: state.nodes, edges: state.edges }].slice(-50) // 最大50件まで保存
    }));
  },

  undo: () => {
    const { past } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    set({
      nodes: previous.nodes,
      edges: previous.edges,
      past: past.slice(0, past.length - 1)
    });
    get().updateExport();
  },
  
  onNodesChange: (changes) => {
    // 削除操作の場合は履歴に残す（ドラッグ開始時の履歴保存はCanvas側で処理）
    if (changes.some(c => c.type === 'remove')) get().saveHistory();
    set({ nodes: applyNodeChanges(changes, get().nodes) });
    get().updateExport();
  },
  
  onEdgesChange: (changes) => {
    if (changes.some(c => c.type === 'remove')) get().saveHistory();
    set({ edges: applyEdgeChanges(changes, get().edges) });
    get().updateExport();
  },
  
  onConnect: (connection) => {
    get().saveHistory();
    const edgeType = get().selectedEdgeType;
    const newEdge = { 
      ...connection, 
      ...getEdgeStyles(edgeType)
    };
    
    set({ edges: addEdge(newEdge, get().edges) });
    get().updateExport();
  },
  
  setNodes: (nodes) => {
    set({ nodes });
    get().updateExport();
  },

  loadData: (nodes, edges, colorMeanings) => {
    get().saveHistory();
    set({ 
      nodes: nodes || [], 
      edges: edges || [], 
      colorMeanings: colorMeanings || get().colorMeanings 
    });
    get().updateExport();
  },
  
  addNode: (node) => {
    get().saveHistory();
    set({ nodes: [...get().nodes, node] });
    get().updateExport();
  },
  
  updateNodeData: (id, data) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === id ? { ...node, data: { ...node.data, ...data } } : node
      )
    });
    get().updateExport();
  },

  removeNode: (id) => {
    get().saveHistory();
    const nodesToRemove = [id, ...get().nodes.filter(n => n.parentNode === id).map(n => n.id)];
    set({
      nodes: get().nodes.filter((n) => !nodesToRemove.includes(n.id)),
      edges: get().edges.filter((e) => !nodesToRemove.includes(e.source) && !nodesToRemove.includes(e.target))
    });
    get().updateExport();
  },

  removeEdge: (id) => {
    get().saveHistory();
    set({ edges: get().edges.filter((e) => e.id !== id) });
    get().updateExport();
  },
  
  setIsDrawingGroup: (isDrawing) => set({ isDrawingGroup: isDrawing }),
  setIsDeleteMode: (isDeleteMode) => set({ isDeleteMode }),
  setSelectedEdgeType: (type) => set({ selectedEdgeType: type }),
  
  updateExport: () => {
    const { nodes, edges, colorMeanings } = get();
    const { mermaid, text } = generateExport(nodes, edges, colorMeanings);
    set({ mermaidCode: mermaid, semanticText: text });
  }
}), {
  name: 'flow-talk-ai-storage',
  partialize: (state) => ({
    nodes: state.nodes,
    edges: state.edges,
    colorMeanings: state.colorMeanings
  })
}));
