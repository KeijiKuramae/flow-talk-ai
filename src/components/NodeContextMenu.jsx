import { useStore } from '../store';
import { NODE_COLORS } from '../utils/colors';

export default function NodeContextMenu({ x, y, nodeId, onClose }) {
  const { colorMeanings, setColorMeaning, updateNodeColor, updateNodeType, nodes } = useStore();
  const node = nodes.find(n => n.id === nodeId);
  const currentColor = node?.data?.color || 'default';
  const currentType = node?.type;

  const handleColorSelect = (color) => {
    updateNodeColor(nodeId, color);
    onClose();
  };

  const colors = ['default', 'red', 'blue', 'green', 'yellow', 'purple'];

  return (
    <div 
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'fixed', top: y, left: x, zIndex: 1000,
        background: 'white', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
        padding: '16px', width: '240px', border: '1px solid var(--border-color)',
        display: 'flex', flexDirection: 'column', gap: '12px'
      }}
    >
      {currentType && currentType !== 'group' && (
        <div style={{ marginBottom: '4px' }}>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '8px' }}>箱の種類</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => { updateNodeType(nodeId, 'entity'); onClose(); }}
              style={{
                flex: 1, padding: '6px', borderRadius: '4px', border: '1px solid var(--border-color)',
                background: currentType === 'entity' ? '#f1f5f9' : 'white',
                fontWeight: currentType === 'entity' ? 'bold' : 'normal',
                cursor: 'pointer', fontSize: '12px'
              }}
            >
              Entity
            </button>
            <button
              onClick={() => { updateNodeType(nodeId, 'action'); onClose(); }}
              style={{
                flex: 1, padding: '6px', borderRadius: '999px', border: '1px solid var(--border-color)',
                background: currentType === 'action' ? '#f1f5f9' : 'white',
                fontWeight: currentType === 'action' ? 'bold' : 'normal',
                cursor: 'pointer', fontSize: '12px'
              }}
            >
              Action
            </button>
          </div>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '16px 0 8px 0' }} />
        </div>
      )}

      <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-muted)' }}>枠の色 ＆ 意味設定</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {colors.map(color => (
          <div key={color} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              onClick={() => handleColorSelect(color)}
              style={{
                width: '24px', height: '24px', borderRadius: '50%', 
                border: currentColor === color ? '3px solid #0f172a' : '2px solid transparent',
                backgroundColor: color === 'default' ? '#f1f5f9' : NODE_COLORS[color],
                cursor: 'pointer', outline: 'none', padding: 0,
                boxShadow: color === 'default' ? 'inset 0 0 0 1px #cbd5e1' : 'none'
              }}
              title="この色を適用"
            />
            {color !== 'default' ? (
              <input
                type="text"
                value={colorMeanings[color] || ''}
                onFocus={() => updateNodeColor(nodeId, color)}
                onChange={(e) => setColorMeaning(color, e.target.value)}
                placeholder="意味を入力..."
                style={{
                  flex: 1, border: '1px solid var(--border-color)', borderRadius: '4px',
                  padding: '4px 8px', fontSize: '12px', outline: 'none',
                  backgroundColor: currentColor === color ? '#f8fafc' : 'white',
                  borderColor: currentColor === color ? NODE_COLORS[color] : 'var(--border-color)'
                }}
              />
            ) : (
              <span style={{ fontSize: '12px', color: 'var(--text-main)', cursor: 'pointer' }} onClick={() => handleColorSelect(color)}>
                デフォルト (無色)
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
