import type { Edge, Node } from "reactflow";

export type PortType = "float" | "vec2" | "vec3";

export interface PortDefinition {
  key: string;
  label: string;
  type: PortType;
  defaultExpression?: string;
}

export interface NumberControlDefinition {
  key: string;
  label: string;
  kind: "number";
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface ColorControlDefinition {
  key: string;
  label: string;
  kind: "color";
  defaultValue: string;
}

export type ControlDefinition = NumberControlDefinition | ColorControlDefinition;

export interface BuildContext {
  inputs: Record<string, string>;
  controls: Record<string, number | string>;
  helpers: Set<string>;
}

export type ShaderNodeType =
  | "time"
  | "uv"
  | "split_uv"
  | "float"
  | "color"
  | "splat_vec3"
  | "add"
  | "multiply"
  | "sin"
  | "cos"
  | "abs"
  | "smoothstep"
  | "clamp"
  | "fract"
  | "noise"
  | "vec3"
  | "mix_color"
  | "output";

export interface ShaderNodeDefinition {
  type: ShaderNodeType;
  label: string;
  description: string;
  category: "input" | "math" | "color" | "output";
  inputs: PortDefinition[];
  outputs: PortDefinition[];
  controls: ControlDefinition[];
  buildOutput: (outputKey: string, context: BuildContext) => string;
}

export interface ShaderNodeData {
  nodeType: ShaderNodeType;
  controls: Record<string, number | string>;
}

export type ShaderGraphNode = Node<ShaderNodeData>;
export type ShaderGraphEdge = Edge;

export interface CompileResult {
  vertexShader: string;
  fragmentShader: string;
  tslCode: string;
  errors: string[];
}

export interface GraphTemplate {
  id: string;
  name: string;
  description: string;
  nodes: ShaderGraphNode[];
  edges: ShaderGraphEdge[];
}

export interface SerializedGraph {
  version: 1;
  nodes: ShaderGraphNode[];
  edges: ShaderGraphEdge[];
}
