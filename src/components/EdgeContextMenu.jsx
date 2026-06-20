import { useStore } from '../store';

export default function EdgeContextMenu({ x, y, edgeId, onClose }) {
  const { updateEdgeType, edges } = useStore();
  const edge = edges.find(e => e.id === edgeId);
  const currentType = edge?.data?.relationType || 'causality';

  const handleTypeSelect = (type) => {
    updateEdgeType(edgeId, type);
    onClose();
  };

  const types = [
    { value: 'causality', label: '→ 因果 (順次)', color: '#64748b' },
    { value: 'dependency', label: '⇢ 依存 (必須)', color: '#3b82f6' },
    { value: 'conflict', label: '↔ 対立 (矛盾)', color: '#ef4444' },
    { value: 'inhibitor', label: '✖ 阻害 (邪魔)', color: '#f59e0b' }
  ];

  return (
    <div 
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      style={{
        position: 'fixed', top: y, left: x, zIndex: 1000,
        background: 'white', borderRadius: '8px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
        padding: '12px', width: '200px', border: '1px solid var(--border-color)',
        display: 'flex', flexDirection: 'column', gap: '8px'
      }}
    >
      <div style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-muted)' }}>関係性（矢印）の変更</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {types.map(t => (
          <button
            key={t.value}
            onClick={() => handleTypeSelect(t.value)}
            style={{
              padding: '8px 12px', borderRadius: '6px', border: 'none',
              background: currentType === t.value ? `${t.color}15` : 'transparent',
              color: currentType === t.value ? t.color : 'var(--text-main)',
              fontWeight: currentType === t.value ? 'bold' : 'normal',
              cursor: 'pointer', textAlign: 'left', fontSize: '13px',
              transition: 'all 0.2s', outline: 'none'
            }}
            onMouseEnter={(e) => {
              if (currentType !== t.value) e.currentTarget.style.background = 'var(--bg-color)';
            }}
            onMouseLeave={(e) => {
              if (currentType !== t.value) e.currentTarget.style.background = 'transparent';
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
