import type {
  BuildContext,
  PortDefinition,
  PortType,
  ShaderNodeDefinition,
  ShaderNodeType,
} from "../types/graph";

interface TypeCompatibilityResult {
  ok: boolean;
  autoCastNodeType: ShaderNodeType | null;
  reason: string | null;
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

function toFloatLiteral(value: number): string {
  const rounded = Math.round(value * 1000) / 1000;
  if (Number.isInteger(rounded)) {
    return `${rounded.toFixed(1)}`;
  }
  return `${rounded}`;
}

function hexToVec3(value: number | string): string {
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

function passthrough(key: string, fallback: string, context: BuildContext): string {
  return context.inputs[key] ?? fallback;
}

export const NODE_DEFINITIONS: Record<ShaderNodeType, ShaderNodeDefinition> = {
  time: {
    type: "time",
    label: "Time",
    description: "Realtime time uniform (u_time)",
    category: "input",
    inputs: [],
    outputs: [{ key: "value", label: "time", type: "float" }],
    controls: [],
    buildOutput: () => "u_time",
  },
  uv: {
    type: "uv",
    label: "UV",
    description: "Fragment UV coordinate",
    category: "input",
    inputs: [],
    outputs: [{ key: "value", label: "uv", type: "vec2" }],
    controls: [],
    buildOutput: () => "vUv",
  },
  split_uv: {
    type: "split_uv",
    label: "Split UV",
    description: "Split vec2 into x and y",
    category: "input",
    inputs: [{ key: "uv", label: "uv", type: "vec2", defaultExpression: "vUv" }],
    outputs: [
      { key: "x", label: "x", type: "float" },
      { key: "y", label: "y", type: "float" },
    ],
    controls: [],
    buildOutput: (outputKey, context) => {
      const uv = passthrough("uv", "vUv", context);
      if (outputKey === "x") {
        return `(${uv}).x`;
      }
      return `(${uv}).y`;
    },
  },
  float: {
    type: "float",
    label: "Float",
    description: "Float constant",
    category: "input",
    inputs: [],
    outputs: [{ key: "value", label: "value", type: "float" }],
    controls: [
      {
        key: "value",
        label: "Value",
        kind: "number",
        min: -8,
        max: 8,
        step: 0.01,
        defaultValue: 1,
      },
    ],
    buildOutput: (_, context) => toFloatLiteral(asNumber(context.controls.value, 1)),
  },
  color: {
    type: "color",
    label: "Color",
    description: "Color constant",
    category: "color",
    inputs: [],
    outputs: [{ key: "value", label: "color", type: "vec3" }],
    controls: [{ key: "value", label: "Color", kind: "color", defaultValue: "#00d1ff" }],
    buildOutput: (_, context) => hexToVec3(context.controls.value),
  },
  splat_vec3: {
    type: "splat_vec3",
    label: "Splat Vec3",
    description: "Convert float to vec3(float)",
    category: "color",
    inputs: [{ key: "x", label: "x", type: "float", defaultExpression: "0.0" }],
    outputs: [{ key: "value", label: "vec3", type: "vec3" }],
    controls: [],
    buildOutput: (_, context) => {
      const x = passthrough("x", "0.0", context);
      return `vec3(${x})`;
    },
  },
  add: {
    type: "add",
    label: "Add",
    description: "Float add",
    category: "math",
    inputs: [
      { key: "a", label: "A", type: "float", defaultExpression: "0.0" },
      { key: "b", label: "B", type: "float", defaultExpression: "0.0" },
    ],
    outputs: [{ key: "value", label: "A+B", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      const a = passthrough("a", "0.0", context);
      const b = passthrough("b", "0.0", context);
      return `((${a}) + (${b}))`;
    },
  },
  multiply: {
    type: "multiply",
    label: "Multiply",
    description: "Float multiply",
    category: "math",
    inputs: [
      { key: "a", label: "A", type: "float", defaultExpression: "1.0" },
      { key: "b", label: "B", type: "float", defaultExpression: "1.0" },
    ],
    outputs: [{ key: "value", label: "A*B", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      const a = passthrough("a", "1.0", context);
      const b = passthrough("b", "1.0", context);
      return `((${a}) * (${b}))`;
    },
  },
  sin: {
    type: "sin",
    label: "Sin",
    description: "sin(x)",
    category: "math",
    inputs: [{ key: "x", label: "X", type: "float", defaultExpression: "0.0" }],
    outputs: [{ key: "value", label: "Sin", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      const x = passthrough("x", "0.0", context);
      return `sin(${x})`;
    },
  },
  cos: {
    type: "cos",
    label: "Cos",
    description: "cos(x)",
    category: "math",
    inputs: [{ key: "x", label: "X", type: "float", defaultExpression: "0.0" }],
    outputs: [{ key: "value", label: "Cos", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      const x = passthrough("x", "0.0", context);
      return `cos(${x})`;
    },
  },
  abs: {
    type: "abs",
    label: "Abs",
    description: "abs(x)",
    category: "math",
    inputs: [{ key: "x", label: "X", type: "float", defaultExpression: "0.0" }],
    outputs: [{ key: "value", label: "Abs", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      const x = passthrough("x", "0.0", context);
      return `abs(${x})`;
    },
  },
  smoothstep: {
    type: "smoothstep",
    label: "Smoothstep",
    description: "smoothstep(edge0, edge1, x)",
    category: "math",
    inputs: [
      { key: "edge0", label: "Edge0", type: "float", defaultExpression: "0.0" },
      { key: "edge1", label: "Edge1", type: "float", defaultExpression: "1.0" },
      { key: "x", label: "X", type: "float", defaultExpression: "0.5" },
    ],
    outputs: [{ key: "value", label: "Smooth", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      const edge0 = passthrough("edge0", "0.0", context);
      const edge1 = passthrough("edge1", "1.0", context);
      const x = passthrough("x", "0.5", context);
      return `smoothstep(${edge0}, ${edge1}, ${x})`;
    },
  },
  clamp: {
    type: "clamp",
    label: "Clamp",
    description: "clamp(x, min, max)",
    category: "math",
    inputs: [
      { key: "x", label: "X", type: "float", defaultExpression: "0.0" },
      { key: "min", label: "Min", type: "float", defaultExpression: "0.0" },
      { key: "max", label: "Max", type: "float", defaultExpression: "1.0" },
    ],
    outputs: [{ key: "value", label: "Clamp", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      const x = passthrough("x", "0.0", context);
      const min = passthrough("min", "0.0", context);
      const max = passthrough("max", "1.0", context);
      return `clamp(${x}, ${min}, ${max})`;
    },
  },
  fract: {
    type: "fract",
    label: "Fract",
    description: "fract(x)",
    category: "math",
    inputs: [{ key: "x", label: "X", type: "float", defaultExpression: "0.0" }],
    outputs: [{ key: "value", label: "Fract", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      const x = passthrough("x", "0.0", context);
      return `fract(${x})`;
    },
  },
  noise: {
    type: "noise",
    label: "Noise2D",
    description: "2D value noise",
    category: "math",
    inputs: [
      { key: "uv", label: "UV", type: "vec2", defaultExpression: "vUv" },
      { key: "scale", label: "Scale", type: "float", defaultExpression: "4.0" },
    ],
    outputs: [{ key: "value", label: "Noise", type: "float" }],
    controls: [],
    buildOutput: (_, context) => {
      context.helpers.add("noise");
      const uv = passthrough("uv", "vUv", context);
      const scale = passthrough("scale", "4.0", context);
      return `sg_noise2d((${uv}) * (${scale}))`;
    },
  },
  vec3: {
    type: "vec3",
    label: "Vec3",
    description: "Compose vec3 from floats",
    category: "color",
    inputs: [
      { key: "r", label: "R", type: "float", defaultExpression: "0.0" },
      { key: "g", label: "G", type: "float", defaultExpression: "0.0" },
      { key: "b", label: "B", type: "float", defaultExpression: "0.0" },
    ],
    outputs: [{ key: "value", label: "Vec3", type: "vec3" }],
    controls: [],
    buildOutput: (_, context) => {
      const r = passthrough("r", "0.0", context);
      const g = passthrough("g", "0.0", context);
      const b = passthrough("b", "0.0", context);
      return `vec3(${r}, ${g}, ${b})`;
    },
  },
  mix_color: {
    type: "mix_color",
    label: "Mix Color",
    description: "mix(a, b, t)",
    category: "color",
    inputs: [
      { key: "a", label: "A", type: "vec3", defaultExpression: "vec3(0.0)" },
      { key: "b", label: "B", type: "vec3", defaultExpression: "vec3(1.0)" },
      { key: "t", label: "T", type: "float", defaultExpression: "0.5" },
    ],
    outputs: [{ key: "value", label: "Mix", type: "vec3" }],
    controls: [],
    buildOutput: (_, context) => {
      const a = passthrough("a", "vec3(0.0)", context);
      const b = passthrough("b", "vec3(1.0)", context);
      const t = passthrough("t", "0.5", context);
      return `mix(${a}, ${b}, clamp(${t}, 0.0, 1.0))`;
    },
  },
  output: {
    type: "output",
    label: "Output",
    description: "Final color output",
    category: "output",
    inputs: [
      { key: "color", label: "Color", type: "vec3", defaultExpression: "vec3(0.0)" },
      { key: "alpha", label: "Alpha", type: "float", defaultExpression: "1.0" },
    ],
    outputs: [],
    controls: [],
    buildOutput: () => "vec3(0.0)",
  },
};

export const CATEGORY_ORDER: ShaderNodeDefinition["category"][] = [
  "input",
  "math",
  "color",
  "output",
];

export function createDefaultControls(
  nodeType: ShaderNodeType,
): Record<string, number | string> {
  const definition = NODE_DEFINITIONS[nodeType];
  const controls: Record<string, number | string> = {};
  definition.controls.forEach((control) => {
    controls[control.key] = control.defaultValue;
  });
  return controls;
}

export function getInputPortDefinition(
  nodeType: ShaderNodeType,
  inputKey: string,
): PortDefinition | null {
  const definition = NODE_DEFINITIONS[nodeType];
  return definition.inputs.find((port) => port.key === inputKey) ?? null;
}

export function getOutputPortDefinition(
  nodeType: ShaderNodeType,
  outputKey: string,
): PortDefinition | null {
  const definition = NODE_DEFINITIONS[nodeType];
  return definition.outputs.find((port) => port.key === outputKey) ?? null;
}

export function getTypeCompatibility(
  sourceType: PortType,
  targetType: PortType,
): TypeCompatibilityResult {
  if (sourceType === targetType) {
    return {
      ok: true,
      autoCastNodeType: null,
      reason: null,
    };
  }

  if (sourceType === "float" && targetType === "vec3") {
    return {
      ok: true,
      autoCastNodeType: "splat_vec3",
      reason: null,
    };
  }

  return {
    ok: false,
    autoCastNodeType: null,
    reason: `Type mismatch: ${sourceType} -> ${targetType}`,
  };
}
