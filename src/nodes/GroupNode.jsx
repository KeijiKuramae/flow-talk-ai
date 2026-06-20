import { NodeResizer } from '@reactflow/node-resizer';
import { Handle, Position } from 'reactflow';
import '@reactflow/node-resizer/dist/style.css';
import { useStore } from '../store';
import { X } from 'lucide-react';
import { NODE_COLORS } from '../utils/colors';
import { useState, useEffect, useRef } from 'react';

export default function GroupNode({ id, selected, data }) {
  const updateNodeData = useStore((state) => state.updateNodeData);
  const removeNode = useStore((state) => state.removeNode);
  const isDeleteMode = useStore((state) => state.isDeleteMode);

  const [localLabel, setLocalLabel] = useState(data.label || '');
  const [isComposing, setIsComposing] = useState(false);
  const textareaRef = useRef(null);

  const adjustHeight = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  };

  useEffect(() => {
    if (!isComposing && data.label !== localLabel) {
      setLocalLabel(data.label || '');
      setTimeout(adjustHeight, 0);
    }
  }, [data.label, isComposing, localLabel]);

  useEffect(() => {
    adjustHeight();
  }, []);

  const colorValue = data.color && data.color !== 'default' ? NODE_COLORS[data.color] : '#cbd5e1';
  const borderWidth = data.color && data.color !== 'default' ? '3px' : '2px';

  return (
    <div 
      onClick={(e) => {
        if (isDeleteMode) {
          e.stopPropagation();
          removeNode(id);
        }
      }}
      style={{
        width: '100%',
        height: '100%',
        background: 'rgba(248, 250, 252, 0.5)',
        border: isDeleteMode ? '2px dashed #ef4444' : `${borderWidth} dashed ${colorValue}`,
        borderRadius: '16px',
        padding: '24px',
        position: 'relative',
        cursor: isDeleteMode ? 'pointer' : 'default',
        transition: 'all 0.2s'
      }}>
      
      {/* グループ間を繋ぐための接続ハンドル */}
      <Handle type="source" position={Position.Top} id="top" style={{ background: '#94a3b8', width: '14px', height: '14px', zIndex: 50 }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: '#94a3b8', width: '14px', height: '14px', zIndex: 50 }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: '#94a3b8', width: '14px', height: '14px', zIndex: 50 }} />
      <Handle type="source" position={Position.Left} id="left" style={{ background: '#94a3b8', width: '14px', height: '14px', zIndex: 50 }} />

      <NodeResizer color="var(--primary)" isVisible={selected && !isDeleteMode} minWidth={150} minHeight={150} />
      
      {isDeleteMode && (
        <div style={{
          position: 'absolute', top: '-14px', right: '-14px', 
          background: '#ef4444', color: 'white', borderRadius: '50%', 
          width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 10, boxShadow: 'var(--shadow-sm)'
        }}>
          <X size={14} strokeWidth={3} />
        </div>
      )}

      <div style={{
        position: 'absolute', top: '-16px', left: '16px',
        background: 'var(--bg-color)', padding: '4px 8px',
        borderRadius: '4px', border: isDeleteMode ? '1px solid #ef4444' : '1px solid var(--border-color)',
        zIndex: 10
      }}>
        <textarea
          ref={textareaRef}
          className="nodrag"
          value={localLabel}
          rows={1}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={(e) => {
            setIsComposing(false);
            setLocalLabel(e.target.value);
            updateNodeData(id, { label: e.target.value });
            adjustHeight();
          }}
          onChange={(e) => {
            setLocalLabel(e.target.value);
            adjustHeight();
            if (!isComposing) {
              updateNodeData(id, { label: e.target.value });
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (isComposing) return;
              if (!e.shiftKey) {
                e.preventDefault();
                e.target.blur();
              }
            }
          }}
          onBlur={(e) => {
            if (data.label !== e.target.value) {
              updateNodeData(id, { label: e.target.value });
            }
          }}
          placeholder="グループ名（状況・場所など）"
          disabled={isDeleteMode}
          style={{
            border: 'none', background: 'transparent', outline: 'none',
            fontWeight: '600', color: 'var(--text-main)', fontSize: '13px', 
            cursor: isDeleteMode ? 'pointer' : 'text', width: '200px',
            resize: 'none', overflow: 'hidden', lineHeight: '1.4'
          }}
        />
      </div>
    </div>
  );
}
