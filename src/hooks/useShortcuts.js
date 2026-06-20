import { useEffect } from 'react';
import { useReactFlow } from 'reactflow';
import { useStore } from '../store';

export const PRESETS = {
  brainstorm: "以下の構造解説を読み、この図の矛盾点や、次に私が考えるべき問いを5つ挙げてください。",
  task: "以下の構造解説を読み、この因果関係や阻害要因を解消（または目標を達成）するために、今日からできる具体的なToDoリストを作ってください。",
  mental: "以下の構造解説を読み、私のこの時の感情に寄り添い、客観的なアドバイスをください。"
};

export default function useShortcuts() {
  const store = useStore();
  const { deleteElements, getNodes, getEdges } = useReactFlow();

  useEffect(() => {
    const handleKeyDown = (e) => {
      // 入力フォームフォーカス時は無効化
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName)) return;

      // Undo (Ctrl+Z or Cmd+Z)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        store.undo();
        return;
      }

      // Copy (Ctrl+C / Ctrl+Shift+C)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
        if (window.getSelection().toString().length > 0) return; // テキスト選択中ならネイティブ優先
        
        e.preventDefault();
        if (e.shiftKey) {
          navigator.clipboard.writeText(store.mermaidCode);
          store.setCopyToast('Mermaidコードをコピーしました！');
        } else {
          const displayText = store.activePreset 
            ? `${PRESETS[store.activePreset]}\n\n${store.semanticText}` 
            : store.semanticText;
          navigator.clipboard.writeText(displayText);
          store.setCopyToast('AI向けテキストをコピーしました！');
        }
        return;
      }

      // Backspace / Delete
      if (e.key === 'Backspace' || e.key === 'Delete') {
        const selectedNodes = getNodes().filter(n => n.selected);
        const selectedEdges = getEdges().filter(edge => edge.selected);
        if (selectedNodes.length > 0 || selectedEdges.length > 0) {
          store.saveHistory();
          deleteElements({ nodes: selectedNodes, edges: selectedEdges });
        }
        return;
      }

      // Mode Toggles & Switchers
      switch (e.key.toLowerCase()) {
        case 'escape':
          store.setIsDrawingGroup(false);
          store.setIsDeleteMode(false);
          break;
        case 'g':
        case 'f':
          store.toggleDrawingGroupMode();
          break;
        case 'd':
          store.toggleDeleteMode();
          break;
        case '1':
          store.setSelectedEdgeType('causality');
          break;
        case '2':
          store.setSelectedEdgeType('dependency');
          break;
        case '3':
          store.setSelectedEdgeType('conflict');
          break;
        case '4':
          store.setSelectedEdgeType('inhibitor');
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [store, deleteElements, getNodes, getEdges]);
}
