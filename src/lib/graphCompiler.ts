import {
  NODE_DEFINITIONS,
  getInputPortDefinition,
  getOutputPortDefinition,
  getTypeCompatibility,
} from "./nodeDefinitions";
import type { CompileResult, ShaderGraphEdge, ShaderGraphNode, ShaderNodeType } from "../types/graph";

type CompileMode = "glsl" | "tsl";

const VERTEX_SHADER = `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`.trim();

const NOISE_HELPER = `
float sg_hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float sg_noise2d(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = sg_hash21(i);
  float b = sg_hash21(i + vec2(1.0, 0.0));
  float c = sg_hash21(i + vec2(0.0, 1.0));
  float d = sg_hash21(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}
`.trim();

function toFloatLiteral(value: number): string {
  const rounded = Math.round(value * 1000) / 1000;
  if (Number.isInteger(rounded)) {
    return rounded.toFixed(1);
  }
  return `${rounded}`;
}

function asNumber(value: number | string, fallback: number): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

function hexToVec3Literal(value: number | string): string {
  if (typeof value !== "string") {
    return "vec3(1.0, 1.0, 1.0)";
  }
  const sanitized = value.trim().replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(sanitized)) {
    return "vec3(1.0, 1.0, 1.0)";
  }

  const numeric = Number.parseInt(sanitized, 16);
  const r = ((numeric >> 16) & 255) / 255;
  const g = ((numeric >> 8) & 255) / 255;
  const b = (numeric & 255) / 255;
  return `vec3(${toFloatLiteral(r)}, ${toFloatLiteral(g)}, ${toFloatLiteral(b)})`;
}

function defaultForType(type: "float" | "vec2" | "vec3", mode: CompileMode): string {
  if (mode === "glsl") {
    if (type === "vec2") {
      return "vec2(0.0)";
    }
    if (type === "vec3") {
      return "vec3(0.0)";
    }
    return "0.0";
  }

  if (type === "vec2") {
    return "vec2(0.0, 0.0)";
  }
  if (type === "vec3") {
    return "vec3(0.0, 0.0, 0.0)";
  }
  return "float(0.0)";
}

function findOutputNode(nodes: ShaderGraphNode[]): ShaderGraphNode | undefined {
  return nodes.find((node) => node.data?.nodeType === "output");
}

function buildNodeExpression(
  nodeType: ShaderNodeType,
  outputKey: string,
  inputs: Record<string, string>,
  controls: Record<string, number | string>,
  helpers: Set<string>,
  mode: CompileMode,
): string {
  if (mode === "glsl") {
    return NODE_DEFINITIONS[nodeType].buildOutput(outputKey, {
      inputs,
      controls,
      helpers,
    });
  }

  const input = (key: string, fallback: string) => inputs[key] ?? fallback;

  switch (nodeType) {
    case "time":
      return "time";
    case "uv":
      return "uv()";
    case "split_uv": {
      const uvExpr = input("uv", "uv()");
      return outputKey === "x" ? `(${uvExpr}).x` : `(${uvExpr}).y`;
    }
    case "float":
      return `float(${toFloatLiteral(asNumber(controls.value, 1))})`;
    case "color":
      return hexToVec3Literal(controls.value);
    case "splat_vec3":
      return `vec3(${input("x", "float(0.0)")})`;
    case "add":
      return `add(${input("a", "float(0.0)")}, ${input("b", "float(0.0)")})`;
    case "multiply":
      return `mul(${input("a", "float(1.0)")}, ${input("b", "float(1.0)")})`;
    case "sin":
      return `sin(${input("x", "float(0.0)")})`;
    case "cos":
      return `cos(${input("x", "float(0.0)")})`;
    case "abs":
      return `abs(${input("x", "float(0.0)")})`;
    case "smoothstep":
      return `smoothstep(${input("edge0", "float(0.0)")}, ${input("edge1", "float(1.0)")}, ${input("x", "float(0.5)")})`;
    case "clamp":
      return `clamp(${input("x", "float(0.0)")}, ${input("min", "float(0.0)")}, ${input("max", "float(1.0)")})`;
    case "fract":
      return `fract(${input("x", "float(0.0)")})`;
    case "noise": {
      helpers.add("noise");
      const uvExpr = input("uv", "uv()");
      const scaleExpr = input("scale", "float(4.0)");
      // Portable pseudo-noise expression for TSL export.
      return `fract(mul(sin(dot(mul(${uvExpr}, ${scaleExpr}), vec2(12.9898, 78.233))), 43758.5453))`;
    }
    case "vec3":
      return `vec3(${input("r", "float(0.0)")}, ${input("g", "float(0.0)")}, ${input("b", "float(0.0)")})`;
    case "mix_color":
      return `mix(${input("a", "vec3(0.0, 0.0, 0.0)")}, ${input("b", "vec3(1.0, 1.0, 1.0)")}, clamp(${input("t", "float(0.5)")}, 0.0, 1.0))`;
    case "output":
      return "vec3(0.0, 0.0, 0.0)";
    default:
      return "float(0.0)";
  }
}

