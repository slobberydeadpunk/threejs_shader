import { create } from "zustand";
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
} from "reactflow";
import type { SerializedGraph, ShaderGraphEdge, ShaderGraphNode, ShaderNodeType } from "../types/graph";
import {
  NODE_DEFINITIONS,
  createDefaultControls,
  getInputPortDefinition,
  getOutputPortDefinition,
  getTypeCompatibility,
} from "../lib/nodeDefinitions";
import { GRAPH_TEMPLATES, cloneTemplate } from "../lib/templates";
import { loadGraphFromStorage, saveGraphToStorage } from "../lib/storage";

function randomNodeId(nodeType: ShaderNodeType): string {
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${nodeType}_${Date.now().toString(36)}_${suffix}`;
}

function randomPosition(): { x: number; y: number } {
  return {
    x: 80 + Math.floor(Math.random() * 320),
    y: 80 + Math.floor(Math.random() * 320),
  };
}

function randomEdgeId(): string {
  return `e_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function decorateEdges(edges: ShaderGraphEdge[]): ShaderGraphEdge[] {
  return edges.map((edge) => ({
    ...edge,
    type: edge.type ?? "smoothstep",
    animated: edge.animated ?? true,
  }));
}

function bootstrapGraph(): { templateId: string; nodes: ShaderGraphNode[]; edges: ShaderGraphEdge[] } {
  const cached = loadGraphFromStorage();
  if (cached) {
    return {
      templateId: "custom",
      nodes: cached.nodes,
      edges: decorateEdges(cached.edges),
    };
  }

  const fallbackTemplate = cloneTemplate(GRAPH_TEMPLATES[0]);
  return {
    templateId: fallbackTemplate.id,
    nodes: fallbackTemplate.nodes,
    edges: decorateEdges(fallbackTemplate.edges),
  };
}

function persistGraph(nodes: ShaderGraphNode[], edges: ShaderGraphEdge[]): void {
  saveGraphToStorage({
    version: 1,
    nodes,
    edges,
  });
}

function filterTargetHandleEdges(
  edges: ShaderGraphEdge[],
  target: string,
  targetHandle: string,
): ShaderGraphEdge[] {
  return edges.filter((edge) => !(edge.target === target && edge.targetHandle === targetHandle));
}

interface ShaderGraphState {
  notice: string | null;
  templateId: string;
  nodes: ShaderGraphNode[];
  edges: ShaderGraphEdge[];
  setNotice: (message: string | null) => void;
  clearNotice: () => void;
  setNodes: (nodes: ShaderGraphNode[]) => void;
  setEdges: (edges: ShaderGraphEdge[]) => void;
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (nodeType: ShaderNodeType) => void;
  updateNodeControl: (nodeId: string, key: string, value: number | string) => void;
  removeNode: (nodeId: string) => void;
  loadTemplate: (templateId: string) => void;
  loadSerializedGraph: (graph: SerializedGraph) => void;
}

const initialState = bootstrapGraph();

export const useShaderGraphStore = create<ShaderGraphState>((set, get) => ({
  notice: null,
  templateId: initialState.templateId,
  nodes: initialState.nodes,
  edges: initialState.edges,
  setNotice: (message) => {
    set({ notice: message });
  },
  clearNotice: () => {
    set({ notice: null });
  },
  setNodes: (nodes) => {
    set({ nodes, templateId: "custom" });
    persistGraph(nodes, get().edges);
  },
  setEdges: (edges) => {
    const decorated = decorateEdges(edges);
    set({ edges: decorated, templateId: "custom" });
    persistGraph(get().nodes, decorated);
  },
  onNodesChange: (changes) => {
    const nextNodes = applyNodeChanges(changes, get().nodes);
    set({ nodes: nextNodes, templateId: "custom" });
    persistGraph(nextNodes, get().edges);
  },
  onEdgesChange: (changes) => {
    const nextEdges = applyEdgeChanges(changes, get().edges);
    const decorated = decorateEdges(nextEdges);
    set({ edges: decorated, templateId: "custom" });
    persistGraph(get().nodes, decorated);
  },
  onConnect: (connection) => {
    if (!connection.source || !connection.target || !connection.sourceHandle || !connection.targetHandle) {
      return;
    }

    const nodes = get().nodes;
    const sourceNode = nodes.find((node) => node.id === connection.source);
    const targetNode = nodes.find((node) => node.id === connection.target);
    if (!sourceNode || !targetNode) {
      set({ notice: "Connection failed: missing source or target node." });
      return;
    }

    const sourcePort = getOutputPortDefinition(sourceNode.data.nodeType, connection.sourceHandle);
    const targetPort = getInputPortDefinition(targetNode.data.nodeType, connection.targetHandle);
    if (!sourcePort || !targetPort) {
      set({ notice: "Connection failed: missing source or target port." });
      return;
    }

    const compatibility = getTypeCompatibility(sourcePort.type, targetPort.type);
    if (!compatibility.ok) {
      set({
        notice: compatibility.reason
          ? `Connection blocked. ${compatibility.reason}`
          : "Connection blocked due to type mismatch.",
      });
      return;
    }

    const existingEdges = get().edges;
    let nextNodes = nodes;
    let nextEdges = filterTargetHandleEdges(
      existingEdges,
      connection.target,
      connection.targetHandle,
    );

    if (compatibility.autoCastNodeType) {
      const castDefinition = NODE_DEFINITIONS[compatibility.autoCastNodeType];
      const castInput = castDefinition.inputs[0];
      const castOutput = castDefinition.outputs[0];
      if (!castInput || !castOutput) {
        set({
          notice: `Connection failed: cast node ${castDefinition.label} is misconfigured.`,
        });
        return;
      }

      const castNodeId = randomNodeId(compatibility.autoCastNodeType);
      const castNode: ShaderGraphNode = {
        id: castNodeId,
        type: "shaderNode",
        position: {
          x: (sourceNode.position.x + targetNode.position.x) * 0.5,
          y: (sourceNode.position.y + targetNode.position.y) * 0.5 - 40,
        },
        data: {
          nodeType: compatibility.autoCastNodeType,
          controls: createDefaultControls(compatibility.autoCastNodeType),
        },
      };
      nextNodes = [...nextNodes, castNode];

      nextEdges = addEdge(
        {
          id: randomEdgeId(),
          source: connection.source,
          sourceHandle: connection.sourceHandle,
          target: castNodeId,
          targetHandle: castInput.key,
          type: "smoothstep",
          animated: true,
        },
        nextEdges,
      );

      nextEdges = addEdge(
        {
          id: randomEdgeId(),
          source: castNodeId,
          sourceHandle: castOutput.key,
          target: connection.target,
          targetHandle: connection.targetHandle,
          type: "smoothstep",
          animated: true,
        },
        nextEdges,
      );

      set({
        nodes: nextNodes,
        edges: nextEdges,
        templateId: "custom",
        notice: `Inserted ${castDefinition.label} for ${sourcePort.type} -> ${targetPort.type}.`,
      });
      persistGraph(nextNodes, nextEdges);
      return;
    }

    nextEdges = addEdge(
      {
        ...connection,
        id: randomEdgeId(),
        type: "smoothstep",
        animated: true,
      },
      nextEdges,
    );
    set({
      edges: nextEdges,
      templateId: "custom",
      notice: null,
    });
    persistGraph(nextNodes, nextEdges);
  },
  addNode: (nodeType) => {
    const node: ShaderGraphNode = {
      id: randomNodeId(nodeType),
      type: "shaderNode",
      position: randomPosition(),
      data: {
        nodeType,
        controls: createDefaultControls(nodeType),
      },
    };
    const nextNodes = [...get().nodes, node];
    set({ nodes: nextNodes, templateId: "custom" });
    persistGraph(nextNodes, get().edges);
  },
  updateNodeControl: (nodeId, key, value) => {
    const nextNodes = get().nodes.map((node) => {
      if (node.id !== nodeId) {
        return node;
      }
      return {
        ...node,
        data: {
          ...node.data,
          controls: {
            ...node.data.controls,
            [key]: value,
          },
        },
      };
    });
    set({ nodes: nextNodes, templateId: "custom" });
    persistGraph(nextNodes, get().edges);
  },
  removeNode: (nodeId) => {
    const nextNodes = get().nodes.filter((node) => node.id !== nodeId);
    const nextEdges = get().edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId);
    set({ nodes: nextNodes, edges: nextEdges, templateId: "custom" });
    persistGraph(nextNodes, nextEdges);
  },
  loadTemplate: (templateId) => {
    const template = GRAPH_TEMPLATES.find((entry) => entry.id === templateId);
    if (!template) {
      return;
    }
    const cloned = cloneTemplate(template);
    const edges = decorateEdges(cloned.edges);
    set({
      templateId: template.id,
      nodes: cloned.nodes,
      edges,
      notice: `Loaded template: ${template.name}.`,
    });
    persistGraph(cloned.nodes, edges);
  },
  loadSerializedGraph: (graph) => {
    const nodes = graph.nodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        controls: { ...node.data.controls },
      },
      position: { ...node.position },
    }));
    const edges = decorateEdges(graph.edges.map((edge) => ({ ...edge })));
    set({
      templateId: "custom",
      nodes,
      edges,
      notice: "Graph imported from JSON.",
    });
    persistGraph(nodes, edges);
  },
}));
