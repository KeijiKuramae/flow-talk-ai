import { Handle, Position } from 'reactflow';
import { useStore } from '../store';
import { X } from 'lucide-react';
import { NODE_COLORS } from '../utils/colors';
import { useState, useEffect, useRef } from 'react';

export default function ActionNode({ id, data }) {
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

  const colorValue = data.color && data.color !== 'default' ? NODE_COLORS[data.color] : 'var(--border-color)';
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
        background: 'var(--surface-color)', 
        border: isDeleteMode ? '2px solid #ef4444' : `${borderWidth} solid ${colorValue}`,
        borderRadius: '9999px', 
        padding: '12px 20px', 
        minWidth: '160px',
        boxShadow: 'var(--shadow-sm)',
        textAlign: 'center',
        position: 'relative',
        cursor: isDeleteMode ? 'pointer' : 'default',
        transition: 'all 0.2s'
      }}>
      {isDeleteMode && (
        <div style={{
          position: 'absolute', top: '-4px', right: '-4px', 
          background: '#ef4444', color: 'white', borderRadius: '50%', 
          width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 10
        }}>
          <X size={12} strokeWidth={3} />
        </div>
      )}

      <Handle type="source" position={Position.Top} id="top" style={{ background: colorValue }} />
      <Handle type="source" position={Position.Right} id="right" style={{ background: colorValue }} />
      <Handle type="source" position={Position.Bottom} id="bottom" style={{ background: colorValue }} />
      <Handle type="source" position={Position.Left} id="left" style={{ background: colorValue }} />
      
      <div style={{ fontSize: '10px', color: colorValue, marginBottom: '2px', textTransform: 'uppercase', fontWeight: 'bold' }}>
        Action (処理・行動)
      </div>
      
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
            if (isComposing) return; // 変換中のEnterは無視
            if (!e.shiftKey) {
              e.preventDefault();
              e.target.blur(); // ShiftなしEnterで決定（フォーカスを外す）
            }
          }
        }}
        onBlur={(e) => {
          if (data.label !== e.target.value) {
            updateNodeData(id, { label: e.target.value });
          }
        }}
        placeholder="処理を入力..."
        disabled={isDeleteMode}
        style={{
          border: 'none', background: 'transparent', outline: 'none',
          textAlign: 'center', fontWeight: '600', color: 'var(--text-main)', 
          fontSize: '13px', cursor: isDeleteMode ? 'pointer' : 'text',
          width: '100%', resize: 'none', overflow: 'hidden', lineHeight: '1.4'
        }}
      />
    </div>
  );
}
