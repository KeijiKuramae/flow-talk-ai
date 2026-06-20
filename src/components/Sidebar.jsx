import { useStore } from '../store';
import { MousePointer2, Square, Eraser, Undo2, Download, FolderOpen } from 'lucide-react';
import { useRef } from 'react';

export default function Sidebar() {
  const isDrawingGroup = useStore(state => state.isDrawingGroup);
  const setIsDrawingGroup = useStore(state => state.setIsDrawingGroup);
  const isDeleteMode = useStore(state => state.isDeleteMode);
  const setIsDeleteMode = useStore(state => state.setIsDeleteMode);
  const selectedEdgeType = useStore(state => state.selectedEdgeType);
  const setSelectedEdgeType = useStore(state => state.setSelectedEdgeType);
  
  const nodes = useStore(state => state.nodes);
  const edges = useStore(state => state.edges);
  const colorMeanings = useStore(state => state.colorMeanings);
  const loadData = useStore(state => state.loadData);
  const addNode = useStore(state => state.addNode);
  const undo = useStore(state => state.undo);
  const past = useStore(state => state.past);

  const fileInputRef = useRef(null);

  const handleSaveFile = () => {
    const data = JSON.stringify({ nodes, edges, colorMeanings }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStr = new Date().toISOString().split('T')[0];
    a.href = url;
    a.download = `flow-talk-${dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLoadFile = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        loadData(data.nodes, data.edges, data.colorMeanings);
      } catch (err) {
        alert('ファイルの読み込みに失敗しました。');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const onClickAdd = (type) => {
    const offset = (nodes.length % 10) * 20;
    const newNode = {
      id: `node-${Date.now()}`,
      type,
      position: { x: 150 + offset, y: 150 + offset },
      style: { zIndex: 1 },
      data: { label: '' },
    };
    addNode(newNode);
  };

  return (
    <aside style={{
      width: '260px', background: 'var(--surface-color)', borderRight: '1px solid var(--border-color)',
      padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', zIndex: 10, overflowY: 'auto'
    }}>
      <div>
        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '4px' }}>FlowTalk AI</h2>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>思考をAIに翻訳するキャンバス</p>
      </div>
      
      <div>
        <h3 style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px', fontWeight: '600' }}>追加する要素 (クリック or ドラッグ)</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <div 
            onClick={() => onClickAdd('entity')}
            onDragStart={(e) => onDragStart(e, 'entity')} draggable
            title="クリックで追加、またはキャンバスへドラッグ＆ドロップ"
            style={{ padding: '12px', border: '1px solid var(--border-color)', borderRadius: '8px', cursor: 'pointer', background: 'var(--bg-color)', fontSize: '14px', fontWeight: '500' }}>
            Entity (概念・状態)
          </div>
          <div 
            onClick={() => onClickAdd('action')}
            onDragStart={(e) => onDragStart(e, 'action')} draggable
            title="クリックで追加、またはキャンバスへドラッグ＆ドロップ"
            style={{ padding: '12px', border: '2px solid var(--border-color)', borderRadius: '999px', cursor: 'pointer', background: 'var(--surface-color)', color: 'var(--text-main)', textAlign: 'center', fontSize: '14px', fontWeight: '600' }}>
            Action (処理・行動)
          </div>
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px', fontWeight: '600' }}>矢印の種類 (接続時)</h3>
        <select 
          value={selectedEdgeType} 
          onChange={(e) => setSelectedEdgeType(e.target.value)}
          style={{
            width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)',
            background: 'var(--bg-color)', fontSize: '13px', outline: 'none', cursor: 'pointer'
          }}>
          <option value="causality">→ 因果 (1)</option>
          <option value="dependency">⇢ 依存 (2)</option>
          <option value="conflict">↔ 対立 (3)</option>
          <option value="inhibitor">✖ 阻害 (4)</option>
        </select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <h3 style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px', fontWeight: '600' }}>キャンバス操作ツール</h3>
        
        <button 
          onClick={() => { setIsDrawingGroup(!isDrawingGroup); setIsDeleteMode(false); }}
          style={{
            width: '100%', padding: '10px', borderRadius: '8px', cursor: 'pointer',
            background: isDrawingGroup ? 'var(--primary)' : 'var(--bg-color)',
            color: isDrawingGroup ? 'white' : 'var(--text-main)',
            border: isDrawingGroup ? 'none' : '1px solid var(--border-color)',
            fontWeight: '600', fontSize: '13px', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
          }}>
          {isDrawingGroup ? <Square size={16}/> : <MousePointer2 size={16}/>}
          {isDrawingGroup ? '囲むモードを終了' : '枠で囲む (グループ化)'} <span style={{ fontSize: '10px', opacity: 0.7 }}>(G)</span>
        </button>

        <button 
          onClick={() => { setIsDeleteMode(!isDeleteMode); setIsDrawingGroup(false); }}
          style={{
            width: '100%', padding: '10px', borderRadius: '8px', cursor: 'pointer',
            background: isDeleteMode ? '#ef4444' : 'var(--bg-color)',
            color: isDeleteMode ? 'white' : 'var(--text-main)',
            border: isDeleteMode ? 'none' : '1px solid var(--border-color)',
            fontWeight: '600', fontSize: '13px', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
          }}>
          <Eraser size={16}/>
          {isDeleteMode ? '消しゴムモード終了' : '消しゴムツール'} <span style={{ fontSize: '10px', opacity: 0.7 }}>(D)</span>
        </button>

        <button 
          onClick={undo}
          disabled={past.length === 0}
          style={{
            width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)',
            cursor: past.length === 0 ? 'not-allowed' : 'pointer',
            background: 'var(--bg-color)', color: past.length === 0 ? 'var(--text-muted)' : 'var(--text-main)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600',
            opacity: past.length === 0 ? 0.5 : 1, transition: 'all 0.2s', marginTop: '8px'
          }}>
          <Undo2 size={16}/>
          前に戻る (Undo)
        </button>
      </div>

      <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '8px 0' }} />
        <h3 style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px', fontWeight: '600' }}>データ管理</h3>
        
        <button 
          onClick={handleSaveFile}
          style={{
            width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)',
            cursor: 'pointer', background: 'var(--bg-color)', color: 'var(--text-main)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600',
            transition: 'all 0.2s', fontSize: '12px'
          }}>
          <Download size={14}/>
          ファイルに保存 (.json)
        </button>

        <button 
          onClick={() => fileInputRef.current?.click()}
          style={{
            width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border-color)',
            cursor: 'pointer', background: 'var(--bg-color)', color: 'var(--text-main)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', fontWeight: '600',
            transition: 'all 0.2s', fontSize: '12px'
          }}>
          <FolderOpen size={14}/>
          ファイルを開く
        </button>
        <input 
          type="file" 
          accept=".json" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={handleLoadFile} 
        />
      </div>
    </aside>
  );
}
