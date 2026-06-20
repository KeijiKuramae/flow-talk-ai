import { useRef, useState, useCallback } from 'react';
import ReactFlow, { Background, Controls, useReactFlow, ConnectionMode } from 'reactflow';
import 'reactflow/dist/style.css';
import { useStore } from '../store';
import useShortcuts from '../hooks/useShortcuts';
import NodeContextMenu from './NodeContextMenu';
import EdgeContextMenu from './EdgeContextMenu';
import EntityNode from '../nodes/EntityNode';
import ActionNode from '../nodes/ActionNode';
import GroupNode from '../nodes/GroupNode';
import CustomEdge from '../edges/CustomEdge';

const nodeTypes = {
  entity: EntityNode,
  action: ActionNode,
  group: GroupNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

export default function DiagramCanvas() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, setNodes, isDrawingGroup, setIsDrawingGroup, isDeleteMode, removeEdge, saveHistory } = useStore();
  const reactFlowWrapper = useRef(null);
  const { screenToFlowPosition, getNodes } = useReactFlow();
  
  // ショートカットキーの有効化
  useShortcuts();

  const [screenStart, setScreenStart] = useState(null);
  const [screenCurrent, setScreenCurrent] = useState(null);
  const [flowStart, setFlowStart] = useState(null);
  const [contextMenu, setContextMenu] = useState(null);
  const [edgeContextMenu, setEdgeContextMenu] = useState(null);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((event) => {
    event.preventDefault();
    const type = event.dataTransfer.getData('application/reactflow');
    if (!type) return;

    const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
    const newNode = {
      id: `node-${Date.now()}`,
      type,
      position,
      style: { zIndex: 1 },
      data: { label: '' },
    };
    saveHistory();
    setNodes([...getNodes(), newNode]);
  }, [getNodes, setNodes, screenToFlowPosition, saveHistory]);

  const onPointerDown = (e) => {
    if (!isDrawingGroup) return;
    if (e.target.closest('.react-flow__node')) return; 
    setScreenStart({ x: e.clientX, y: e.clientY });
    setScreenCurrent({ x: e.clientX, y: e.clientY });
    setFlowStart(screenToFlowPosition({ x: e.clientX, y: e.clientY }));
  };

  const onPointerMove = (e) => {
    if (!isDrawingGroup || !screenStart) return;
    setScreenCurrent({ x: e.clientX, y: e.clientY });
  };

  const onPointerUp = (e) => {
    if (!isDrawingGroup || !screenStart || !screenCurrent) {
      setScreenStart(null);
      setScreenCurrent(null);
      setFlowStart(null);
      return;
    }

    const flowEnd = screenToFlowPosition({ x: e.clientX, y: e.clientY });
    const width = Math.abs(flowEnd.x - flowStart.x);
    const height = Math.abs(flowEnd.y - flowStart.y);
    const x = Math.min(flowStart.x, flowEnd.x);
    const y = Math.min(flowStart.y, flowEnd.y);

    if (width > 50 && height > 50) {
      saveHistory(); // グループ作成・ネスト化の前に履歴保存
      const currentNodes = getNodes();
      
      // 階層化対応: 枠の中に完全に入っている「ルート（親がない）ノード」をすべて対象にする
      // グループも巻き込めるように変更
      const rootsInside = currentNodes.filter(n => 
         !n.parentNode && 
         n.position.x >= x && n.position.x + 50 <= x + width &&
         n.position.y >= y && n.position.y + 50 <= y + height
      );

      const groupId = `group-${Date.now()}`;
      const minZ = rootsInside.length > 0 ? Math.min(...rootsInside.map(n => n.style?.zIndex || 0)) : 0;
      const newGroup = {
        id: groupId,
        type: 'group',
        position: { x, y },
        style: { width, height, zIndex: minZ - 1 },
        data: { label: '' },
      };

      const updatedNodes = currentNodes.map(n => {
        if (rootsInside.find(c => c.id === n.id)) {
          return {
            ...n,
            parentNode: groupId,
            extent: 'parent',
            position: { x: n.position.x - x, y: n.position.y - y }
          };
        }
        return n;
      });

      setNodes([...updatedNodes, newGroup]);
    }
    
    setIsDrawingGroup(false);
    setScreenStart(null);
    setScreenCurrent(null);
    setFlowStart(null);
  };

  const onEdgeClick = useCallback((event, edge) => {
    if (isDeleteMode) {
      event.stopPropagation();
      removeEdge(edge.id);
    }
  }, [isDeleteMode, removeEdge]);

  // ノードのドラッグ開始時に履歴を保存
  const onNodeDragStart = useCallback(() => {
    saveHistory();
  }, [saveHistory]);

  return (
    <div 
      className="reactflow-wrapper" 
      ref={reactFlowWrapper} 
      style={{ width: '100%', height: '100%', position: 'relative', cursor: isDeleteMode ? 'crosshair' : 'default' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerUp}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeContextMenu={(e, node) => {
          e.preventDefault();
          setContextMenu({ id: node.id, x: e.clientX, y: e.clientY });
          setEdgeContextMenu(null);
        }}
        onEdgeContextMenu={(e, edge) => {
          e.preventDefault();
          setEdgeContextMenu({ id: edge.id, x: e.clientX, y: e.clientY });
          setContextMenu(null);
        }}
        onPaneClick={() => {
          setContextMenu(null);
          setEdgeContextMenu(null);
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onEdgeClick={onEdgeClick}
        onNodeDragStart={onNodeDragStart}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultEdgeOptions={{ type: 'custom' }}
        connectionMode={ConnectionMode.Loose}
        fitView
        panOnDrag={!isDrawingGroup && !isDeleteMode}
        selectionOnDrag={!isDrawingGroup && !isDeleteMode}
        zoomOnScroll={!isDrawingGroup}
      >
        <Background color="#cbd5e1" gap={24} size={1.5} />
        <Controls />
        <svg style={{ position: 'absolute', top: 0, left: 0, width: 0, height: 0 }}>
          <defs>
            <marker id="cross-marker" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 2 2 L 8 8 M 8 2 L 2 8" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
            </marker>
          </defs>
        </svg>
      </ReactFlow>

      {isDrawingGroup && screenStart && screenCurrent && (
        <div style={{
          position: 'fixed',
          pointerEvents: 'none',
          left: Math.min(screenStart.x, screenCurrent.x),
          top: Math.min(screenStart.y, screenCurrent.y),
          width: Math.abs(screenCurrent.x - screenStart.x),
          height: Math.abs(screenCurrent.y - screenStart.y),
          border: '2px dashed var(--primary)', borderRadius: '8px', zIndex: 1000
        }} />
      )}

      {contextMenu && (
        <NodeContextMenu 
          x={contextMenu.x} 
          y={contextMenu.y} 
          nodeId={contextMenu.id} 
          onClose={() => setContextMenu(null)} 
        />
      )}

      {edgeContextMenu && (
        <EdgeContextMenu
          x={edgeContextMenu.x}
          y={edgeContextMenu.y}
          edgeId={edgeContextMenu.id}
          onClose={() => setEdgeContextMenu(null)}
        />
      )}
    </div>
  );
}
