import type { GraphTemplate, ShaderGraphNode } from "../types/graph";
import { createDefaultControls } from "./nodeDefinitions";

function createNode(
  id: string,
  nodeType: ShaderGraphNode["data"]["nodeType"],
  x: number,
  y: number,
  controls?: Record<string, number | string>,
): ShaderGraphNode {
  return {
    id,
    type: "shaderNode",
    position: { x, y },
    data: {
      nodeType,
      controls: controls ?? createDefaultControls(nodeType),
    },
  };
}

const rainbowTemplate: GraphTemplate = {
  id: "rainbow-wave",
  name: "Rainbow Wave",
  description: "Time driven gradient blend.",
  nodes: [
    createNode("time", "time", 20, 20),
    createNode("speed", "float", 20, 150, { value: 1.6 }),
    createNode("mul_speed", "multiply", 240, 80),
    createNode("sin_wave", "sin", 460, 80),
    createNode("half", "float", 20, 290, { value: 0.5 }),
    createNode("mul_half", "multiply", 680, 80),
    createNode("offset", "add", 900, 80),
    createNode("color_a", "color", 680, 260, { value: "#00e7ff" }),
    createNode("color_b", "color", 680, 400, { value: "#ff4fd8" }),
    createNode("mix", "mix_color", 1130, 220),
    createNode("alpha", "float", 1130, 420, { value: 1 }),
    createNode("output", "output", 1390, 240),
  ],
  edges: [
    { id: "e1", source: "time", sourceHandle: "value", target: "mul_speed", targetHandle: "a" },
    { id: "e2", source: "speed", sourceHandle: "value", target: "mul_speed", targetHandle: "b" },
    { id: "e3", source: "mul_speed", sourceHandle: "value", target: "sin_wave", targetHandle: "x" },
    { id: "e4", source: "sin_wave", sourceHandle: "value", target: "mul_half", targetHandle: "a" },
    { id: "e5", source: "half", sourceHandle: "value", target: "mul_half", targetHandle: "b" },
    { id: "e6", source: "mul_half", sourceHandle: "value", target: "offset", targetHandle: "a" },
    { id: "e7", source: "half", sourceHandle: "value", target: "offset", targetHandle: "b" },
    { id: "e8", source: "color_a", sourceHandle: "value", target: "mix", targetHandle: "a" },
    { id: "e9", source: "color_b", sourceHandle: "value", target: "mix", targetHandle: "b" },
    { id: "e10", source: "offset", sourceHandle: "value", target: "mix", targetHandle: "t" },
    { id: "e11", source: "mix", sourceHandle: "value", target: "output", targetHandle: "color" },
    { id: "e12", source: "alpha", sourceHandle: "value", target: "output", targetHandle: "alpha" },
  ],
};

const hologramTemplate: GraphTemplate = {
  id: "hologram-lines",
  name: "Hologram Lines",
  description: "Vertical UV stripes mixed with animated noise.",
  nodes: [
    createNode("uv", "uv", 20, 20),
    createNode("split", "split_uv", 240, 20),
    createNode("time", "time", 20, 180),
    createNode("speed", "float", 20, 320, { value: 2.6 }),
    createNode("mul_time", "multiply", 240, 220),
    createNode("add_wave", "add", 460, 120),
    createNode("sin_wave", "sin", 680, 120),
    createNode("half", "float", 460, 280, { value: 0.5 }),
    createNode("mul_half", "multiply", 900, 120),
    createNode("offset", "add", 1130, 120),
    createNode("noise_scale", "float", 240, 480, { value: 10 }),
    createNode("noise", "noise", 460, 450),
    createNode("noise_factor", "float", 680, 450, { value: 0.35 }),
    createNode("noise_mul", "multiply", 900, 450),
    createNode("mix_factor", "add", 1130, 280),
    createNode("color_a", "color", 1130, 500, { value: "#0a1a3c" }),
    createNode("color_b", "color", 1130, 640, { value: "#5ff7ff" }),
    createNode("mix_color", "mix_color", 1360, 520),
    createNode("alpha", "float", 1360, 700, { value: 0.88 }),
    createNode("output", "output", 1590, 540),
  ],
  edges: [
    { id: "h1", source: "uv", sourceHandle: "value", target: "split", targetHandle: "uv" },
    { id: "h2", source: "split", sourceHandle: "y", target: "add_wave", targetHandle: "a" },
    { id: "h3", source: "time", sourceHandle: "value", target: "mul_time", targetHandle: "a" },
    { id: "h4", source: "speed", sourceHandle: "value", target: "mul_time", targetHandle: "b" },
    { id: "h5", source: "mul_time", sourceHandle: "value", target: "add_wave", targetHandle: "b" },
    { id: "h6", source: "add_wave", sourceHandle: "value", target: "sin_wave", targetHandle: "x" },
    { id: "h7", source: "sin_wave", sourceHandle: "value", target: "mul_half", targetHandle: "a" },
    { id: "h8", source: "half", sourceHandle: "value", target: "mul_half", targetHandle: "b" },
    { id: "h9", source: "mul_half", sourceHandle: "value", target: "offset", targetHandle: "a" },
    { id: "h10", source: "half", sourceHandle: "value", target: "offset", targetHandle: "b" },
    { id: "h11", source: "uv", sourceHandle: "value", target: "noise", targetHandle: "uv" },
    { id: "h12", source: "noise_scale", sourceHandle: "value", target: "noise", targetHandle: "scale" },
    { id: "h13", source: "noise", sourceHandle: "value", target: "noise_mul", targetHandle: "a" },
    { id: "h14", source: "noise_factor", sourceHandle: "value", target: "noise_mul", targetHandle: "b" },
    { id: "h15", source: "offset", sourceHandle: "value", target: "mix_factor", targetHandle: "a" },
    { id: "h16", source: "noise_mul", sourceHandle: "value", target: "mix_factor", targetHandle: "b" },
    { id: "h17", source: "color_a", sourceHandle: "value", target: "mix_color", targetHandle: "a" },
    { id: "h18", source: "color_b", sourceHandle: "value", target: "mix_color", targetHandle: "b" },
    { id: "h19", source: "mix_factor", sourceHandle: "value", target: "mix_color", targetHandle: "t" },
    { id: "h20", source: "mix_color", sourceHandle: "value", target: "output", targetHandle: "color" },
    { id: "h21", source: "alpha", sourceHandle: "value", target: "output", targetHandle: "alpha" },
  ],
};

export const GRAPH_TEMPLATES: GraphTemplate[] = [hologramTemplate, rainbowTemplate];

export function cloneTemplate(template: GraphTemplate): GraphTemplate {
  return {
    ...template,
    nodes: template.nodes.map((node) => ({
      ...node,
      position: { ...node.position },
      data: {
        ...node.data,
        controls: { ...node.data.controls },
      },
    })),
    edges: template.edges.map((edge) => ({ ...edge })),
  };
}
