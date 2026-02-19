# Three.js Shader Graph MVP

A runnable prototype inspired by `threejsshadergraph.com`.

## Features

- Node-based shader editing with React Flow
- Real-time graph-to-GLSL fragment compilation
- Three.js live preview with `ShaderMaterial`
- Built-in templates (`Hologram Lines`, `Rainbow Wave`)
- Graph JSON import/export
- Local autosave with `localStorage`
- Typed port connection validation
- Auto-cast insertion for `float -> vec3` (`Splat Vec3` node)
- TSL code export from the same node graph

## Run

```bash
npm install
npm run dev
```

Build and preview:

```bash
npm run build
npm run preview
```

## Stack

- React + TypeScript + Vite
- React Flow
- Three.js
- Zustand

## Current scope

- Compilation target: GLSL fragment shader
- Node library: expanding subset (input, math, color, output)
- Port type compatibility checks with one built-in auto-cast path (`float -> vec3`)

## Recommended next steps

1. Add nodes: `pow`, `smoothstep`, `remap`, `fresnel`, `texture`, `normal`, `viewDir`.
2. Expand the type system with more cast paths and richer diagnostics.
3. Add multi-target code generation: GLSL + TSL + WGSL.
4. Add project management: cloud save, version history, collaboration.
5. Add PBR channel graph outputs: baseColor, roughness, metalness, emissive, normal.