interface ExpressionCompileResult {
  colorExpression: string;
  alphaExpression: string;
  helpers: Set<string>;
  errors: string[];
}

function compileExpressions(
  nodes: ShaderGraphNode[],
  edges: ShaderGraphEdge[],
  mode: CompileMode,
): ExpressionCompileResult {
  const outputNode = findOutputNode(nodes);
  const nodesById = new Map<string, ShaderGraphNode>(nodes.map((node) => [node.id, node]));
  const edgeByTargetHandle = new Map<string, ShaderGraphEdge>(
    edges
      .filter((edge) => edge.target && edge.targetHandle)
      .map((edge) => [`${edge.target}:${edge.targetHandle}`, edge]),
  );

  const helpers = new Set<string>();
  const cache = new Map<string, string>();
  const errors: string[] = [];
  const errorSet = new Set<string>();

  const reportError = (message: string) => {
    if (errorSet.has(message)) {
      return;
    }
    errorSet.add(message);
    errors.push(message);
  };

  const resolveOutput = (
    nodeId: string,
    outputKey: string,
    stack: Set<string>,
  ): string => {
    const cacheKey = `${nodeId}:${outputKey}`;
    const cached = cache.get(cacheKey);
    if (cached) {
      return cached;
    }
    if (stack.has(cacheKey)) {
      reportError(`Cycle detected: ${cacheKey}`);
      return mode === "glsl" ? "0.0" : "float(0.0)";
    }

    const node = nodesById.get(nodeId);
    if (!node) {
      reportError(`Node not found: ${nodeId}`);
      return mode === "glsl" ? "0.0" : "float(0.0)";
    }

    const definition = NODE_DEFINITIONS[node.data.nodeType];
    const outputDefinition = definition.outputs.find((output) => output.key === outputKey);
    if (!outputDefinition) {
      reportError(`Node ${definition.label} has no output port ${outputKey}`);
      return mode === "glsl" ? "0.0" : "float(0.0)";
    }

    stack.add(cacheKey);
    const inputValues: Record<string, string> = {};
    definition.inputs.forEach((inputDefinition) => {
      const fallback =
        inputDefinition.defaultExpression ?? defaultForType(inputDefinition.type, mode);
      const edgeKey = `${node.id}:${inputDefinition.key}`;
      const edge = edgeByTargetHandle.get(edgeKey);

      if (!edge?.source || !edge.sourceHandle) {
        inputValues[inputDefinition.key] = fallback;
        return;
      }

      const sourceNode = nodesById.get(edge.source);
      if (!sourceNode) {
        reportError(`Source node not found: ${edge.source}`);
        inputValues[inputDefinition.key] = fallback;
        return;
      }

      const sourceDefinition = getOutputPortDefinition(sourceNode.data.nodeType, edge.sourceHandle);
      if (!sourceDefinition) {
        reportError(`Output port not found: ${sourceNode.id}.${edge.sourceHandle}`);
        inputValues[inputDefinition.key] = fallback;
        return;
      }

      const compatibility = getTypeCompatibility(sourceDefinition.type, inputDefinition.type);
      if (!compatibility.ok) {
        reportError(
          `${compatibility.reason} (${sourceNode.id}.${edge.sourceHandle} -> ${node.id}.${inputDefinition.key})`,
        );
        inputValues[inputDefinition.key] = fallback;
        return;
      }

      const sourceExpression = resolveOutput(sourceNode.id, edge.sourceHandle, stack);
      if (compatibility.autoCastNodeType === "splat_vec3") {
        inputValues[inputDefinition.key] = `vec3(${sourceExpression})`;
        return;
      }

      inputValues[inputDefinition.key] = sourceExpression;
    });

    const expression = buildNodeExpression(
      node.data.nodeType,
      outputKey,
      inputValues,
      node.data.controls ?? {},
      helpers,
      mode,
    );
    stack.delete(cacheKey);
    cache.set(cacheKey, expression);
    return expression;
  };

  if (!outputNode) {
    return {
      colorExpression:
        mode === "glsl"
          ? "vec3(vUv, 0.5)"
          : "vec3(uv().x, uv().y, float(0.5))",
      alphaExpression: mode === "glsl" ? "1.0" : "float(1.0)",
      helpers,
      errors: ["Missing Output node."],
    };
  }

  const colorFallback =
    mode === "glsl" ? "vec3(vUv, 0.5)" : "vec3(uv().x, uv().y, float(0.5))";
  const alphaFallback = mode === "glsl" ? "1.0" : "float(1.0)";

  const resolveInputFromOutputNode = (inputKey: string, fallback: string): string => {
    const edgeKey = `${outputNode.id}:${inputKey}`;
    const edge = edgeByTargetHandle.get(edgeKey);
    if (!edge?.source || !edge.sourceHandle) {
      return fallback;
    }

    const sourceNode = nodesById.get(edge.source);
    if (!sourceNode) {
      reportError(`Source node not found: ${edge.source}`);
      return fallback;
    }

    const sourcePort = getOutputPortDefinition(sourceNode.data.nodeType, edge.sourceHandle);
    const targetPort = getInputPortDefinition("output", inputKey);
    if (!sourcePort || !targetPort) {
      reportError(`Output mapping error: ${sourceNode.id}.${edge.sourceHandle} -> output.${inputKey}`);
      return fallback;
    }

    const compatibility = getTypeCompatibility(sourcePort.type, targetPort.type);
    if (!compatibility.ok) {
      reportError(`${compatibility.reason} (${sourceNode.id}.${edge.sourceHandle} -> output.${inputKey})`);
      return fallback;
    }

    const sourceExpression = resolveOutput(sourceNode.id, edge.sourceHandle, new Set<string>());
    if (compatibility.autoCastNodeType === "splat_vec3") {
      return `vec3(${sourceExpression})`;
    }

    return sourceExpression;
  };

  return {
    colorExpression: resolveInputFromOutputNode("color", colorFallback),
    alphaExpression: resolveInputFromOutputNode("alpha", alphaFallback),
    helpers,
    errors,
  };
}

