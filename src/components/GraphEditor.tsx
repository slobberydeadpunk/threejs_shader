import { useMemo } from "react";
import ReactFlow, { Background, Controls, MiniMap } from "reactflow";
import { useShaderGraphStore } from "../store/useShaderGraphStore";
import { ShaderNode } from "./ShaderNode";

export function GraphEditor() {
  const nodes = useShaderGraphStore((state) => state.nodes);
  const edges = useShaderGraphStore((state) => state.edges);
  const onNodesChange = useShaderGraphStore((state) => state.onNodesChange);
  const onEdgesChange = useShaderGraphStore((state) => state.onEdgesChange);
  const onConnect = useShaderGraphStore((state) => state.onConnect);

  const nodeTypes = useMemo(
    () => ({
      shaderNode: ShaderNode,
    }),
    [],
  );

  return (
    <div className="graph-editor">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
        fitViewOptions={{ maxZoom: 1.2 }}
      >
        <Background gap={20} size={1} color="#2a3b46" />
        <MiniMap nodeColor="#00d1ff" maskColor="rgba(4, 8, 20, 0.68)" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
