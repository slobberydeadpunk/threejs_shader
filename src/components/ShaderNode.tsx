import { Handle, Position, type NodeProps } from "reactflow";
import type { CSSProperties } from "react";
import { NODE_DEFINITIONS } from "../lib/nodeDefinitions";
import { NODE_THEME } from "../lib/nodeTheme";
import type { ShaderNodeData } from "../types/graph";
import { useShaderGraphStore } from "../store/useShaderGraphStore";

function toNumber(value: string): number {
  const parsed = Number.parseFloat(value);
  if (Number.isFinite(parsed)) {
    return parsed;
  }
  return 0;
}

export function ShaderNode({ id, data }: NodeProps<ShaderNodeData>) {
  const definition = NODE_DEFINITIONS[data.nodeType];
  const theme = NODE_THEME[data.nodeType];
  const updateNodeControl = useShaderGraphStore((state) => state.updateNodeControl);
  const removeNode = useShaderGraphStore((state) => state.removeNode);
  const style = {
    "--node-accent": theme.accent,
    "--node-glow": theme.glow,
    "--node-bg-top": theme.bgTop,
    "--node-bg-bottom": theme.bgBottom,
    "--node-divider": theme.divider,
    "--node-handle": theme.handle,
  } as CSSProperties;

  return (
    <div
      className={`shader-node shader-node-${definition.category} shader-node-type-${definition.type}`}
      style={style}
    >
      <div className="shader-node-header">
        <div>
          <strong>{definition.label}</strong>
          <span className="node-type-chip">{definition.type.replaceAll("_", " ")}</span>
          <p>{definition.description}</p>
        </div>
        {definition.type !== "output" ? (
          <button
            className="node-remove-btn"
            type="button"
            onClick={() => removeNode(id)}
            aria-label="Delete node"
          >
            x
          </button>
        ) : null}
      </div>

      {definition.controls.length ? (
        <div className="node-controls">
          {definition.controls.map((control) => {
            if (control.kind === "number") {
              const current = data.controls[control.key];
              const value = typeof current === "number" ? current : toNumber(`${current ?? control.defaultValue}`);
              return (
                <label key={control.key}>
                  <span>{control.label}</span>
                  <input
                    type="number"
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    value={value}
                    onChange={(event) => {
                      updateNodeControl(id, control.key, toNumber(event.target.value));
                    }}
                  />
                </label>
              );
            }

            const current = data.controls[control.key];
            const value = typeof current === "string" ? current : control.defaultValue;
            return (
              <label key={control.key}>
                <span>{control.label}</span>
                <input
                  type="color"
                  value={value}
                  onChange={(event) => updateNodeControl(id, control.key, event.target.value)}
                />
              </label>
            );
          })}
        </div>
      ) : null}

      <div className="ports ports-input">
        {definition.inputs.map((input) => (
          <div className="port-row" key={input.key}>
            <Handle type="target" position={Position.Left} id={input.key} className="port-handle" />
            <span>
              {input.label}
              <em>{input.type}</em>
            </span>
          </div>
        ))}
      </div>

      <div className="ports ports-output">
        {definition.outputs.map((output) => (
          <div className="port-row" key={output.key}>
            <span>
              {output.label}
              <em>{output.type}</em>
            </span>
            <Handle type="source" position={Position.Right} id={output.key} className="port-handle" />
          </div>
        ))}
      </div>
    </div>
  );
}
