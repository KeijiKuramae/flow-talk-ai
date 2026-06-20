export function generateExport(nodes, edges, colorMeanings = {}) {
  let mermaid = 'graph TD\n';
  const nodeMap = nodes.reduce((acc, n) => ({ ...acc, [n.id]: n }), {});

  // 親を持たないルートノードを取得
  const roots = nodes.filter(n => !n.parentNode);

  // --- Semantic Text Generation ---
  let text = '【思考コンテキストと関係性の構造】\n\n■ 思考レイヤー階層:\n';

  // ノードごとの色情報（属性タグ）を付与するヘルパー
  const getColorTag = (node) => {
    const c = node.data?.color;
    if (c && c !== 'default' && colorMeanings[c]) {
      return ` (属性: ${colorMeanings[c]})`;
    }
    return '';
  };

  const processNodeText = (nodeId, depth = 0) => {
    const node = nodeMap[nodeId];
    if (!node) return;
    
    const indent = '  '.repeat(depth);
    const colorTag = getColorTag(node);
    
    if (node.type === 'group') {
      text += `${indent}- 📁 [メタ認知・コンテキスト] ${node.data.label || '無題'}${colorTag}\n`;
      const children = nodes.filter(n => n.parentNode === nodeId);
      children.forEach(child => processNodeText(child.id, depth + 1));
    } else if (node.type === 'entity') {
      text += `${indent}- [Entity] ${node.data.label || '無題'}${colorTag}\n`;
    } else if (node.type === 'action') {
      text += `${indent}- [Action] ${node.data.label || '無題'}${colorTag}\n`;
    }
  };

  roots.forEach(root => processNodeText(root.id, 0));
  text += '\n';

  // --- Edges Semantic Text ---
  if (edges.length > 0) {
    text += '■ コンテキスト・事象間の関係性:\n';
    for (const edge of edges) {
      const source = nodes.find(n => n.id === edge.source);
      const target = nodes.find(n => n.id === edge.target);
      if (!source || !target) continue;

      const sLabel = source.data.label || '無名';
      const tLabel = target.data.label || '無名';
      
      if (edge.data?.relationType === 'conflict') {
        text += `- 「${sLabel}」と「${tLabel}」は対立・矛盾関係にあります。\n`;
      } else if (edge.data?.relationType === 'inhibitor') {
        text += `- 「${sLabel}」は「${tLabel}」の成立や実行を【阻害・邪魔】しています。\n`;
      } else if (edge.data?.relationType === 'dependency') {
        text += `- 「${tLabel}」(子) は 「${sLabel}」(親) に依存・従属する関係です。\n`;
      } else {
        text += `- 「${sLabel}」から「${tLabel}」へ因果関係（時間経過・影響）として繋がっています。\n`;
      }
    }
  }

  // --- Mermaid Generation (Recursive) ---
  function buildMermaidTree(nodeList, indent) {
    for (const node of nodeList) {
      const label = (node.data.label || '無名').replace(/["\\]/g, '');
      if (node.type === 'group') {
        mermaid += `${indent}subgraph ${node.id}["[空間] ${label}"]\n`;
        const children = nodes.filter(n => n.parentNode === node.id);
        buildMermaidTree(children, indent + '  ');
        mermaid += `${indent}end\n`;
      } else if (node.type === 'action') {
        mermaid += `${indent}${node.id}("${label}")\n`;
      } else {
        mermaid += `${indent}${node.id}["${label}"]\n`;
      }
    }
  }
  buildMermaidTree(roots, '  ');

  // エッジ生成（Mermaidはグループへの直接エッジ接続をサポート）
  for (const edge of edges) {
    if (edge.data?.relationType === 'conflict') {
      mermaid += `  ${edge.source} <--> ${edge.target}\n`;
    } else if (edge.data?.relationType === 'inhibitor') {
      mermaid += `  ${edge.source} --x ${edge.target}\n`;
    } else if (edge.data?.relationType === 'dependency') {
      mermaid += `  ${edge.source} -.-> ${edge.target}\n`;
    } else {
      mermaid += `  ${edge.source} --> ${edge.target}\n`;
    }
  }

  return { mermaid, text };
}