function buildFallbackTSL(): string {
  return `
import { float, vec3 } from "three/tsl";

const sgColor = vec3(0.0, 0.0, 0.0);
const sgAlpha = float(1.0);
`.trim();
}

function buildTSLCode(
  colorExpression: string,
  alphaExpression: string,
  helpers: Set<string>,
): string {
  const noiseNote = helpers.has("noise")
    ? "// Note: Noise node is exported as a lightweight pseudo-noise expression.\n"
    : "";

  return `
import { abs, add, clamp, cos, dot, float, fract, mix, mul, sin, smoothstep, time, uv, vec2, vec3 } from "three/tsl";

${noiseNote}const sgColor = ${colorExpression};
const sgAlpha = clamp(${alphaExpression}, 0.0, 1.0);

// Attach to your Three.js NodeMaterial:
// material.colorNode = sgColor;
// material.opacityNode = sgAlpha;
// material.transparent = true;
`.trim();
}

export function compileGraphToShader(
  nodes: ShaderGraphNode[],
  edges: ShaderGraphEdge[],
): CompileResult {
  if (!nodes.length) {
    return {
      vertexShader: VERTEX_SHADER,
      fragmentShader: `
varying vec2 vUv;
uniform float u_time;
void main() {
  gl_FragColor = vec4(vec3(vUv, 0.5), 1.0);
}
`.trim(),
      tslCode: buildFallbackTSL(),
      errors: ["Graph is empty. Fallback shader is used."],
    };
  }

  const glslCompiled = compileExpressions(nodes, edges, "glsl");
  const tslCompiled = compileExpressions(nodes, edges, "tsl");
  const combinedErrors = Array.from(new Set([...glslCompiled.errors, ...tslCompiled.errors]));

  const helperBlocks: string[] = [];
  if (glslCompiled.helpers.has("noise")) {
    helperBlocks.push(NOISE_HELPER);
  }

  const fragmentShader = `
varying vec2 vUv;
uniform float u_time;
${helperBlocks.join("\n\n")}
void main() {
  vec3 sg_color = ${glslCompiled.colorExpression};
  float sg_alpha = clamp(${glslCompiled.alphaExpression}, 0.0, 1.0);
  gl_FragColor = vec4(sg_color, sg_alpha);
}
`.trim();

  const tslCode = buildTSLCode(
    tslCompiled.colorExpression,
    tslCompiled.alphaExpression,
    tslCompiled.helpers,
  );

  return {
    vertexShader: VERTEX_SHADER,
    fragmentShader,
    tslCode,
    errors: combinedErrors,
  };
}
