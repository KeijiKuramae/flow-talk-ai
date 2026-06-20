import { useStore } from '../store';
import { PRESETS } from '../hooks/useShortcuts';

export default function ExportPanel() {
  const { mermaidCode, semanticText, activePreset, setActivePreset, copyToast, setCopyToast } = useStore();

  const displayText = activePreset ? `${PRESETS[activePreset]}\n\n${semanticText}` : semanticText;

  const handleCopyAI = () => {
    navigator.clipboard.writeText(displayText);
    setCopyToast('AI向けテキストをコピーしました！');
  };

  const handleCopyMermaid = () => {
    navigator.clipboard.writeText(mermaidCode);
    setCopyToast('Mermaidコードをコピーしました！');
  };

  const togglePreset = (preset) => {
    setActivePreset(activePreset === preset ? null : preset);
  };

  const isCopiedAI = copyToast === 'AI向けテキストをコピーしました！';
  const isCopiedMermaid = copyToast === 'Mermaidコードをコピーしました！';

  return (
    <aside style={{
      width: '360px', background: 'var(--surface-color)', borderLeft: '1px solid var(--border-color)',
      display: 'flex', flexDirection: 'column', zIndex: 10
    }}>
      <div style={{ padding: '24px 24px 0 24px' }}>
        <h3 style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '12px', fontWeight: '700' }}>
          プロンプト・プリセット
        </h3>
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
          <button 
            onClick={() => togglePreset('brainstorm')}
            style={{
              flex: 1, padding: '8px 4px', fontSize: '11px', fontWeight: '600', borderRadius: '6px', cursor: 'pointer',
              border: activePreset === 'brainstorm' ? 'none' : '1px solid var(--border-color)',
              background: activePreset === 'brainstorm' ? '#8b5cf6' : 'var(--bg-color)',
              color: activePreset === 'brainstorm' ? 'white' : 'var(--text-main)', transition: 'all 0.2s'
            }}>
            🧠 ブレスト
          </button>
          <button 
            onClick={() => togglePreset('task')}
            style={{
              flex: 1, padding: '8px 4px', fontSize: '11px', fontWeight: '600', borderRadius: '6px', cursor: 'pointer',
              border: activePreset === 'task' ? 'none' : '1px solid var(--border-color)',
              background: activePreset === 'task' ? '#10b981' : 'var(--bg-color)',
              color: activePreset === 'task' ? 'white' : 'var(--text-main)', transition: 'all 0.2s'
            }}>
            ✅ タスク化
          </button>
          <button 
            onClick={() => togglePreset('mental')}
            style={{
              flex: 1, padding: '8px 4px', fontSize: '11px', fontWeight: '600', borderRadius: '6px', cursor: 'pointer',
              border: activePreset === 'mental' ? 'none' : '1px solid var(--border-color)',
              background: activePreset === 'mental' ? '#ec4899' : 'var(--bg-color)',
              color: activePreset === 'mental' ? 'white' : 'var(--text-main)', transition: 'all 0.2s'
            }}>
            ❤️ メンタル
          </button>
        </div>
      </div>

      <div style={{ flex: 1, padding: '0 24px 24px 24px', borderBottom: '1px solid var(--border-color)', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700' }}>AI向けテキスト <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 'normal', marginLeft: '8px' }}>(Ctrl+C)</span></h3>
          <button 
            onClick={handleCopyAI}
            style={{ 
              background: isCopiedAI ? '#10b981' : 'var(--primary)', 
              color: 'white', border: 'none', borderRadius: '4px', padding: '6px 12px', fontSize: '12px', cursor: 'pointer', fontWeight: '600', transition: 'all 0.2s' 
            }}>
            {isCopiedAI ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <pre style={{
          background: 'var(--bg-color)', padding: '16px', borderRadius: '8px', border: '1px solid var(--border-color)',
          fontSize: '12px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', flex: 1, overflowY: 'auto', color: 'var(--text-main)', lineHeight: 1.6
        }}>{displayText}</pre>
      </div>

      <div style={{ flex: 1, padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '700' }}>Mermaid <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 'normal', marginLeft: '8px' }}>(Ctrl+Shift+C)</span></h3>
          <button 
            onClick={handleCopyMermaid}
            style={{ 
              background: isCopiedMermaid ? '#10b981' : 'var(--bg-color)', 
              color: isCopiedMermaid ? 'white' : 'var(--text-main)',
              border: isCopiedMermaid ? 'none' : '1px solid var(--border-color)', 
              borderRadius: '4px', padding: '4px 8px', fontSize: '12px', cursor: 'pointer' 
            }}>
            {isCopiedMermaid ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <pre style={{
          background: 'var(--text-main)', color: '#f8fafc', padding: '16px', borderRadius: '8px',
          fontSize: '12px', overflowX: 'auto', whiteSpace: 'pre-wrap', flex: 1, overflowY: 'auto'
        }}>{mermaidCode}</pre>
      </div>
    </aside>
  );
}
