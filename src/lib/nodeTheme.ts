import type { ShaderNodeType } from "../types/graph";

export interface NodeTheme {
  accent: string;
  glow: string;
  bgTop: string;
  bgBottom: string;
  divider: string;
  handle: string;
}

export const NODE_THEME: Record<ShaderNodeType, NodeTheme> = {
  time: {
    accent: "rgba(255, 209, 102, 0.75)",
    glow: "rgba(255, 209, 102, 0.26)",
    bgTop: "rgba(61, 50, 20, 0.96)",
    bgBottom: "rgba(29, 24, 8, 0.94)",
    divider: "rgba(255, 209, 102, 0.36)",
    handle: "#ffd166",
  },
  uv: {
    accent: "rgba(104, 212, 255, 0.74)",
    glow: "rgba(104, 212, 255, 0.24)",
    bgTop: "rgba(20, 53, 66, 0.96)",
    bgBottom: "rgba(8, 27, 37, 0.94)",
    divider: "rgba(104, 212, 255, 0.34)",
    handle: "#68d4ff",
  },
  split_uv: {
    accent: "rgba(122, 227, 255, 0.74)",
    glow: "rgba(122, 227, 255, 0.22)",
    bgTop: "rgba(18, 57, 68, 0.96)",
    bgBottom: "rgba(8, 30, 39, 0.94)",
    divider: "rgba(122, 227, 255, 0.32)",
    handle: "#7ae3ff",
  },
  float: {
    accent: "rgba(120, 253, 173, 0.72)",
    glow: "rgba(120, 253, 173, 0.22)",
    bgTop: "rgba(19, 57, 38, 0.96)",
    bgBottom: "rgba(8, 29, 20, 0.94)",
    divider: "rgba(120, 253, 173, 0.32)",
    handle: "#78fdad",
  },
  color: {
    accent: "rgba(255, 133, 192, 0.74)",
    glow: "rgba(255, 133, 192, 0.24)",
    bgTop: "rgba(62, 27, 51, 0.96)",
    bgBottom: "rgba(33, 12, 27, 0.94)",
    divider: "rgba(255, 133, 192, 0.34)",
    handle: "#ff85c0",
  },
  splat_vec3: {
    accent: "rgba(255, 170, 214, 0.74)",
    glow: "rgba(255, 170, 214, 0.22)",
    bgTop: "rgba(61, 31, 54, 0.96)",
    bgBottom: "rgba(33, 15, 28, 0.94)",
    divider: "rgba(255, 170, 214, 0.34)",
    handle: "#ffaad6",
  },
  add: {
    accent: "rgba(180, 184, 255, 0.74)",
    glow: "rgba(180, 184, 255, 0.22)",
    bgTop: "rgba(35, 38, 70, 0.96)",
    bgBottom: "rgba(17, 19, 37, 0.94)",
    divider: "rgba(180, 184, 255, 0.34)",
    handle: "#b4b8ff",
  },
  multiply: {
    accent: "rgba(198, 165, 255, 0.74)",
    glow: "rgba(198, 165, 255, 0.22)",
    bgTop: "rgba(42, 33, 72, 0.96)",
    bgBottom: "rgba(22, 16, 39, 0.94)",
    divider: "rgba(198, 165, 255, 0.34)",
    handle: "#c6a5ff",
  },
  sin: {
    accent: "rgba(255, 180, 120, 0.74)",
    glow: "rgba(255, 180, 120, 0.22)",
    bgTop: "rgba(71, 42, 22, 0.96)",
    bgBottom: "rgba(39, 21, 10, 0.94)",
    divider: "rgba(255, 180, 120, 0.34)",
    handle: "#ffb478",
  },
  cos: {
    accent: "rgba(255, 196, 124, 0.74)",
    glow: "rgba(255, 196, 124, 0.22)",
    bgTop: "rgba(71, 48, 23, 0.96)",
    bgBottom: "rgba(37, 24, 10, 0.94)",
    divider: "rgba(255, 196, 124, 0.34)",
    handle: "#ffc47c",
  },
  abs: {
    accent: "rgba(255, 205, 135, 0.74)",
    glow: "rgba(255, 205, 135, 0.22)",
    bgTop: "rgba(72, 53, 24, 0.96)",
    bgBottom: "rgba(36, 26, 10, 0.94)",
    divider: "rgba(255, 205, 135, 0.34)",
    handle: "#ffcd87",
  },
  smoothstep: {
    accent: "rgba(151, 200, 255, 0.74)",
    glow: "rgba(151, 200, 255, 0.22)",
    bgTop: "rgba(28, 45, 69, 0.96)",
    bgBottom: "rgba(12, 22, 38, 0.94)",
    divider: "rgba(151, 200, 255, 0.34)",
    handle: "#97c8ff",
  },
  clamp: {
    accent: "rgba(138, 219, 255, 0.74)",
    glow: "rgba(138, 219, 255, 0.22)",
    bgTop: "rgba(25, 52, 69, 0.96)",
    bgBottom: "rgba(10, 26, 38, 0.94)",
    divider: "rgba(138, 219, 255, 0.34)",
    handle: "#8adbff",
  },
  fract: {
    accent: "rgba(151, 255, 214, 0.74)",
    glow: "rgba(151, 255, 214, 0.22)",
    bgTop: "rgba(20, 59, 49, 0.96)",
    bgBottom: "rgba(9, 29, 24, 0.94)",
    divider: "rgba(151, 255, 214, 0.34)",
    handle: "#97ffd6",
  },
  noise: {
    accent: "rgba(255, 145, 162, 0.74)",
    glow: "rgba(255, 145, 162, 0.24)",
    bgTop: "rgba(68, 29, 40, 0.96)",
    bgBottom: "rgba(35, 14, 22, 0.94)",
    divider: "rgba(255, 145, 162, 0.34)",
    handle: "#ff91a2",
  },
  vec3: {
    accent: "rgba(255, 162, 228, 0.74)",
    glow: "rgba(255, 162, 228, 0.24)",
    bgTop: "rgba(62, 28, 57, 0.96)",
    bgBottom: "rgba(31, 12, 28, 0.94)",
    divider: "rgba(255, 162, 228, 0.34)",
    handle: "#ffa2e4",
  },
  mix_color: {
    accent: "rgba(255, 128, 195, 0.74)",
    glow: "rgba(255, 128, 195, 0.24)",
    bgTop: "rgba(68, 23, 51, 0.96)",
    bgBottom: "rgba(33, 10, 26, 0.94)",
    divider: "rgba(255, 128, 195, 0.34)",
    handle: "#ff80c3",
  },
  output: {
    accent: "rgba(255, 214, 123, 0.78)",
    glow: "rgba(255, 214, 123, 0.28)",
    bgTop: "rgba(72, 52, 20, 0.96)",
    bgBottom: "rgba(39, 28, 8, 0.94)",
    divider: "rgba(255, 214, 123, 0.38)",
    handle: "#ffd67b",
  },
};
