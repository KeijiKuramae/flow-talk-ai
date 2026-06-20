import { ReactFlowProvider } from 'reactflow';
import DiagramCanvas from './components/DiagramCanvas';
import Sidebar from './components/Sidebar';
import ExportPanel from './components/ExportPanel';
import './index.css';

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', overflow: 'hidden' }}>
      <Sidebar />
      <div style={{ flex: 1, position: 'relative' }}>
        <ReactFlowProvider>
          <DiagramCanvas />
        </ReactFlowProvider>
      </div>
      <ExportPanel />
    </div>
  );
}
