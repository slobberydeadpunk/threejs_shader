import { CATEGORY_ORDER, NODE_DEFINITIONS } from "../lib/nodeDefinitions";
import { NODE_THEME } from "../lib/nodeTheme";
import { useShaderGraphStore } from "../store/useShaderGraphStore";
import type { ShaderNodeDefinition } from "../types/graph";
import type { CSSProperties } from "react";

const CATEGORY_LABELS: Record<ShaderNodeDefinition["category"], string> = {
  input: "Input",
  math: "Math",
  color: "Color",
  output: "Output",
};

export function NodePalette() {
  const addNode = useShaderGraphStore((state) => state.addNode);

  return (
    <aside className="node-palette">
      <h2>Node Library</h2>
      <p>Add nodes and connect ports to generate shader code in realtime.</p>
      {CATEGORY_ORDER.map((category) => {
        const entries = Object.values(NODE_DEFINITIONS).filter((item) => item.category === category);
        return (
          <section key={category} className="palette-group">
            <h3>{CATEGORY_LABELS[category]}</h3>
            <div className="palette-grid">
              {entries.map((entry) => (
                <button
                  key={entry.type}
                  type="button"
                  onClick={() => addNode(entry.type)}
                  style={
                    {
                      "--palette-accent": NODE_THEME[entry.type].accent,
                      "--palette-glow": NODE_THEME[entry.type].glow,
                      "--palette-bg-top": NODE_THEME[entry.type].bgTop,
                      "--palette-bg-bottom": NODE_THEME[entry.type].bgBottom,
                    } as CSSProperties
                  }
                >
                  <strong>{entry.label}</strong>
                  <em className="palette-node-type">{entry.type.replaceAll("_", " ")}</em>
                  <span>{entry.description}</span>
                </button>
              ))}
            </div>
          </section>
        );
      })}
    </aside>
  );
}
